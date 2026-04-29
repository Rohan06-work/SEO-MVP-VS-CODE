import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { createScanRecord } from '@/services/scans';
import { ApiError, parseRequestBody, requireHttpUrl, requireString, toApiError } from '@/lib/security';

type ScanMode = 'website_audit' | 'seo_checker' | 'ai_readiness';

interface AuditBody {
  url?: string;
  mode?: ScanMode;
}

interface PageAudit {
  url: string;
  titleLength: number;
  metaDescriptionLength: number;
  h1Count: number;
  wordCount: number;
  hasCanonical: boolean;
  hasRobotsMeta: boolean;
  hasFaqSchema: boolean;
  hasHowToSchema: boolean;
}

function textFromHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countMatches(input: string, pattern: RegExp): number {
  const matches = input.match(pattern);
  return matches ? matches.length : 0;
}

function extractTagContent(html: string, tag: string): string {
  const pattern = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = html.match(pattern);
  return match?.[1]?.replace(/\s+/g, ' ').trim() ?? '';
}

function extractMetaContent(html: string, attribute: string, value: string): string {
  const pattern = new RegExp(
    `<meta[^>]*${attribute}=["']${value}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    'i'
  );
  const match = html.match(pattern);
  if (match?.[1]) {
    return match[1].trim();
  }

  const reversePattern = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attribute}=["']${value}["'][^>]*>`,
    'i'
  );
  return reversePattern.exec(html)?.[1]?.trim() ?? '';
}

function extractInternalLinks(pageUrl: string, html: string): string[] {
  const base = new URL(pageUrl);
  const links = new Set<string>();

  const hrefPattern = /<a[^>]+href=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = hrefPattern.exec(html)) !== null) {
    const href = match[1];
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      continue;
    }

    try {
      const parsed = new URL(href, base);
      if (parsed.origin !== base.origin) {
        continue;
      }
      parsed.hash = '';
      links.add(parsed.toString());
    } catch {
      continue;
    }
  }

  return Array.from(links);
}

async function fetchHtml(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'AntigravitySEOAudit/1.0',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new ApiError(`Failed to fetch ${url}: ${response.status}`, 400);
    }

    return await response.text();
  } catch {
    throw new ApiError(`Unable to fetch and audit ${url}.`, 400);
  } finally {
    clearTimeout(timeout);
  }
}

function analyzePage(url: string, html: string): PageAudit {
  const title = extractTagContent(html, 'title');
  const metaDescription =
    extractMetaContent(html, 'name', 'description') || extractMetaContent(html, 'property', 'og:description');

  const text = textFromHtml(html);
  const wordCount = text ? text.split(' ').length : 0;

  const hasCanonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.test(html);
  const hasRobotsMeta = /<meta[^>]+name=["']robots["'][^>]*>/i.test(html);
  const hasFaqSchema = /"@type"\s*:\s*"FAQPage"/i.test(html);
  const hasHowToSchema = /"@type"\s*:\s*"HowTo"/i.test(html);

  return {
    url,
    titleLength: title.length,
    metaDescriptionLength: metaDescription.length,
    h1Count: countMatches(html, /<h1\b[^>]*>/gi),
    wordCount,
    hasCanonical,
    hasRobotsMeta,
    hasFaqSchema,
    hasHowToSchema,
  };
}

function buildIssues(mode: ScanMode, pages: PageAudit[], hasLlmsTxt: boolean): string[] {
  const issues: string[] = [];

  for (const page of pages) {
    if (page.titleLength < 30 || page.titleLength > 60) {
      issues.push(`${page.url}: title should be between 30 and 60 characters.`);
    }
    if (page.metaDescriptionLength < 120 || page.metaDescriptionLength > 160) {
      issues.push(`${page.url}: meta description should be between 120 and 160 characters.`);
    }
    if (page.h1Count !== 1) {
      issues.push(`${page.url}: page should contain exactly one H1.`);
    }
    if (!page.hasCanonical) {
      issues.push(`${page.url}: missing canonical URL.`);
    }
    if (page.wordCount < 300) {
      issues.push(`${page.url}: low content depth (<300 words).`);
    }
  }

  if (mode === 'ai_readiness' || mode === 'website_audit') {
    const faqOrHowToCount = pages.filter((page) => page.hasFaqSchema || page.hasHowToSchema).length;
    if (faqOrHowToCount === 0) {
      issues.push('No FAQPage or HowTo structured data found for AI answers.');
    }

    if (!hasLlmsTxt) {
      issues.push('No llms.txt file found at site root.');
    }
  }

  return issues;
}

function scoreFromIssues(issuesCount: number): number {
  const score = 100 - issuesCount * 6;
  return Math.max(8, Math.min(100, score));
}

async function detectLlmsTxt(url: string): Promise<boolean> {
  try {
    const root = new URL(url);
    const llmsUrl = new URL('/llms.txt', root).toString();
    const response = await fetch(llmsUrl, { method: 'GET', redirect: 'follow' });
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = parseRequestBody<AuditBody>(await request.json());
    const url = requireHttpUrl(body.url, 'url');
    const modeInput = body.mode ? requireString(body.mode, 'mode') : 'website_audit';
    const mode: ScanMode = ['website_audit', 'seo_checker', 'ai_readiness'].includes(modeInput)
      ? (modeInput as ScanMode)
      : 'website_audit';

    const homepageHtml = await fetchHtml(url);
    const pageUrls = [url];

    if (mode === 'website_audit') {
      const links = extractInternalLinks(url, homepageHtml).slice(0, 3);
      pageUrls.push(...links);
    }

    const pageAudits: PageAudit[] = [];
    for (const pageUrl of pageUrls) {
      const html = pageUrl === url ? homepageHtml : await fetchHtml(pageUrl);
      pageAudits.push(analyzePage(pageUrl, html));
    }

    const hasLlmsTxt = await detectLlmsTxt(url);
    const issues = buildIssues(mode, pageAudits, hasLlmsTxt);
    const score = scoreFromIssues(issues.length);

    const result = {
      mode,
      score,
      pagesScanned: pageAudits.length,
      hasLlmsTxt,
      issues,
      pages: pageAudits,
      generatedAt: new Date().toISOString(),
    };

    await createScanRecord({
      userId: user.id,
      scanType: mode,
      targetUrl: url,
      score,
      issuesCount: issues.length,
      result,
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

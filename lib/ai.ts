import type { KeywordCluster } from "@/models/types";

const openAiKey = process.env.AI_PROVIDER_API_KEY?.trim();
const openAiUrl = process.env.AI_PROVIDER_URL?.trim()?.replace(/\/+$/, "");
const clusterModel = process.env.AI_CLUSTER_MODEL ?? "gpt-4o-mini";
const outlineModel = process.env.AI_OUTLINE_MODEL ?? "gpt-4o-mini";
const articleModel = process.env.AI_ARTICLE_MODEL ?? "gpt-4o";
const fallbackMode = (process.env.AI_FALLBACK_MODE ?? "on").toLowerCase() !== "off";

function hasAiProviderConfig(): boolean {
  return Boolean(openAiKey && openAiUrl);
}

function truncate(input: string, max = 70): string {
  if (input.length <= max) {
    return input;
  }
  return `${input.slice(0, max - 1).trim()}…`;
}

function toTitleCase(input: string): string {
  return input
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function fallbackKeywordClusters(seedTopic: string): KeywordCluster[] {
  const cleanTopic = seedTopic.trim();
  const base = toTitleCase(cleanTopic);
  const modifiers = [
    { suffix: "strategy", intent: "informational" },
    { suffix: "best practices", intent: "informational" },
    { suffix: "tools", intent: "commercial" },
    { suffix: "implementation guide", intent: "informational" },
  ];

  return modifiers.map((modifier, index) => {
    const primaryKeyword = truncate(`${cleanTopic} ${modifier.suffix}`.trim(), 72);
    return {
      id: crypto.randomUUID(),
      project_id: "",
      primary_keyword: primaryKeyword,
      secondary_keywords: [
        `${cleanTopic} checklist`,
        `${cleanTopic} examples`,
        `${cleanTopic} framework`,
      ]
        .map((keyword) => truncate(keyword, 60))
        .filter(Boolean),
      intent: modifier.intent,
      suggested_title: truncate(`${base}: ${toTitleCase(modifier.suffix)} for Teams`, 88),
      created_at: new Date(Date.now() + index * 1000).toISOString(),
    };
  });
}

function fallbackArticleOutline(keyword: string): Record<string, unknown> {
  const headline = toTitleCase(keyword);
  return {
    title: `${headline}: Practical Playbook for 2026`,
    meta_description: truncate(
      `A practical guide to ${keyword} with step-by-step implementation, examples, and a launch checklist.`,
      158
    ),
    outline: [
      `What ${headline} means and why it matters`,
      "How to set goals and measurement criteria",
      "Execution workflow: research, drafting, optimization, and QA",
      "Common mistakes and how to avoid them",
      "Launch checklist and next steps",
    ],
    faq: [
      { question: `How long does ${keyword} take to show results?`, answer: "Most teams see signal in 4-8 weeks with consistent execution." },
      { question: `What should we prioritize first for ${keyword}?`, answer: "Start with intent alignment, baseline audits, and content quality gates." },
      { question: `How do we measure ${keyword} success?`, answer: "Track ranked keywords, CTR, conversions, and pipeline influence over time." },
    ],
  };
}

function stringifySection(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }
  if (typeof value === "string" && value.trim()) {
    return value.split("\n").map((line) => line.trim()).filter(Boolean);
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(([key, data]) => `${key}: ${String(data)}`);
  }
  return [];
}

function fallbackFullArticle(articleData: {
  title: string;
  keyword: string;
  metaDescription: string;
  outline: unknown;
  faq: unknown;
}) {
  const sections = stringifySection(articleData.outline);
  const faqItems = Array.isArray(articleData.faq) ? articleData.faq : [];
  const sectionBody = sections.length
    ? sections
        .map(
          (section) =>
            `## ${section}\n\n${articleData.keyword} should be implemented with clear ownership, measurable milestones, and regular review loops. Add concrete examples that reflect your product and audience.`
        )
        .join("\n\n")
    : `## Strategy Overview\n\nBuild your ${articleData.keyword} plan around intent coverage, technical hygiene, and consistent content quality.`;

  const faqBody = faqItems
    .map((item) => {
      const question =
        item && typeof item === "object" && "question" in item ? String((item as { question?: unknown }).question ?? "") : "";
      const answer =
        item && typeof item === "object" && "answer" in item ? String((item as { answer?: unknown }).answer ?? "") : "";
      if (!question || !answer) {
        return "";
      }
      return `### ${question}\n\n${answer}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return [
    `# ${articleData.title || `Guide to ${toTitleCase(articleData.keyword)}`}`,
    "",
    articleData.metaDescription ? `> ${articleData.metaDescription}` : "",
    "",
    "## Introduction",
    `This guide explains how to execute ${articleData.keyword} with a repeatable workflow designed for SaaS growth teams.`,
    "",
    sectionBody,
    "",
    faqBody ? "## FAQ" : "",
    faqBody,
    "",
    "## Final Checklist",
    "- Confirm search intent coverage in each section.",
    "- Improve clarity with examples and concrete outcomes.",
    "- Validate on-page SEO elements before publishing.",
  ]
    .filter(Boolean)
    .join("\n");
}

function fallbackAssistant(input: {
  prompt: string;
  content?: string;
  keyword?: string;
  title?: string;
}): string {
  const focusKeyword = input.keyword?.trim() || "your target keyword";
  const title = input.title?.trim() || "your draft";

  return [
    `Priority fixes for "${title}"`,
    "",
    `1. Tighten intent match: make sure the opening section directly answers the main query for ${focusKeyword}.`,
    "2. Improve structure: add scannable H2/H3 sections with practical examples and decision criteria.",
    "3. Strengthen relevance: use the primary keyword naturally in headings, intro, and conclusion.",
    "4. Increase trust: add concrete proof points, metrics, or implementation examples.",
    "",
    "Suggested rewrite for intro:",
    `Start with the core problem your reader is trying to solve, explain how ${focusKeyword} addresses it, and set clear expectations for what they will learn.`,
    "",
    "Next step: apply one section rewrite, then rerun your score check and audit.",
  ].join("\n");
}

function extractJson<T>(content: string): T {
  try {
    return JSON.parse(content) as T;
  } catch {
    const match = content.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]) as T;
    }
    throw new Error(`Failed to parse JSON from AI response: ${content}`);
  }
}

async function callOpenAI(payload: Record<string, unknown>) {
  if (!hasAiProviderConfig()) {
    throw new Error("AI provider is not configured.");
  }

  const response = await fetch(`${openAiUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openAiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI request failed: ${response.status} ${body}`);
  }

  const data = await response.json();
  return data;
}

export async function generateAssistantResponse(input: {
  prompt: string;
  content?: string;
  keyword?: string;
  title?: string;
}) {
  if (!hasAiProviderConfig() && fallbackMode) {
    return fallbackAssistant(input);
  }

  const assistantPrompt = [
    "You are an expert SEO content editor for SaaS teams.",
    "Return practical, concrete suggestions with rewritten examples when helpful.",
    "Focus on search intent, readability, structure, and topical depth.",
    "",
    `User request: ${input.prompt}`,
    input.keyword ? `Primary keyword: ${input.keyword}` : "",
    input.title ? `Article title: ${input.title}` : "",
    input.content ? `Current content:\n${input.content}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const data = await callOpenAI({
    model: articleModel,
    messages: [
      {
        role: "system",
        content: "You are a senior SEO content strategist and editor.",
      },
      {
        role: "user",
        content: assistantPrompt,
      },
    ],
    temperature: 0.6,
    max_tokens: 800,
  });

  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenAI returned an invalid response for assistant chat.");
  }

  return content.trim();
}

export async function generateKeywordClusters(seedTopic: string): Promise<KeywordCluster[]> {
  if (!hasAiProviderConfig() && fallbackMode) {
    return fallbackKeywordClusters(seedTopic);
  }

  const prompt = `You are an SEO content assistant building keyword clusters for a SaaS company. Generate 4 to 6 keyword clusters for the seed topic below.

Respond with valid JSON only. Output an array of objects with these fields:
- primary_keyword
- secondary_keywords (array of short keywords)
- intent (search intent like "informational", "commercial", or "navigational")
- suggested_title

Seed topic: ${seedTopic}
`;

  const data = await callOpenAI({
    model: clusterModel,
    messages: [
      { role: "system", content: "You are a helpful SEO content assistant." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 700,
  });

  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenAI returned an invalid response for keyword clusters.");
  }

  const clusters = extractJson<KeywordCluster[]>(content);
  return clusters.map((cluster) => ({
    primary_keyword: cluster.primary_keyword,
    secondary_keywords: Array.isArray(cluster.secondary_keywords)
      ? cluster.secondary_keywords.map(String)
      : [],
    intent: cluster.intent,
    suggested_title: cluster.suggested_title,
    created_at: new Date().toISOString(),
    id: cluster.id ?? "",
    project_id: cluster.project_id ?? "",
  }));
}

export async function generateArticleOutline(keyword: string) {
  if (!hasAiProviderConfig() && fallbackMode) {
    return fallbackArticleOutline(keyword);
  }

  const prompt = `Create a tight SEO article outline for the target keyword: ${keyword}. Include title, meta description, outline sections, and 3 FAQ items. Return valid JSON with fields title, meta_description, outline, faq.`;

  const data = await callOpenAI({
    model: outlineModel,
    messages: [
      { role: "system", content: "You are an SEO content assistant." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 900,
  });

  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenAI returned an invalid response for article outline.");
  }

  return extractJson<Record<string, unknown>>(content);
}

export async function generateFullArticle(articleData: {
  title: string;
  keyword: string;
  metaDescription: string;
  outline: unknown;
  faq: unknown;
}) {
  if (!hasAiProviderConfig() && fallbackMode) {
    return fallbackFullArticle(articleData);
  }

  const outlineText = typeof articleData.outline === "string" ? articleData.outline : JSON.stringify(articleData.outline, null, 2);
  const faqText = typeof articleData.faq === "string" ? articleData.faq : JSON.stringify(articleData.faq, null, 2);

  const prompt = `Write a practical, readable SEO article for the keyword "${articleData.keyword}". Use the title and meta description below, and expand the outline into a full article. Avoid keyword stuffing, keep the article focused on SaaS buyers, and include natural internal linking language where relevant.`;

  const payload = `Title: ${articleData.title}\nMeta description: ${articleData.metaDescription}\n\nOutline: ${outlineText}\n\nFAQ: ${faqText}`;

  const data = await callOpenAI({
    model: articleModel,
    messages: [
      { role: "system", content: "You are a helpful SEO content assistant." },
      { role: "user", content: `${prompt}\n\n${payload}` },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenAI returned an invalid response for full article generation.");
  }

  return content.trim();
}

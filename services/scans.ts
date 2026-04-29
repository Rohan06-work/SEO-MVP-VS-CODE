import { supabaseAdmin } from '@/lib/supabaseAdminClient';

export interface SeoScanRecord {
  id: string;
  user_id: string;
  scan_type: 'website_audit' | 'seo_checker' | 'ai_readiness';
  target_url: string;
  score: number;
  issues_count: number;
  result: Record<string, unknown>;
  created_at: string;
}

export async function createScanRecord(input: {
  userId: string;
  scanType: SeoScanRecord['scan_type'];
  targetUrl: string;
  score: number;
  issuesCount: number;
  result: Record<string, unknown>;
}): Promise<void> {
  const response = await supabaseAdmin.from('seo_scans').insert({
    user_id: input.userId,
    scan_type: input.scanType,
    target_url: input.targetUrl,
    score: input.score,
    issues_count: input.issuesCount,
    result: input.result,
  });

  if (response.error) {
    // Scan completion should not fail just because persistence tables are unavailable.
    return;
  }
}

export async function fetchScanHistory(userId: string, limit = 20): Promise<SeoScanRecord[]> {
  const response = await supabaseAdmin
    .from('seo_scans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (response.error) {
    return [];
  }

  return (response.data ?? []) as SeoScanRecord[];
}

import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { fetchScanHistory } from '@/services/scans';
import { toApiError } from '@/lib/security';

export async function GET(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const limitParam = Number(url.searchParams.get('limit') || '20');
    const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(50, limitParam)) : 20;

    const scans = await fetchScanHistory(user.id, limit);
    return NextResponse.json({ scans });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

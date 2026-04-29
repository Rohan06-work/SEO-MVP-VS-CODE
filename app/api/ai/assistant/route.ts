import { NextResponse } from 'next/server';
import { generateAssistantResponse } from '@/lib/ai';
import { getUserFromRequest } from '@/lib/auth';
import { assertArticleOwnership, assertProjectOwnership } from '@/services/authorization';
import { parseRequestBody, requireString, requireUuid, toApiError } from '@/lib/security';

interface AssistantBody {
  prompt?: string;
  content?: string;
  title?: string;
  keyword?: string;
  projectId?: string;
  articleId?: string;
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = parseRequestBody<AssistantBody>(await request.json());
    const prompt = requireString(body.prompt, 'prompt', { minLength: 3, maxLength: 1800 });

    const content = typeof body.content === 'string' ? body.content.slice(0, 20000) : '';
    const title = typeof body.title === 'string' ? body.title.slice(0, 200) : '';
    const keyword = typeof body.keyword === 'string' ? body.keyword.slice(0, 120) : '';

    if (body.projectId) {
      const projectId = requireUuid(body.projectId, 'projectId');
      await assertProjectOwnership(user.id, projectId);
    }

    if (body.articleId) {
      const articleId = requireUuid(body.articleId, 'articleId');
      await assertArticleOwnership(user.id, articleId);
    }

    const reply = await generateAssistantResponse({
      prompt,
      content,
      title,
      keyword,
    });

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

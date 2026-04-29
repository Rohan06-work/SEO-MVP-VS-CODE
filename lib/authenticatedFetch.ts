'use client';

import { getSupabaseClient } from '@/lib/supabaseClient';

export async function authenticatedFetch(input: string, init: RequestInit = {}) {
  const supabase = getSupabaseClient();
  const { data } = await supabase.auth.getSession();

  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (data.session?.access_token) {
    headers.set('Authorization', `Bearer ${data.session.access_token}`);
  }

  return fetch(input, {
    ...init,
    headers,
  });
}

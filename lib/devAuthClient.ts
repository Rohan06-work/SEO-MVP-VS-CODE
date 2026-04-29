/**
 * Development-mode authentication client
 * Provides local auth when Supabase is unavailable
 */

interface DevAuthSession {
  user: {
    id: string;
    email: string;
    email_confirmed: boolean;
  };
  session: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };
}

const DEV_AUTH_STORAGE_KEY = "dev-auth-session";

export function isDevAuthModeClient(): boolean {
  // If Supabase URL is not a real URL, we're in dev mode
  if (typeof window === "undefined") return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const isLocalhost = url.includes("localhost") || url.includes("127.0.0.1");
  const isInvalidUrl = !url.includes("supabase.co");
  return isLocalhost || isInvalidUrl;
}

export function devAuthSignUp(email: string, password: string): { session?: DevAuthSession; error?: string } {
  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const sessions = getStoredSessions();
  if (sessions.find((s) => s.user.email === email)) {
    return { error: "Email already in use." };
  }

  const session: DevAuthSession = {
    user: {
      id: `dev-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      email,
      email_confirmed: true,
    },
    session: {
      access_token: `dev-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      refresh_token: `dev-refresh-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      expires_in: 3600,
    },
  };

  localStorage.setItem(DEV_AUTH_STORAGE_KEY, JSON.stringify(session));
  return { session };
}

export function devAuthSignIn(email: string, password: string): { session?: DevAuthSession; error?: string } {
  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const sessions = getStoredSessions();
  const user = sessions.find((s) => s.user.email === email);

  if (!user) {
    return { error: "Invalid login credentials." };
  }

  const session: DevAuthSession = {
    user: user.user,
    session: {
      access_token: `dev-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      refresh_token: `dev-refresh-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      expires_in: 3600,
    },
  };

  localStorage.setItem(DEV_AUTH_STORAGE_KEY, JSON.stringify(session));
  return { session };
}

export function devAuthGetSession(): { session?: DevAuthSession; error?: string } {
  const stored = localStorage.getItem(DEV_AUTH_STORAGE_KEY);
  if (!stored) {
    return { error: "No session found." };
  }

  try {
    const session: DevAuthSession = JSON.parse(stored);
    return { session };
  } catch {
    return { error: "Invalid session." };
  }
}

export function devAuthSignOut(): void {
  localStorage.removeItem(DEV_AUTH_STORAGE_KEY);
}

function getStoredSessions(): DevAuthSession[] {
  try {
    const stored = localStorage.getItem("dev-auth-all-sessions");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function storeSession(session: DevAuthSession): void {
  const sessions = getStoredSessions();
  const filtered = sessions.filter((s) => s.user.email !== session.user.email);
  filtered.push(session);
  localStorage.setItem("dev-auth-all-sessions", JSON.stringify(filtered));
}

// Re-export signing methods with session tracking
export const devAuthSignUpWithTracking = (email: string, password: string) => {
  const result = devAuthSignUp(email, password);
  if (result.session) {
    storeSession(result.session);
  }
  return result;
};

export const devAuthSignInWithTracking = (email: string, password: string) => {
  const result = devAuthSignIn(email, password);
  if (result.session) {
    storeSession(result.session);
  }
  return result;
};

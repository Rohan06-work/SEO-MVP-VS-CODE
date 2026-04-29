/**
 * Development-only authentication layer
 * Provides mock authentication when Supabase is unavailable
 */

interface DevUser {
  id: string;
  email: string;
  password: string;
  emailConfirmed: boolean;
  metadata?: Record<string, unknown>;
}

// In-memory user store for development
const devUsers: Map<string, DevUser> = new Map();
const devSessions: Map<string, { userId: string; expiresAt: number }> = new Map();

// Initialize with default test user
const defaultTestUser: DevUser = {
  id: "dev-test-user-001",
  email: "aipromptengineer06@gmail.com",
  password: "VibeSEO!Test123",
  emailConfirmed: true,
  metadata: {
    full_name: "Vibe SEO Test User",
    role: "tester",
  },
};

devUsers.set(defaultTestUser.email.toLowerCase(), defaultTestUser);

export function isDevAuthMode(): boolean {
  // Dev mode is enabled in development OR when Supabase credentials don't resolve
  // Check if the URL looks invalid or if we're on localhost
    // Allow forcing dev auth with an env flag for local debugging
    if (process.env.ENABLE_DEV_AUTH === "true" || process.env.NEXT_PUBLIC_ENABLE_DEV_AUTH === "true") {
      return true;
    }

    // Dev mode is enabled in development when Supabase url is missing or clearly local
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const isLocalhost = url.includes("localhost") || url.includes("127.0.0.1");
    const isInvalidUrl = !url.includes("supabase.co");
    const isDevelopment = process.env.NODE_ENV === "development";

    return isDevelopment && (isLocalhost || isInvalidUrl);
}

export function devAuthCreateUser(
  email: string,
  password: string,
  emailConfirm: boolean = true,
  metadata?: Record<string, unknown>
): { user?: DevUser; error?: string } {
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail || !password) {
    return { error: "Email and password are required." };
  }

  if (devUsers.has(normalizedEmail)) {
    return { error: "User already exists." };
  }

  const user: DevUser = {
    id: `dev-user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    email: normalizedEmail,
    password,
    emailConfirmed: emailConfirm,
    metadata,
  };

  devUsers.set(normalizedEmail, user);
  return { user };
}

export function devAuthUpdateUser(email: string, updates: Partial<DevUser>): { user?: DevUser; error?: string } {
  const normalizedEmail = email.toLowerCase().trim();
  const user = devUsers.get(normalizedEmail);

  if (!user) {
    return { error: "User not found." };
  }

  const updated = { ...user, ...updates, email: user.email };
  devUsers.set(normalizedEmail, updated);
  return { user: updated };
}

export function devAuthFindUserByEmail(email: string): { user?: DevUser; error?: string } {
  const normalizedEmail = email.toLowerCase().trim();
  const user = devUsers.get(normalizedEmail);

  if (!user) {
    return { error: "User not found." };
  }

  return { user };
}

export function devAuthVerifyPassword(email: string, password: string): { valid: boolean; error?: string } {
  const normalizedEmail = email.toLowerCase().trim();
  const user = devUsers.get(normalizedEmail);

  if (!user) {
    return { valid: false, error: "Invalid login credentials" };
  }

  if (!user.emailConfirmed) {
    return { valid: false, error: "Email not confirmed." };
  }

  if (user.password !== password) {
    return { valid: false, error: "Invalid login credentials" };
  }

  return { valid: true };
}

export function devAuthCreateSession(userId: string): { sessionToken?: string; error?: string } {
  const sessionToken = `dev-session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

  devSessions.set(sessionToken, { userId, expiresAt });
  return { sessionToken };
}

export function devAuthGetSession(sessionToken: string): { userId?: string; error?: string } {
  const session = devSessions.get(sessionToken);

  if (!session) {
    return { error: "Session not found." };
  }

  if (Date.now() > session.expiresAt) {
    devSessions.delete(sessionToken);
    return { error: "Session expired." };
  }

  return { userId: session.userId };
}

export function devAuthGetUserById(userId: string): { user?: DevUser; error?: string } {
  for (const user of devUsers.values()) {
    if (user.id === userId) {
      return { user };
    }
  }
  return { error: "User not found." };
}

export function devAuthListAllUsers(): DevUser[] {
  return Array.from(devUsers.values());
}

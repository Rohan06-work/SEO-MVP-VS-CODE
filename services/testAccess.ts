import type { Plan } from "@/lib/plans";
import { supabaseAdmin } from "@/lib/supabaseAdminClient";

const DEFAULT_TEST_EMAIL = "aipromptengineer06@gmail.com";
const LEGACY_TEST_EMAIL = "aipromptengineer06@gmail.com1";

const userUnlimitedCache = new Map<string, boolean>();

function parseEmails(input: string | undefined): Set<string> {
  if (!input || !input.trim()) {
    return new Set([DEFAULT_TEST_EMAIL, LEGACY_TEST_EMAIL]);
  }

  return new Set(
    input
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

function isProdBlocked() {
  return process.env.NODE_ENV === "production" && process.env.ALLOW_TEST_UNLIMITED_IN_PROD !== "true";
}

export async function isUnlimitedEmail(email: string | null | undefined): Promise<boolean> {
  if (!email || isProdBlocked()) {
    return false;
  }

  const configured = parseEmails(process.env.UNLIMITED_TEST_EMAILS);
  const normalized = email.trim().toLowerCase();
  const alias = normalized.endsWith(".com1") ? normalized.replace(/\.com1$/, ".com") : normalized;
  return configured.has(normalized) || configured.has(alias);
}

export async function isUnlimitedUser(userId: string): Promise<boolean> {
  if (!userId || isProdBlocked()) {
    return false;
  }

  const cached = userUnlimitedCache.get(userId);
  if (typeof cached === "boolean") {
    return cached;
  }

  const response = await supabaseAdmin.auth.admin.getUserById(userId);
  const allowed = await isUnlimitedEmail(response.data.user?.email);
  userUnlimitedCache.set(userId, allowed);
  return allowed;
}

export function getUnlimitedPlan(): Plan {
  return {
    slug: "agency",
    name: "Unlimited Test",
    price: 0,
    clusterLimit: 999999,
    outlineLimit: 999999,
    articleLimit: 999999,
  };
}

export function getDefaultTestEmail(): string {
  return process.env.TEST_USER_EMAIL?.trim() || DEFAULT_TEST_EMAIL;
}

export function getDefaultTestPassword(): string {
  return process.env.TEST_USER_PASSWORD?.trim() || "VibeSEO!Test123";
}

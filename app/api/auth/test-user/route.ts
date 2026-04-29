import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdminClient";
import { toApiError } from "@/lib/security";
import { getDefaultTestEmail, getDefaultTestPassword } from "@/services/testAccess";
import {
  isDevAuthMode,
  devAuthCreateUser,
  devAuthUpdateUser,
  devAuthFindUserByEmail,
} from "@/lib/devAuth";

interface TestUserBody {
  email?: string;
  password?: string;
}

function normalizeTestEmail(email: string): string {
  const trimmed = email.trim().toLowerCase();
  if (trimmed.endsWith(".com1")) {
    return trimmed.replace(/\.com1$/, ".com");
  }
  return trimmed;
}

async function findUserByEmailSupabase(email: string) {
  const users: Array<{ id: string; email?: string | null }> = [];
  let page = 1;
  const perPage = 200;

  while (page <= 10) {
    const list = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (list.error) {
      throw list.error;
    }

    users.push(...(list.data.users ?? []));
    if ((list.data.users ?? []).length < perPage) {
      break;
    }
    page += 1;
  }

  return users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function POST(request: Request) {
  try {
    if (process.env.NODE_ENV === "production" && process.env.ENABLE_TEST_AUTH_ENDPOINT !== "true") {
      return NextResponse.json(
        { error: "Test account endpoint is disabled in production." },
        { status: 403 }
      );
    }

    let body: TestUserBody = {};
    try {
      body = (await request.json()) as TestUserBody;
    } catch {
      body = {};
    }

    const email = normalizeTestEmail(body.email?.trim() || getDefaultTestEmail());
    const password = body.password?.trim() || getDefaultTestPassword();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    // Use dev auth if Supabase is not properly configured
    if (isDevAuthMode()) {
      const existing = devAuthFindUserByEmail(email);
      if (existing.error) {
        // Create new user in dev auth
        const create = devAuthCreateUser(email, password, true, {
          full_name: "Vibe SEO Test User",
          role: "tester",
        });
        if (create.error) {
          return NextResponse.json({ error: create.error }, { status: 400 });
        }
      } else {
        // Update existing user password
        const update = devAuthUpdateUser(email, {
          password,
          emailConfirmed: true,
        });
        if (update.error) {
          return NextResponse.json({ error: update.error }, { status: 400 });
        }
      }

      return NextResponse.json({
        ok: true,
        email,
        password,
        message: "Test account is ready (Development Mode). Unlimited credits enabled.",
      });
    }

    // Fall back to Supabase
    const create = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: "Vibe SEO Test User",
        role: "tester",
      },
    });

    let userId = create.data.user?.id;

    if (create.error) {
      const existing = await findUserByEmailSupabase(email);
      if (!existing?.id) {
        throw create.error;
      }

      const update = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
        password,
        email_confirm: true,
      });
      if (update.error) {
        throw update.error;
      }
      userId = existing.id;
    }

    if (userId) {
      const userSync = await supabaseAdmin.from("users").upsert(
        {
          id: userId,
          email,
          role: "user",
        },
        { onConflict: "id" }
      );
      if (userSync.error) {
        // Keep auth bootstrap resilient even if optional profile table is unavailable.
      }
    }

    return NextResponse.json({
      ok: true,
      email,
      password,
      message: "Test account is ready and has unlimited credits.",
    });
  } catch (error: unknown) {
    const apiError = toApiError(error);
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}

"use client";

import { useState } from "react";
import { authenticatedFetch } from "@/lib/authenticatedFetch";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  isDevAuthModeClient,
  devAuthSignUpWithTracking,
  devAuthSignInWithTracking,
} from "@/lib/devAuthClient";

type AuthMode = "sign_in" | "sign_up";

export default function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("sign_in");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [testAccessLoading, setTestAccessLoading] = useState(false);

  const normalizeAuthError = (raw: string) => {
    const lower = raw.toLowerCase();
    if (lower.includes("invalid login credentials")) {
      return "Invalid login credentials. If this is a new account, verify email confirmation or use the Test Access button.";
    }
    if (lower.includes("email not confirmed")) {
      return "Your email is not confirmed yet. Please check your inbox and confirm before signing in.";
    }
    return raw;
  };

  const syncUserProfile = async () => {
    const response = await authenticatedFetch("/api/auth/sync-user", {
      method: "POST",
    });

    if (!response.ok) {
      // Do not block login/signup if profile table is not ready yet.
      return;
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const isDevMode = isDevAuthModeClient();

      if (isDevMode) {
        // Use dev auth in dev mode
        if (mode === "sign_up") {
          const result = devAuthSignUpWithTracking(email, password);
          if (result.error) {
            throw new Error(result.error);
          }
          setMessage("Account created and signed in. Redirecting...");
          window.location.href = "/dashboard";
          return;
        } else {
          const result = devAuthSignInWithTracking(email, password);
          if (result.error) {
            throw new Error(result.error);
          }
          setMessage("Signed in successfully. Redirecting...");
          window.location.href = "/dashboard";
          return;
        }
      }

      // Try Supabase in normal mode
      const supabase = getSupabaseClient();

      if (mode === "sign_up") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.session) {
          await syncUserProfile();
          setMessage("Account created and signed in. Redirecting...");
          window.location.href = "/dashboard";
          return;
        }

        setMessage("Account created. If email confirmation is enabled in Supabase, confirm your email before signing in.");
        setMode("sign_in");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await syncUserProfile();
        setMessage("Signed in successfully. Redirecting...");
        window.location.href = "/dashboard";
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Authentication failed.";
      setMessage(normalizeAuthError(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  const handleTestAccess = async () => {
    setTestAccessLoading(true);
    setMessage(null);

    try {
      const isDevMode = isDevAuthModeClient();

      const response = await fetch("/api/auth/test-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "aipromptengineer06@gmail.com",
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        email?: string;
        password?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.email || !payload.password) {
        throw new Error(payload.error || "Unable to create test account.");
      }

      if (isDevMode) {
        // Use dev auth sign-in
        const result = devAuthSignInWithTracking(payload.email, payload.password);
        if (result.error) {
          throw result.error;
        }
        setMessage("Test account is ready with unlimited credits (Dev Mode). Redirecting...");
        window.location.href = "/dashboard";
        return;
      }

      // Use Supabase sign-in
      const supabase = getSupabaseClient();
      const signIn = await supabase.auth.signInWithPassword({
        email: payload.email,
        password: payload.password,
      });

      if (signIn.error) {
        setEmail(payload.email);
        setPassword(payload.password);
        setMode("sign_in");
        throw signIn.error;
      }

      await syncUserProfile();
      setMessage("Test account is ready with unlimited credits. Redirecting...");
      window.location.href = "/dashboard";
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unable to setup test access.";
      setMessage(normalizeAuthError(errorMessage));
    } finally {
      setTestAccessLoading(false);
    }
  };

  return (
    <section className="page-shell">
      <div className="auth-shell">
        <aside className="auth-side">
          <p className="eyebrow">Workspace access</p>
          <h2>{mode === "sign_up" ? "Create your content ops workspace." : "Welcome back to the command center."}</h2>
          <p>
            Sign in to continue with keyword research, AI drafting, SEO optimization,
            audits, and publishing from one connected workflow.
          </p>
          <ul className="auth-points">
            <li>Research, brief, and draft without leaving the workspace.</li>
            <li>Track score changes, AI fixes, and version checkpoints.</li>
            <li>Export cleaner content packages when the page is ready to publish.</li>
          </ul>
        </aside>

        <div className="panel-card">
          <h1>{mode === "sign_up" ? "Create your account" : "Sign in"}</h1>
          <p>Use your email and password to access the AI SEO Content Factory.</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            <button className="btn btn-dark btn-lg" type="submit" disabled={loading}>
              {loading ? "Working..." : mode === "sign_up" ? "Create account" : "Sign in"}
            </button>
            <button
              className="btn btn-secondary btn-lg"
              type="button"
              onClick={handleTestAccess}
              disabled={testAccessLoading}
            >
              {testAccessLoading ? "Creating test access..." : "Use Test Access (Unlimited)"}
            </button>
          </form>
          {message ? <p className="message">{message}</p> : null}
          <button
            className="btn btn-secondary auth-switch"
            type="button"
            onClick={() => setMode(mode === "sign_in" ? "sign_up" : "sign_in")}
          >
            {mode === "sign_in" ? "Create new account" : "Back to sign in"}
          </button>
        </div>
      </div>
    </section>
  );
}

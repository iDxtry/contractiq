"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowLeft, FileText, Github, Loader2, PlayCircle } from "lucide-react";

type Provider = "demo" | "google" | "github";

type LoginFormProps = {
  error?: string;
  hasGoogle: boolean;
  hasGitHub: boolean;
};

const errorCopy: Record<string, string> = {
  OAuthSignin: "The provider could not start sign-in. Try again in a moment.",
  OAuthCallback: "The provider returned an incomplete sign-in response.",
  OAuthAccountNotLinked:
    "This email is already linked to another sign-in method. Use that method first.",
  AccessDenied: "Sign-in was denied. Choose another sign-in method.",
  CredentialsSignin: "Demo sign-in failed. Please try again.",
  Configuration:
    "This sign-in method is not configured yet. Demo access is still available.",
  default: "Sign-in could not be completed. Please try again.",
};

export function LoginForm({ error, hasGoogle, hasGitHub }: LoginFormProps) {
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);

  const configuredProviders = useMemo(
    () => [
      ...(hasGoogle ? [{ id: "google" as const, label: "Continue with Google" }] : []),
      ...(hasGitHub ? [{ id: "github" as const, label: "Continue with GitHub" }] : []),
    ],
    [hasGoogle, hasGitHub],
  );

  const message = error ? errorCopy[error] || errorCopy.default : null;

  async function handleSignIn(provider: Provider) {
    setLoadingProvider(provider);
    const result = await signIn(provider, {
      callbackUrl: "/dashboard",
      redirect: provider !== "demo",
    });

    if (provider === "demo" && result?.url) {
      window.location.href = result.url;
      return;
    }

    if (result?.error) {
      setLoadingProvider(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-950 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-normal">ContractIQ</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-5xl items-center px-6 py-10">
        <div className="grid w-full gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
          <section className="hidden lg:block">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-md bg-slate-950 text-white shadow-sm">
              <FileText className="h-6 w-6" />
            </div>
            <h1 className="max-w-xl text-5xl font-semibold tracking-normal text-slate-950">
              Review the contracts behind the dashboard.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
              Sign in to inspect extracted clauses, original PDFs, renewal alerts,
              and risk scoring backed by AWS Aurora PostgreSQL.
            </p>
            <div className="mt-8 grid max-w-lg gap-3">
              <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-950">Judge demo stays available</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  The demo workspace includes realistic contracts, original PDFs, alerts, and extracted obligations.
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-950">OAuth is enabled for live access</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Google and GitHub sign-in create or load a workspace automatically.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-blue-700 text-white lg:hidden">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-semibold tracking-normal text-slate-950">
                Sign in to ContractIQ
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use the judge demo workspace or continue with your account.
              </p>
            </div>

            {message && (
              <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {message}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleSignIn("demo")}
                disabled={loadingProvider !== null}
                className="flex w-full items-center justify-center gap-3 rounded-md bg-blue-700 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loadingProvider === "demo" ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <PlayCircle className="h-5 w-5" />
                )}
                Continue with Demo Workspace
              </button>

              {configuredProviders.length > 0 && (
                <>
                  <div className="flex items-center gap-3 py-2">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs font-medium text-slate-500">
                      Continue with your account
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  {configuredProviders.map((provider) => (
                    <button
                      key={provider.id}
                      type="button"
                      onClick={() => handleSignIn(provider.id)}
                      disabled={loadingProvider !== null}
                      className="flex w-full items-center justify-center gap-3 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {loadingProvider === provider.id ? (
                        <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                      ) : provider.id === "google" ? (
                        <GoogleMark />
                      ) : (
                        <Github className="h-5 w-5" />
                      )}
                      {provider.label}
                    </button>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

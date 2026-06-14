"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { signIn } from "next-auth/react";
import {
  ArrowLeft,
  FileText,
  GithubLogo,
  GoogleLogo,
  Lightning,
  PlayCircle,
  SpinnerGap,
} from "@phosphor-icons/react";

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
  const router = useRouter();
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);

  const configuredProviders = useMemo(
    () => [
      ...(hasGoogle ? [{ id: "google" as const, label: "Continue with Google" }] : []),
      ...(hasGitHub ? [{ id: "github" as const, label: "Continue with GitHub" }] : []),
    ],
    [hasGoogle, hasGitHub]
  );

  const message = error ? errorCopy[error] || errorCopy.default : null;

  async function handleSignIn(provider: Provider) {
    setLoadingProvider(provider);
    const result = await signIn(provider, {
      callbackUrl: "/dashboard",
      redirect: provider !== "demo",
    });

    if (provider === "demo" && !result?.error) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    if (result?.error) {
      setLoadingProvider(null);
    }
  }

  return (
    <main id="main-content" className="min-h-[100dvh] bg-[#F7F6F2] text-[#171717]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F6F2]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link href="/" className="interactive-press flex min-h-11 items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-[#171717] text-white">
              <FileText size={20} weight="duotone" />
            </span>
            <span className="text-base font-semibold tracking-[-0.02em]">ContractIQ</span>
          </Link>
          <Link
            href="/"
            className="interactive-press inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-[#5D584F] hover:bg-white"
          >
            <ArrowLeft size={16} weight="bold" />
            Home
          </Link>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100dvh-73px)] max-w-6xl gap-8 px-5 py-10 md:px-8 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-center">
        <div className="max-w-3xl" data-reveal>
          <p className="mono-label mb-5">Judge-ready access</p>
          <h1 className="max-w-3xl text-[clamp(3rem,7vw,6rem)] font-semibold leading-[0.92] tracking-[-0.065em]">
            Open the workspace behind the proof.
          </h1>
          <p className="mt-7 max-w-[55ch] text-lg leading-8 text-[#5D584F]">
            Review extracted clauses, live PDF access, renewal alerts, and Aurora-backed contract records.
          </p>
          <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-2">
            <Signal title="Demo includes" value="3 sample contracts" />
            <Signal title="OAuth providers" value="Google and GitHub" />
          </div>
        </div>

        <section className="surface-line soft-shadow rounded-xl p-5 md:p-6" data-reveal>
          <div className="mb-8 border-b border-[#E6E1D8] pb-5">
            <div className="mb-5 grid h-11 w-11 place-items-center rounded-md bg-[#E6F0FF] text-[#275EFE]">
              <Lightning size={22} weight="duotone" />
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">Sign in</h2>
            <p className="mt-2 text-sm leading-6 text-[#6F6A60]">
              Use the demo workspace or continue with your account.
            </p>
          </div>

          {message && (
            <div className="mb-4 rounded-md border border-[#E9D7A8] bg-[#F8F0D9] px-4 py-3 text-sm text-[#7A5300]">
              {message}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleSignIn("demo")}
              disabled={loadingProvider !== null}
              className="interactive-press flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-[#171717] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loadingProvider === "demo" ? (
                <SpinnerGap className="animate-spin" size={19} weight="bold" />
              ) : (
                <PlayCircle size={19} weight="duotone" />
              )}
              Continue with Demo Workspace
            </button>

            {configuredProviders.length > 0 && (
              <>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
                  <div className="h-px bg-[#E6E1D8]" />
                  <span className="font-mono text-[11px] font-medium text-[#6F6A60]">
                    Account access
                  </span>
                  <div className="h-px bg-[#E6E1D8]" />
                </div>

                {configuredProviders.map((provider) => (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => handleSignIn(provider.id)}
                    disabled={loadingProvider !== null}
                    className="interactive-press flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-[#E6E1D8] bg-white px-4 text-sm font-semibold text-[#171717] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loadingProvider === provider.id ? (
                      <SpinnerGap className="animate-spin text-[#6F6A60]" size={19} weight="bold" />
                    ) : provider.id === "google" ? (
                      <GoogleLogo size={19} weight="bold" />
                    ) : (
                      <GithubLogo size={19} weight="fill" />
                    )}
                    {provider.label}
                  </button>
                ))}
              </>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

function Signal({ title, value }: { title: string; value: string }) {
  return (
    <div className="surface-line rounded-xl p-4">
      <p className="font-mono text-[11px] text-[#6F6A60]">{title}</p>
      <p className="mt-2 text-sm font-semibold">{value}</p>
    </div>
  );
}

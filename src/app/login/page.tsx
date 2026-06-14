import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const hasGoogle = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
  const hasGitHub = Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET);

  return <LoginForm error={error} hasGoogle={hasGoogle} hasGitHub={hasGitHub} />;
}

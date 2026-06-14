import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Database, Fingerprint, GearSix, HardDrives, SignIn } from "@phosphor-icons/react/dist/ssr";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const org = await db.organization.findUnique({
    where: { id: session.user.organizationId },
  });

  const databaseLabel = process.env.DATABASE_URL?.includes(".rds.amazonaws.com")
    ? "AWS Aurora PostgreSQL"
    : "PostgreSQL-compatible database";
  const extractionLabel = process.env.GEMINI_API_KEY
    ? "Gemini extraction with fallback"
    : process.env.OPENAI_API_KEY
      ? "OpenAI extraction with fallback"
      : "Rule-based extraction";
  const storageLabel = process.env.BLOB_READ_WRITE_TOKEN
    ? "Vercel Blob uploads"
    : "Small-file demo uploads";

  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
        <div>
          <p className="mono-label mb-4">Workspace settings</p>
          <h1 className="text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            Configuration and proof points.
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-7 text-[#5D584F]">
            These labels reflect the active runtime configuration for the deployed app.
          </p>
        </div>
        <div className="surface-line rounded-xl p-4">
          <p className="font-mono text-[11px] text-[#6F6A60]">Workspace</p>
          <p className="mt-2 text-sm font-semibold">{org?.name || "ContractIQ Workspace"}</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
        <div className="surface-line rounded-xl p-5 md:p-6" data-reveal>
          <GearSix size={24} weight="duotone" className="text-[#275EFE]" />
          <h2 className="mt-10 text-2xl font-semibold tracking-[-0.045em]">Account</h2>
          <div className="mt-6 space-y-5">
            <SettingLine label="Name" value={session.user.name || "Reviewer"} />
            <SettingLine label="Email" value={session.user.email || "Not available"} />
            <SettingLine label="Plan" value={org?.plan || "FREE"} />
          </div>
        </div>

        <div className="surface-line rounded-xl p-5 md:p-6" data-reveal>
          <div className="mb-5 border-b border-[#E6E1D8] pb-4">
            <h2 className="text-2xl font-semibold tracking-[-0.045em]">Submission stack</h2>
            <p className="mt-2 text-sm leading-6 text-[#6F6A60]">
              The live build is wired for Aurora persistence, Gemini extraction, and judge access.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <StackStatus icon={Database} label="Database" value={databaseLabel} />
            <StackStatus icon={Fingerprint} label="Extraction" value={extractionLabel} />
            <StackStatus icon={HardDrives} label="File storage" value={storageLabel} />
            <StackStatus
              icon={SignIn}
              label="Judge access"
              value={process.env.DEMO_LOGIN_ENABLED === "false" ? "OAuth only" : "Demo login enabled"}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function SettingLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-[#E6E1D8] pt-4">
      <p className="font-mono text-[11px] text-[#6F6A60]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function StackStatus({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Database;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-[#E6E1D8] bg-[#FBFAF7] p-4">
      <Icon size={20} weight="duotone" className="mb-6 text-[#275EFE]" />
      <p className="font-mono text-[11px] text-[#6F6A60]">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6">{value}</p>
    </div>
  );
}

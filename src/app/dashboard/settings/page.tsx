import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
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
      : "Free rule-based extraction";
  const storageLabel = process.env.BLOB_READ_WRITE_TOKEN
    ? "Vercel Blob uploads"
    : "Small-file demo uploads";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your workspace settings.</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Workspace</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Organization Name</label>
              <p className="text-sm text-gray-900 mt-1">{org?.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Plan</label>
              <p className="text-sm text-gray-900 mt-1">{org?.plan || "FREE"}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Account</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-sm text-gray-900 mt-1">{session.user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <p className="text-sm text-gray-900 mt-1">{session.user.name}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Submission Stack</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <StackStatus label="Database" value={databaseLabel} />
            <StackStatus label="Extraction" value={extractionLabel} />
            <StackStatus label="File Storage" value={storageLabel} />
            <StackStatus
              label="Judge Access"
              value={process.env.DEMO_LOGIN_ENABLED === "false" ? "OAuth only" : "Demo login enabled"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StackStatus({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-gray-50 px-4 py-3">
      <p className="text-xs font-medium uppercase text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

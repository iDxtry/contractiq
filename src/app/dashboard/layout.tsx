"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Bell,
  FileText,
  GearSix,
  House,
  SignOut,
  TrayArrowUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/dashboard/contracts", label: "Contracts", icon: FileText },
  { href: "/dashboard/contracts/upload", label: "Upload", icon: TrayArrowUp },
  { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  { href: "/dashboard/settings", label: "Settings", icon: GearSix },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="min-h-[100dvh] bg-[#F7F6F2] text-[#171717]">
      <header className="sticky top-0 z-40 border-b border-[#E6E1D8] bg-[#F7F6F2]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 py-4 md:px-8">
          <div className="grid gap-4 lg:grid-cols-[auto_1fr_auto] lg:items-center">
            <Link href="/dashboard" className="interactive-press flex min-h-11 items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-[#171717] text-white">
                <FileText size={19} weight="duotone" />
              </span>
              <span className="text-base font-semibold tracking-[-0.02em]">ContractIQ</span>
            </Link>

            <nav className="flex gap-2 overflow-x-auto lg:justify-center">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "interactive-press flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium",
                      isActive
                        ? "bg-[#171717] text-white"
                        : "text-[#5D584F] hover:bg-white hover:text-[#171717]"
                    )}
                  >
                    <item.icon size={16} weight={isActive ? "fill" : "duotone"} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-between gap-3 lg:justify-end">
              <div className="min-w-0 text-left lg:text-right">
                <p className="truncate text-sm font-semibold">
                  {session?.user?.name || "Reviewer"}
                </p>
                <p className="truncate font-mono text-[11px] text-[#6F6A60]">
                  {session?.user?.email || "demo@contractiq.dev"}
                </p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="interactive-press grid h-10 w-10 place-items-center rounded-md border border-[#E6E1D8] bg-white text-[#5D584F] hover:text-[#171717]"
                aria-label="Sign out"
              >
                <SignOut size={18} weight="duotone" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  );
}

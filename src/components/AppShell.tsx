// The frame around the signed-in app: a normal web app layout.
//
//   wide screens   left menu | feed column | right rail
//   medium screens left menu | feed column
//   phone-sized    top bar + bottom tabs
//
// Menu items without an `href` are not built yet and show as "soon".

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { signOut } from "@/lib/authRepo";
import type { UserProfile } from "@/lib/types";

import { Icon, type IconName } from "./Icon";
import { Avatar } from "./ui";

interface NavItem {
  label: string;
  icon: IconName;
  href?: string;
}

const NAV: NavItem[] = [
  { label: "Home", icon: "home", href: "/home" },
  { label: "Trees", icon: "trees" },
  { label: "Messages", icon: "chat" },
  { label: "Notifications", icon: "bell" },
  { label: "Profile", icon: "user", href: "/profile" },
];

// The bottom bar on phones has room for four items plus the + button.
const TABS: (NavItem | "create")[] = [NAV[0], NAV[1], "create", NAV[2], NAV[4]];

function SidebarItem({ item, active }: { item: NavItem; active: boolean }) {
  const base = "flex items-center gap-4 rounded-full px-4 py-3 text-lg";
  if (!item.href) {
    return (
      <span aria-disabled="true" title="Coming soon" className={`${base} cursor-not-allowed text-muted/70`}>
        <Icon name={item.icon} />
        {item.label}
        <span className="ml-auto rounded-full bg-ink3 px-2 py-0.5 text-[11px]">soon</span>
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${base} hover:bg-ink3 ${active ? "bg-ink3 font-bold text-emerald" : "text-fg"}`}
    >
      <Icon name={item.icon} />
      {item.label}
    </Link>
  );
}

export function AppShell({ profile, children }: { profile: UserProfile; children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1280px] justify-center">
      {/* Left menu (wide screens) */}
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col justify-between border-r border-line px-4 py-6 lg:flex">
        <div>
          <Link href="/home" className="mb-8 block px-3">
            <Image src="/images/sentaku-wordmark-clean.svg" alt="SenTaku" width={150} height={47} unoptimized priority />
          </Link>
          <nav aria-label="Main" className="flex flex-col gap-1">
            {NAV.map((item) => (
              <SidebarItem key={item.label} item={item} active={item.href === pathname} />
            ))}
          </nav>
          <Link
            href="/home#compose"
            className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-emerald font-bold text-ink transition hover:bg-emerald-hi"
          >
            Create post
          </Link>
        </div>
        <div className="flex items-center gap-3 rounded-st-lg border border-line bg-ink2 p-3">
          <Link href="/profile" className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar name={profile.displayName} seed={profile.username} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{profile.displayName}</span>
              <span className="block truncate text-xs text-muted">@{profile.username}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            aria-label="Log out"
            title="Log out"
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-ink3 hover:text-fg"
          >
            <Icon name="logout" className="size-5" />
          </button>
        </div>
      </aside>

      {/* Middle column */}
      <div className="flex min-w-0 flex-1 flex-col lg:max-w-[640px] lg:border-r lg:border-line">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden">
          <Link href="/home"><Image src="/images/sentaku-wordmark-clean.svg" alt="SenTaku" width={112} height={35} unoptimized priority /></Link>
          <span className="text-muted" title="Notifications: coming soon">
            <Icon name="bell" />
          </span>
        </header>
        <main className="flex-1 pb-24 lg:pb-8">{children}</main>
      </div>

      {/* Right rail (very wide screens) */}
      <aside className="hidden w-[320px] shrink-0 px-6 py-6 xl:block">
        <div className="rounded-st-lg border border-line bg-ink2 p-4">
          <h2 className="st-h2 mb-2">Trees to join</h2>
          <p className="text-sm text-muted">Communities for every kind of fan will show up here.</p>
        </div>
      </aside>

      {/* Bottom tabs (phone-sized windows) */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex h-16 items-center justify-around border-t border-line bg-ink px-2 lg:hidden">
        {TABS.map((tab) =>
          tab === "create" ? (
            <Link
              key="create"
              href="/home#compose"
              aria-label="Create post"
              className="grid size-12 place-items-center rounded-2xl bg-emerald text-ink"
            >
              <Icon name="plus" />
            </Link>
          ) : tab.href ? (
            <Link key={tab.label} href={tab.href} className={`flex flex-col items-center gap-0.5 text-[11px] ${tab.href === pathname ? "text-emerald" : "text-muted"}`}>
              <Icon name={tab.icon} />
              {tab.label}
            </Link>
          ) : (
            <span key={tab.label} aria-disabled="true" title="Coming soon" className="flex flex-col items-center gap-0.5 text-[11px] text-muted/60">
              <Icon name={tab.icon} />
              {tab.label}
            </span>
          ),
        )}
      </nav>
    </div>
  );
}

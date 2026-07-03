"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function Nav() {
  const pathname = usePathname();

  if (pathname.startsWith("/workspace/")) return null;

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-700">
      <div className="mx-auto flex h-10 max-w-5xl items-center justify-between px-8">
        <Link
          href="/"
          className="font-mono text-xs font-medium tracking-tight text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50 transition-colors"
        >
          ThinkForge
        </Link>
        <nav className="flex items-center gap-5">
          <NavLink href="/" label="Home" pathname={pathname} />
          <NavLink href="/history" label="History" pathname={pathname} />
        </nav>
      </div>
    </header>
  );
}

function NavLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string;
}) {
  const isActive = pathname === href;
  return (
    <Link
      href={href}
      className={cn(
        "font-mono text-[10px] transition-colors",
        isActive
          ? "text-neutral-900 dark:text-neutral-50"
          : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
      )}
    >
      {label}
    </Link>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Header nav link with an active-route highlight. */
export function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
        active
          ? "bg-white/10 text-hi"
          : "text-mid hover:bg-white/5 hover:text-hi"
      }`}
    >
      {children}
    </Link>
  );
}

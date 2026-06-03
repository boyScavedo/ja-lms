"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "dashboard" },
  { href: "/courses", label: "courses" },
  { href: "/stats", label: "stats" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#0a0a0a]/95 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 h-[60px]">
        <Link
          href="/"
          className="font-mono font-bold text-sm text-[#e0e0e0] hover:text-[#d4f600] transition-colors tracking-tight"
        >
          <span className="text-[#555]">/home/</span>learn<span className="text-[#d4f600]">_</span>
        </Link>

        <ul className="hidden md:flex items-center gap-1 text-xs font-mono">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`px-3 py-1.5 rounded-[2px] transition-colors ${
                  (href === "/" ? pathname === "/" : pathname.startsWith(href))
                    ? "text-[#d4f600] bg-[#d4f600]/8"
                    : "text-[#666] hover:text-[#e0e0e0] hover:bg-[#1a1a1a]"
                }`}
              >
                {(href === "/" ? pathname === "/" : pathname.startsWith(href))
                  ? `[${label}]`
                  : label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={logout}
            className="rounded-[2px] border border-[#2a2a2a] text-[#555] px-3 py-1.5 text-xs font-mono hover:border-red-500/30 hover:text-red-400 transition-colors"
          >
            logout
          </button>
        </div>

        <button
          className="md:hidden p-1 text-[#666] hover:text-[#e0e0e0] transition-colors font-mono text-xs"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? "[×]" : "[≡]"}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-[#1a1a1a] bg-[#0a0a0a]">
          <ul className="flex flex-col px-6 py-4 gap-2">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`block text-xs font-mono py-1.5 transition-colors ${
                    pathname === href ? "text-[#d4f600]" : "text-[#666] hover:text-[#e0e0e0]"
                  }`}
                >
                  {pathname === href ? `> ${label}` : `  ${label}`}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <button
                onClick={() => { setOpen(false); logout(); }}
                className="inline-block rounded-[2px] border border-[#2a2a2a] text-[#555] px-4 py-1.5 text-xs font-mono hover:text-red-400 hover:border-red-500/30 transition-colors"
              >
                logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const menu = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/certifications", label: "Certifications" },
  { href: "/contact", label: "Contact" }
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <nav className="container-custom flex h-16 items-center justify-between gap-3">
        <Link href="/" className="font-semibold tracking-tight">
          Adimas<span className="text-primary">.devops</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {menu.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm transition",
                  active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/contact" className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
            Hire Me
          </Link>
        </div>
      </nav>

      <div className="container-custom flex gap-2 overflow-x-auto pb-3 md:hidden">
        {menu.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs transition",
                active ? "bg-primary text-primary-foreground" : "bg-muted"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}

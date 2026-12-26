"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/public/container";
import { cn } from "@/lib/utils";

type SiteNavProps = {
  name: string;
  /** Whether to link to Notes. */
  showNotes: boolean;
};

/**
 * The site's links. Short enough to fit a phone, so there is no menu to open.
 * Your name is the link home on every page except the homepage, where it is
 * already the headline.
 */
export function SiteNav({ name, showNotes }: SiteNavProps) {
  const pathname = usePathname();
  const home = pathname === "/";
  const links = [
    { href: "/#work", label: "Work" },
    { href: "/projects", label: "Projects" },
    ...(showNotes ? [{ href: "/notes", label: "Notes" }] : []),
    { href: "/about", label: "About" },
    { href: pathname === "/about" ? "/about#contact" : "/#contact", label: "Contact" },
  ];

  return (
    <header>
      <Container className={cn("flex flex-wrap items-center gap-x-9 gap-y-1 py-4 sm:py-5", home ? "justify-end" : "justify-between")}>
        {home ? null : (
          <Link href="/" className="focus-ring rounded-sm text-xl font-semibold tracking-[-0.025em]">
            {name}
          </Link>
        )}
        <nav aria-label="Main" className="flex w-full justify-between gap-x-[clamp(10px,2.4vw,36px)] text-[15px] font-semibold min-[380px]:text-base sm:w-auto sm:text-[17px]">
          {links.map(({ href, label }) => {
            const active = !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className="focus-ring rounded-sm py-1.5 underline-offset-[6px] hover:underline aria-[current]:underline"
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </Container>
    </header>
  );
}

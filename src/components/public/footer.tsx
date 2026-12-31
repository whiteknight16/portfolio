import Link from "next/link";
import { Container } from "@/components/public/container";
import { brand } from "@/lib/config";
import { socialLinks } from "@/lib/socials";
import type { Profile } from "@/lib/types";

const LINK = "focus-ring rounded-sm underline underline-offset-4 focus-visible:outline-ground";

type SiteFooterProps = {
  name?: string;
  handle?: string;
  socials?: Profile["socials"] | null;
  showNotes: boolean;
};

/** Whose site this is, and where else to find us. Joins the contact block when one sits above it. */
export function SiteFooter({ name = brand.name, handle = brand.handle, socials, showNotes }: SiteFooterProps) {
  return (
    <footer className="relative z-10 mt-[clamp(80px,10vw,160px)] rounded-t-[28px] bg-ink text-ground">
      <Container className="flex flex-wrap gap-x-7.5 gap-y-3.5 py-9">
        <p className="mr-auto">
          {handle}, founded and led by{" "}
          <Link href="/about" className={LINK}>
            {name}
          </Link>
        </p>
        {socialLinks(socials).map(({ key, label, href }) => (
          <a key={key} href={href} target="_blank" rel="me noopener noreferrer" className={LINK}>
            {label}
          </a>
        ))}
        {showNotes ? (
          <a href="/notes/rss.xml" className={LINK}>
            RSS
          </a>
        ) : null}
      </Container>
    </footer>
  );
}

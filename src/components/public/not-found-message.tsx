import Link from "next/link";
import { Container } from "@/components/public/container";

const LINK = "focus-ring rounded-sm font-semibold underline underline-offset-4";

/** What a wrong address shows, with ways back in. */
export function NotFoundMessage() {
  return (
    <Container className="py-[clamp(64px,12vw,180px)]">
      <h1 className="type-page text-balance">There is no page here</h1>
      <p className="type-body mt-5 max-w-[50ch] text-pretty">
        The link may be old, or the address may have a typo. These work:
      </p>
      <p className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-lg">
        <Link href="/" className={LINK}>
          Home
        </Link>
        <Link href="/projects" className={LINK}>
          Projects
        </Link>
        <Link href="/about" className={LINK}>
          About me
        </Link>
      </p>
    </Container>
  );
}

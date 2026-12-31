import Link from "next/link";
import { PageIntro } from "@/components/public/page-intro";

const LINK = "focus-ring rounded-sm font-semibold underline underline-offset-4";

/** What a wrong address shows, with ways back in. */
export function NotFoundMessage() {
  return (
    <PageIntro title="Page not found" text="The link may be out of date, or the address may contain a typo.">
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
    </PageIntro>
  );
}

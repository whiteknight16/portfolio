import Link from "next/link";
import type { FactItem } from "@/lib/facts";

const LINK = "focus-ring rounded-sm underline underline-offset-4";

/** A piece of text from `lib/facts`, as a link when it has somewhere to go. */
export function FactValue({ item }: { item: FactItem }) {
  if (!item.href) return <>{item.text}</>;
  if (/^[/#]/.test(item.href)) {
    return (
      <Link href={item.href} className={LINK}>
        {item.text}
      </Link>
    );
  }
  return (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {item.text}
    </a>
  );
}

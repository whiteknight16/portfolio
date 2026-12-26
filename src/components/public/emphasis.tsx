import { splitEmphasis, stripEmphasis } from "@/lib/format";

/**
 * Text whose one `*…*` phrase renders in italics (the About tagline and bio). Anything else (no pair, a stray or second `*`) renders
 * as plain text with the markers removed, so a literal `*` never shows.
 */
export function Emphasis({ text }: { text: string }) {
  const parts = splitEmphasis(text);
  if (!parts) return <>{stripEmphasis(text)}</>;
  return (
    <>
      {parts.before}
      <em className="italic">{parts.em}</em>
      {parts.after}
    </>
  );
}

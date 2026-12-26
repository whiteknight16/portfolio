import { cn } from "@/lib/utils";

/**
 * Typography classes shared between the public `Prose` renderer below and
 * the admin's Tiptap `RichTextEditor` content area (`@/components/editor/
 * rich-text-editor`), so WYSIWYG editing matches the public render. Uses
 * Tailwind utility classes scoped to `[&_x]` descendant selectors rather
 * than the `@tailwindcss/typography` plugin, so it stays on the same design
 * tokens as the rest of the site.
 */
export const proseClassNames = cn(
  "max-w-none text-[1.1875rem] leading-[1.65] text-foreground wrap-break-word",
  "[&>*+*]:mt-5",
  "[&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-[-0.03em] [&_h1]:mt-12",
  "[&_h2]:text-[1.75rem] [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:tracking-[-0.025em] [&_h2]:mt-12",
  "[&_h3]:text-[1.375rem] [&_h3]:leading-snug [&_h3]:font-semibold [&_h3]:tracking-[-0.018em] [&_h3]:mt-9",
  "[&_h4]:font-semibold [&_h4]:mt-7",
  "[&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4",
  "[&_strong]:font-semibold",
  "[&_mark]:rounded-sm [&_mark]:bg-tint [&_mark]:px-1 [&_mark]:text-inherit",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2",
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2",
  "[&_li]:marker:text-talk",
  "[&_blockquote]:text-[1.375rem] [&_blockquote]:leading-snug [&_blockquote]:font-medium [&_blockquote]:tracking-[-0.012em] [&_blockquote]:text-talk [&_blockquote]:my-9",
  "[&_code]:rounded-md [&_code]:bg-tint [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-panel [&_pre]:bg-ink [&_pre]:p-6 [&_pre]:font-mono [&_pre]:text-[0.95rem] [&_pre]:leading-[1.6] [&_pre]:text-ground",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_pre_code]:text-[1em]",
  "[&_img]:rounded-panel",
  "[&_hr]:border-rule",
);

type ProseProps = {
  /** Already-sanitized HTML (see `sanitizeHtml` in `@/lib/sanitize.ts`, run
   * at write-time in the admin editor) — safe to render as-is. */
  html: string;
  className?: string;
};

/**
 * Styled container for rendering sanitized rich-text HTML (project/post
 * `content`).
 */
export function Prose({ html, className }: ProseProps) {
  return (
    <div
      className={cn(proseClassNames, className)}
      // Content is sanitized at write-time via `sanitizeHtml` before it's
      // ever stored, so rendering it here is safe.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

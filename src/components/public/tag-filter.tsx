"use client";

import { cn } from "@/lib/utils";

type TagFilterProps = {
  /** Distinct tags available to filter by, in display order. */
  tags: string[];
  /** Currently active tag, or `null` for "All". */
  value: string | null;
  onChange: (tag: string | null) => void;
  className?: string;
};

/** Tag filter with a leading "All" option. The caller owns `value`/`onChange`. */
export function TagFilter({ tags, value, onChange, className }: TagFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter by tag"
      className={cn("flex flex-wrap gap-2", className)}
    >
      <Chip label="All" active={value === null} onClick={() => onChange(null)} />
      {tags.map((tag) => (
        <Chip key={tag} label={tag} active={value === tag} onClick={() => onChange(tag)} />
      ))}
    </div>
  );
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "focus-ring cursor-pointer rounded-xl px-4 py-2.5 font-medium transition-colors",
        active ? "bg-ink text-ground" : "bg-card hover:bg-tint",
      )}
    >
      {label}
    </button>
  );
}

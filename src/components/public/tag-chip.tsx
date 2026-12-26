import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small tag label. */
export function TagChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block rounded-lg bg-tint px-2.5 py-1 text-[15px] leading-snug", className)}>{children}</span>
  );
}

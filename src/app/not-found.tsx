import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/public/not-found-message";

export const metadata: Metadata = { title: "Page not found" };

/** Any address no route matches. */
export default function NotFound() {
  return (
    <main>
      <NotFoundMessage />
    </main>
  );
}

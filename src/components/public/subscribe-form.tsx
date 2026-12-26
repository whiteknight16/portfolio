"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { subscribeAction, type SubscribeFormState } from "@/app/(site)/subscribe/actions";
import { cn } from "@/lib/utils";

const initialState: SubscribeFormState = {};

function SubscribeButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="focus-ring cursor-pointer rounded-xl bg-voice px-6 py-3.5 font-semibold text-ink transition-[scale,opacity] duration-150 hover:opacity-90 focus-visible:outline-ground active:scale-[0.97] disabled:opacity-60"
    >
      {pending ? "Subscribing…" : "Subscribe"}
    </button>
  );
}

/**
 * The email sign-up panel, bound to `subscribeAction` (works without
 * JavaScript). Carries the page's `#subscribe` anchor, so use one per page.
 */
export function SubscribePanel({ title, source, className }: { title: string; source: string; className?: string }) {
  const [state, formAction] = useActionState(subscribeAction, initialState);

  return (
    <section
      id="subscribe"
      aria-labelledby="subscribe-title"
      className={cn(
        "scroll-mt-24 grid gap-x-12 gap-y-6 rounded-panel bg-ink p-[clamp(26px,3.4vw,48px)] text-ground lg:grid-cols-2 lg:items-center",
        className,
      )}
    >
      <div>
        <h2 id="subscribe-title" className="text-[clamp(26px,2.5vw,38px)] leading-[1.1] font-semibold tracking-[-0.028em]">
          {title}
        </h2>
        <p className="mt-2.5 text-[17px]">One email when I publish something new. Nothing else.</p>
      </div>

      <form action={formAction} className="relative">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            aria-label="Your email"
            className="min-w-0 flex-1 rounded-xl bg-ground px-4 py-3 text-lg text-ink placeholder:text-faint focus:outline-3 focus:outline-voice"
          />
          <SubscribeButton />
        </div>
        <input type="hidden" name="source" value={source} />
        {/* Honeypot, same as the contact form's. */}
        <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 -z-10 size-px overflow-hidden opacity-0">
          <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        {state.error ? (
          <p role="alert" className="mt-3 font-medium text-[#ffb4a8]">
            {state.error}
          </p>
        ) : null}
        {state.ok ? (
          <p role="status" className="mt-3 font-medium">
            You&apos;re in. The next note will come by email.
          </p>
        ) : null}
      </form>
    </section>
  );
}

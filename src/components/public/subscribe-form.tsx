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
      className="focus-ring cursor-pointer rounded-xl bg-voice px-6 py-3.5 font-semibold text-ink focus-visible:outline-ground press disabled:opacity-60"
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
        <h2 id="subscribe-title" className="text-[clamp(24px,2.3vw,36px)] leading-[1.08] font-extrabold tracking-[-0.03em] [font-stretch:118%]">
          {title}
        </h2>
        <p className="mt-2.5 text-[17px]">You get one email for each new note.</p>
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
            You&apos;re subscribed. New notes will arrive by email.
          </p>
        ) : null}
      </form>
    </section>
  );
}

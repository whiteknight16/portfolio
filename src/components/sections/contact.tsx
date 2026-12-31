"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { sendContactAction, type ContactFormState } from "@/app/(site)/contact/actions";
import { Container } from "@/components/public/container";
import { stage as show } from "@/components/stage/bus";
import { Waveform, type WaveformHandle } from "@/components/voice/waveform";
import type { ContactKind } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: ContactFormState = {};

const KINDS: { value: ContactKind; label: string; prompt: string }[] = [
  { value: "project", label: "A project", prompt: "What do you need built, and by when?" },
  { value: "role", label: "A role", prompt: "What is the role, and what would it involve?" },
];

const FIELD =
  "block w-full rounded-xl border-[1.5px] border-input bg-card px-4 py-3 text-lg leading-[1.45] transition-colors placeholder:text-faint focus:border-ink focus:outline-3 focus:outline-voice";
const LABEL = "mb-2 block font-semibold";

/**
 * The contact form beside a wave that moves as the visitor
 * types. Links marked `data-contact-kind` (on About) preselect
 * what the message is about. A failed send keeps everything that was typed.
 * With `stage` (the homepage) the 3D website floats beside it and stirs, and
 * the form is for projects only: roles are discussed on About.
 */
export function Contact({ email, stage = false }: { email: string | null; stage?: boolean }) {
  // `action` serves visitors without JavaScript; `sent` is the result of `onSubmit`.
  const [pageState, formAction] = useActionState(sendContactAction, initialState);
  const [sent, setSent] = useState<ContactFormState | null>(null);
  const [pending, startTransition] = useTransition();
  const state = sent ?? pageState;
  const [kind, setKind] = useState<ContactKind>(pageState.values?.kind ?? "project");
  const wave = useRef<WaveformHandle>(null);
  const prompt = KINDS.find((k) => k.value === kind)?.prompt;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-contact-kind]") : null;
      const next = link?.dataset.contactKind;
      if (next === "project" || next === "role") setKind(next);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Sent by hand for two reasons: React empties a form after its `action` runs,
  // even when sending failed, and a lost connection would otherwise replace the
  // whole page with an error screen. Either way the message must stay put.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      let result: ContactFormState;
      try {
        result = await sendContactAction(initialState, data);
      } catch {
        result = { error: "Your message didn't send. Check your connection and try again." };
      }
      if (result.ok) {
        for (const name of ["name", "email", "message"]) {
          const field = form.elements.namedItem(name);
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.value = "";
        }
      }
      setSent(result);
    });
  };

  return (
    <section
      id="contact"
      data-contact
      data-stop={stage ? "contact" : undefined}
      aria-labelledby="contact-title"
      style={stage ? ({ "--room": "var(--room-green)" } as CSSProperties) : undefined}
      className={cn(
        "on-dark scroll-mt-0",
        stage
          ? "flex min-h-svh flex-col justify-center flat:bg-(--room)"
          : "mt-[clamp(80px,10vw,160px)] rounded-t-[28px] bg-ink pt-[clamp(60px,8vw,120px)] pb-[clamp(40px,5vw,72px)]",
      )}
    >
      <Container
        className={
          stage
            ? "pt-[38svh] pb-12 side:py-[clamp(48px,8svh,96px)] flat:py-[clamp(64px,9vw,140px)]"
            : "grid gap-[clamp(30px,6vw,100px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
        }
      >
        <div data-words className={stage ? "mb-7 side:w-[52%]" : "flex flex-col"}>
          <h2 id="contact-title" className="type-page">
            Contact
          </h2>
          <p className="mt-4 max-w-[36ch] text-[clamp(18px,1.5vw,22px)] leading-[1.45] text-pretty">
            {stage ? "Tell us about your project. We'll reply by email." : "Tell us about your project, or a role for Harsh. We'll reply by email."}
          </p>
          {email ? (
            <p className="mt-3 text-[17px]">
              Email:{" "}
              <a href={`mailto:${email}`} className="focus-ring rounded-sm font-semibold break-all underline underline-offset-4">
                {email}
              </a>
            </p>
          ) : null}
          {stage ? null : (
            <div className="relative mt-6 h-16 md:h-auto md:min-h-[110px] md:flex-1">
              <Waveform ref={wave} from="left" className="absolute inset-0" />
            </div>
          )}
        </div>

        <form
          action={formAction}
          onSubmit={onSubmit}
          onInput={() => {
            wave.current?.speak(0.75);
            show.speak(0.8);
          }}
          className={cn(
            "relative -mx-1.5 grid gap-x-4.5 gap-y-5.5 rounded-panel bg-ground px-5 py-5.5 text-ink [--focus:var(--talk)] sm:mx-0 sm:p-[clamp(24px,2.8vw,42px)] lg:grid-cols-2",
            stage && "side:w-[52%] side:p-[clamp(20px,2.2vw,32px)]",
          )}
        >
          {stage ? (
            <input type="hidden" name="kind" value="project" />
          ) : (
            <fieldset className="grid grid-cols-2 gap-2.5 lg:col-span-2">
              <legend className={LABEL}>Subject</legend>
              {KINDS.map(({ value, label }) => (
                <label key={value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="kind"
                    value={value}
                    checked={kind === value}
                    onChange={() => setKind(value)}
                    className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  <span className="block rounded-xl bg-tint px-4 py-3 text-center font-medium transition-colors peer-checked:bg-ink peer-checked:text-ground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-talk">
                    {label}
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          <Field id="contact-name" label="Your name">
            <input id="contact-name" name="name" autoComplete="name" required defaultValue={state.values?.name} className={FIELD} />
          </Field>
          <Field id="contact-email" label="Your email">
            <input id="contact-email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} className={FIELD} />
          </Field>
          <Field id="contact-message" label="Message" wide>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              placeholder={prompt}
              defaultValue={state.values?.message}
              className={FIELD}
            />
          </Field>

          {/* Honeypot: unreachable for people, but bots that fill every input fill this too. */}
          <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 -z-10 size-px overflow-hidden opacity-0">
            <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {state.error ? (
            <p role="alert" className="font-medium text-destructive lg:col-span-2">
              {state.error}
            </p>
          ) : null}
          {state.ok ? (
            <p role="status" className="font-medium lg:col-span-2">
              Thank you. Your message has been sent, and we&apos;ll reply by email.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="press focus-ring cursor-pointer rounded-xl bg-voice py-4 text-lg font-semibold disabled:opacity-60 lg:col-span-2"
          >
            {pending ? "Sending…" : "Send message"}
          </button>
        </form>
      </Container>
    </section>
  );
}

function Field({ id, label, wide = false, children }: { id: string; label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "lg:col-span-2" : undefined}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children}
    </div>
  );
}

"use server";

import { contactSchema } from "@/lib/validation";
import { createServerSupabase } from "@/lib/supabase/server";
import type { ContactKind } from "@/lib/types";
import { isMissingColumn } from "@/lib/supabase-errors";

export type ContactFormState = {
  ok?: boolean;
  error?: string;
  /** What was typed, returned with an error so the form can keep it. */
  values?: { name: string; email: string; message: string; kind: ContactKind };
};

/**
 * Handles a contact form submission.
 *
 * Bots that fill in the honeypot field are told "success" (so they don't
 * retry) but nothing is stored. Real submissions are inserted into
 * `contact_messages` — the single source of truth, read from the admin
 * Messages inbox. No email is sent (email notifications are disabled).
 */
export async function sendContactAction(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const text = (key: string) => (formData.get(key) ?? "").toString();
  const values = {
    name: text("name"),
    email: text("email"),
    message: text("message"),
    kind: text("kind") === "role" ? ("role" as const) : ("project" as const),
  };
  const parsed = contactSchema.safeParse({
    ...values,
    honeypot: text("honeypot"),
  });

  if (!parsed.success) {
    const honeypotFilled = parsed.error.issues.some((issue) => issue.path[0] === "honeypot");
    if (honeypotFilled) return { ok: true };
    return { error: parsed.error.issues[0]?.message ?? "Invalid input.", values };
  }

  const { name, email, message, kind } = parsed.data;

  try {
    const supabase = await createServerSupabase();
    let { error } = await supabase.from("contact_messages").insert({ name, email, message, kind });
    // Before migration 0008 there is no `kind` column: keep the message anyway, with its type in the text.
    if (isMissingColumn(error)) {
      ({ error } = await supabase
        .from("contact_messages")
        .insert({ name, email, message: `[About a ${kind}]\n${message}` }));
    }
    if (error) {
      console.error("sendContactAction: failed to insert contact message", error);
      return { error: "Your message didn't send. Please try again, or email me.", values };
    }
  } catch (err) {
    console.error("sendContactAction: failed to reach the database", err);
    return { error: "Your message didn't send. Please try again, or email me.", values };
  }

  return { ok: true };
}

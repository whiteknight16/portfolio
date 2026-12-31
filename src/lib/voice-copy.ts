/**
 * What the homepage says out loud: the questions a visitor can ask and the
 * answers. Edit the words here. (The opening line is the profile headline from
 * the admin.) "We" is Knight Developer; "I" is Harsh.
 */

export type VoiceAnswer = {
  question: string;
  answer: string;
  /** Where the answer leads, once it has been said. */
  link?: { label: string; href: string };
};

/** Told further down the homepage while the 3D website comes apart, one layer at a time. */
export const LAYERS = [
  {
    title: "The interface",
    text: "Websites and apps designed for phones first, so visitors understand what you offer and what to do next.",
  },
  {
    title: "The backend",
    text: "Accounts, forms, uploads and admin panels. Files are checked by what they really are, and duplicates are caught before your team sees them.",
  },
  {
    title: "The data and the AI",
    text: "Records your team can filter and export, and AI assistants whose figures are checked before anyone sees them.",
  },
  {
    title: "One team for the whole product",
    text: "We design, build and connect every layer, then hand it over in a form your staff can run.",
  },
] as const;

export const VOICE_ANSWERS: VoiceAnswer[] = [
  {
    question: "What do you do?",
    answer:
      "We build websites, web applications and AI products for businesses. We handle the whole job: requirements, design, development, launch and handover.",
    link: { label: "About Harsh", href: "/about" },
  },
  {
    question: "What have you built?",
    answer:
      "For clients, a motorcycle trip company's website and application system, and a live assistant for IVF counsellors. Our own products include Squire, a habit tracker, and Interview Genie, a career tool.",
    link: { label: "View projects", href: "/#work" },
  },
  {
    question: "How do you work?",
    answer:
      "We start with the people who will use it and agree on what it has to do. Then we build it, put it live, and hand it over in a form your team can run without a developer.",
    link: { label: "See the layers", href: "/#layers" },
  },
  {
    question: "Can we work together?",
    answer: "Yes. Knight Developer takes on contract projects for businesses, and I'm open to engineering roles. Send us the details and we'll reply by email.",
    link: { label: "Get in touch", href: "/#contact" },
  },
];

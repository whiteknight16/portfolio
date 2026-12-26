/**
 * What the homepage says out loud: the questions a visitor can ask and
 * Harsh's answers. Edit the words here. (The opening line is the profile
 * headline from the admin.) After changing any of them, record them again:
 * `npm run voice`. Words without a recording are still shown, just not said.
 */

export type VoiceAnswer = {
  question: string;
  answer: string;
  /** Where the answer leads, once it has been said. */
  link?: { label: string; href: string };
};

export const VOICE_ANSWERS: VoiceAnswer[] = [
  {
    question: "Who are you?",
    answer:
      "I'm Harsh, an AI product engineer in Delhi. I take over jobs a person used to do, end to end, with AI that speaks and listens while it works.",
    link: { label: "More about me", href: "/about" },
  },
  {
    question: "What have you built?",
    answer:
      "For clients, a live assistant for IVF counsellors, a site for motorcycle trips, and a college's official website. At work, an AI tutor and an AI interviewer. On my own, Squire, a habit tracker you play like a game.",
    link: { label: "See the work", href: "/#work" },
  },
  {
    question: "Can we work together?",
    answer:
      "Yes, in two ways. Bring me a project and I'll build it from first call to launch. Or talk to me about a role on your team.",
    link: { label: "See both ways", href: "/#hire" },
  },
  {
    question: "What's hard about voice?",
    answer:
      "The failures that only appear in production. Sessions drop, audio lags, people reconnect halfway through a sentence. I stay for the part where it breaks.",
  },
];

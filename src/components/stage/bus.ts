/** Lets the hero and the contact form talk to the 3D without knowing whether it is there. */

export type StageVoice = {
  /** Someone says something this loud (0 to 1). */
  speak: (level: number) => void;
  /** Someone asks a question: the page stirs and the website swings. */
  ask: () => void;
  /** Show the photo in place of the website at the top of the page. */
  face: (shown: boolean) => void;
  /** Play or pause a project's recording. */
  play: (id: string, on: boolean) => void;
};

let current: StageVoice | null = null;
let shown = false;
const paused = new Set<string>();

/** Called by the stage when the 3D is ready (and with null when it goes). */
export function connect(voice: StageVoice | null) {
  current = voice;
  current?.face(shown);
  paused.forEach((id) => current?.play(id, false));
}

export const stage: StageVoice = {
  speak: (level) => current?.speak(level),
  ask: () => current?.ask(),
  face: (on) => {
    shown = on;
    current?.face(on);
  },
  play: (id, on) => {
    if (on) paused.delete(id);
    else paused.add(id);
    current?.play(id, on);
  },
};

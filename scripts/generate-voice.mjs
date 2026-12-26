/**
 * Records what the homepage says: the profile headline and the answers in
 * src/lib/voice-copy.ts, spoken by Sarvam AI. Run with `npm run voice` after
 * changing any of those words. Needs SARVAM_API_KEY in .env.local and ffmpeg.
 *
 * Writes public/voice/*.mp3 and src/lib/voice-clips.json (word times and
 * loudness). Lines that haven't changed are kept, so they cost nothing.
 * Another voice: VOICE=deven_en_conversation npm run voice
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fillYears, formatExperienceYears, stripEmphasis } from "../src/lib/format.ts";
import { alignWords, captionTimings, LEVEL_MS } from "../src/lib/voice.ts";
import { VOICE_ANSWERS } from "../src/lib/voice-copy.ts";

const API = "https://api.sarvam.ai";
const MODEL = "bulbul:v4-flash";
const SPEAKER = process.env.VOICE || "dev_en_conversational";
const RATE = 24000;
/** Spellings that make the voice say a word properly. The captions keep the original. */
const SAY = [
  [/\bHarsh\b/g, "हर्ष"],
  [/\bSquire\b/g, "स्क्वायर"],
  [/\bIVF\b/g, "आई वी एफ"],
];

const root = join(import.meta.dirname, "..");
const manifestPath = join(root, "src/lib/voice-clips.json");
const publicDir = join(root, "public");

const key = process.env.SARVAM_API_KEY;
if (!key) throw new Error("SARVAM_API_KEY is missing from .env.local");

async function call(path, init) {
  const res = await fetch(API + path, {
    ...init,
    headers: { ...init.headers, "api-subscription-key": key },
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`${path} answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** The opening line exactly as the homepage shows it. */
async function headline() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const res = await fetch(`${url}/rest/v1/profile?select=headline,career_start_date`, { headers: { apikey: anon } });
  if (!res.ok) throw new Error(`Could not read the headline from Supabase (${res.status})`);
  const [profile] = await res.json();
  return stripEmphasis(fillYears(profile?.headline?.trim() ?? "", formatExperienceYears(profile?.career_start_date ?? null)));
}

/** Loudness as one digit per LEVEL_MS, relative to the clip's own loud parts. */
function loudness(pcm) {
  const size = (RATE * LEVEL_MS) / 1000;
  const rms = [];
  for (let at = 0; at < pcm.length; at += size) {
    const part = pcm.subarray(at, at + size);
    rms.push(Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length));
  }
  const loud = [...rms].sort((a, b) => a - b)[Math.floor(rms.length * 0.95)] || 1;
  return rms.map((v) => Math.min(9, Math.round((v / loud) * 9))).join("");
}

const spoken = (text) => SAY.reduce((line, [word, as]) => line.replace(word, as), text);

async function record(text, src) {
  const speech = await call("/text-to-speech", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      text: spoken(text),
      language_code: "en-IN",
      speaker: SPEAKER,
      model: MODEL,
      speech_sample_rate: RATE,
      output_audio_codec: "wav",
    }),
  });
  const wav = Buffer.from(speech.audios[0], "base64");

  const form = new FormData();
  form.append("file", new Blob([wav], { type: "audio/wav" }), "line.wav");
  form.append("model", "saaras:v4");
  form.append("mode", "transcribe");
  form.append("language_code", "en-IN");
  form.append("timestamp_granularity", "word");
  const heard = await call("/speech-to-text", { method: "POST", body: form });

  const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-i", "pipe:0", ...args, "pipe:1"], { input: wav, maxBuffer: 1 << 28 });
  const raw = ffmpeg("-f", "s16le", "-ac", "1", "-ar", String(RATE));
  const pcm = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const duration = Math.round((pcm.length / RATE) * 1000);
  writeFileSync(join(publicDir, src), ffmpeg("-ac", "1", "-b:a", "64k", "-f", "mp3"));

  const words = (heard.words ?? []).filter((w) => w.start !== null).map((w) => ({ text: w.text, start: w.start * 1000 }));
  console.log(`  said:  ${text}\n  heard: ${heard.transcript}`);
  return { src, starts: alignWords(captionTimings(text).words, words, duration), duration, levels: loudness(pcm) };
}

const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const lines = [await headline(), ...VOICE_ANSWERS.map((a) => a.answer)].filter(Boolean);
mkdirSync(join(publicDir, "voice"), { recursive: true });

const clips = {};
for (const text of lines) {
  const id = createHash("sha256").update(JSON.stringify([spoken(text), SPEAKER, MODEL])).digest("hex").slice(0, 12);
  const src = `/voice/${id}.mp3`;
  const kept = old[text]?.src === src && existsSync(join(publicDir, src));
  console.log(`${kept ? "kept" : "recording"} ${src}`);
  clips[text] = kept ? old[text] : await record(text, src);
}
writeFileSync(manifestPath, `${JSON.stringify(clips, null, 1)}\n`);

// Remove recordings only the previous list used.
const used = new Set(Object.values(clips).map((c) => c.src));
for (const { src } of Object.values(old)) if (/^\/voice\/[0-9a-f]+\.mp3$/.test(src) && !used.has(src)) rmSync(join(publicDir, src), { force: true });

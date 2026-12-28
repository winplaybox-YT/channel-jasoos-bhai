/**
 * The engine stretches its beats to the measured voice clips at render time (withSpokenDurations, which needs a browser).
 * This is the same timing from ffprobe lengths, so the voice gate checks the cues and duration that get rendered.
 */
import { liarLineupVoiceLines, type LiarLineup } from "@winplaybox/style-neon-arcade";

export function timedProps(p: LiarLineup, spoken: Record<string, number>): LiarLineup {
  if (!Object.keys(spoken).length) return p;
  const stretch = (seconds: number, clip: number | undefined, breath: number) =>
    clip === undefined ? seconds : Math.max(seconds, Math.round((clip + breath) * 10) / 10);
  const askOutro = {
    ...p.askOutro,
    questionSeconds: stretch(p.askOutro.questionSeconds, spoken["ask_q.wav"], 0.5),
    ctaSeconds: stretch(p.askOutro.ctaSeconds, spoken["ask_cta.wav"], 0.7),
  };
  return { ...p, spoken, askOutro };
}

/** Voice cues on the stretched timeline. */
export const timedVoice = (p: LiarLineup, spoken: Record<string, number>) => liarLineupVoiceLines(timedProps(p, spoken));

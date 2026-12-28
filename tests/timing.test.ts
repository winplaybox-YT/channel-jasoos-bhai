import { liarLineupDuration, liarLineupVoiceLines, withSpokenDurations } from "@winplaybox/style-neon-arcade";
import { resolve } from "../src/channel";
import { timedProps, timedVoice } from "../src/timing";

const mockLengths: Record<string, number> = {};
jest.mock("@remotion/media-utils", () => ({ getAudioDurationInSeconds: async (src: string) => mockLengths[src.split("/").pop()!] }));
jest.mock("remotion", () => ({ ...jest.requireActual("remotion"), staticFile: (s: string) => s }));

// Needs the private packages: the gate's timing must equal what the engine renders.
describe.each([1, 31, 62])("voiced timing of post %i", (n) => {
  it.each([0.5, 3.2, 7.77])("matches the engine with %f s clips", async (seconds) => {
    const props = resolve(n);
    const lines = liarLineupVoiceLines(props);
    lines.forEach((l, i) => { mockLengths[l.file] = seconds + i * 0.013; });
    const rendered = await withSpokenDurations({ ...props, voice: lines.map((l) => ({ src: `audio/x/${l.file}`, at: l.at })) });
    expect(timedVoice(props, mockLengths).map((l) => l.at)).toEqual(rendered.voice.map((v) => v.at));
    expect(liarLineupDuration(timedProps(props, mockLengths))).toBe(liarLineupDuration(rendered));
  });
});

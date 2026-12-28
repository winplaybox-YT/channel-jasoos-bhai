import { qaAudio, qaVoice, spaceCues, MIN_MEAN_DB, type Clip, type VoiceLine } from "../src/voice";

// No private packages here, so this file also runs on pull requests.
const lines: VoiceLine[] = [
  { file: "hook.wav", at: 2.9, text: "ढूँढो" },
  { file: "hurry.wav", at: 9.4, text: "बस तीन सेकंड!" }
];
const clip = (file: string, at: number, dur = 2, meanDb = -20): Clip => ({ file, at, dur, meanDb });

describe("voice gate", () => {
  it("passes when every line has an audible clip inside the video", () => {
    expect(qaVoice(lines, [clip("hook.wav", 2.9), clip("hurry.wav", 9.4)], 20)).toEqual([]);
  });
  it("fails closed on a missing, too short or silent clip", () => {
    expect(qaVoice(lines, [clip("hook.wav", 2.9, 0.1)], 20)).toEqual(["voice hook.wav: 0.10s long (min 0.3s)", "voice hurry.wav: no clip"]);
    expect(qaVoice(lines, [clip("hook.wav", 2.9), clip("hurry.wav", 9.4, 2, -91)], 20)[0]).toContain("silent");
  });
  it("passes a quiet live line", () => {
    expect(qaVoice(lines, [clip("hook.wav", 2.9), clip("hurry.wav", 9.4, 2, -47)], 20)).toEqual([]);
  });
  it("fails when a clip, after spacing, runs past the end of the video", () => {
    expect(qaVoice(lines, [clip("hook.wav", 2.9), clip("hurry.wav", 9.4, 12)], 20)).toEqual(["voice hurry.wav: ends at 21.40s, after the video (20.00s)"]);
  });
  it("never lets two clips overlap (live spaceCues)", () => {
    expect(spaceCues([clip("a", 0.2, 3), clip("b", 2.9, 1), clip("c", 9, 1)]).map((c) => c.at)).toEqual([0.2, 3.35, 9]);
  });
  it("needs a non-silent AAC track in the rendered video", () => {
    expect(qaAudio(["aac"], -22)).toEqual([]);
    expect(qaAudio([], -22)[0]).toContain("want aac");
    expect(qaAudio(["aac"], MIN_MEAN_DB - 30)[0]).toContain("silent");
    expect(qaAudio(["aac"], null)[0]).toContain("silent");
  });
});

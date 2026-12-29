import golden from "./golden/posts.json";
import { dateOfPost, dueSlots, postNumber, slotOfPost, slotTimeISO, SLOTS } from "../src/schedule";
import { lookFor } from "../src/looks";
import { qaMeta, qaVideo } from "../src/qa";

// No private packages here, so this file also runs on pull requests.
describe("schedule parity with the live channel (posts 1-60)", () => {
  it.each(golden.posts.map((p) => [p.n, p] as const))("post %i", (n, p) => {
    expect(dateOfPost(n)).toBe(p.date);
    expect(slotOfPost(n)).toBe(p.slot);
    expect(postNumber(p.date, p.slot)).toBe(n);
    expect(slotTimeISO(p.date, SLOTS[p.slot]!)).toBe(p.publishAt);
    expect(lookFor(n, p.date)).toBe((p.props as { style?: string }).style);
    expect(p.meta.title).toContain(`Case #${n} `);
    expect(qaMeta(p.meta)).toEqual([]);
  });
});

test("dry due window is 30-90 min ahead, like the live scripts/due.ts", () => {
  const firstPost = golden.posts.find((post) => post.date === "2026-11-30" && post.slot === 0)!.n;
  expect(dueSlots(Date.parse("2026-11-30T01:00:00Z"))).toEqual([{ n: firstPost, date: "2026-11-30", slot: 0, publishAt: "2026-11-30T01:45:00.000Z" }]);
  expect(dueSlots(Date.parse("2026-11-30T02:00:00Z"))).toEqual([]);
  expect(dueSlots(Date.parse("2026-11-11T01:00:00Z"))).toEqual([]);
});

test("live due window starts 150 min ahead and ends 210 min ahead", () => {
  const secondPost = golden.posts.find((post) => post.date === "2026-11-30" && post.slot === 1)!.n;
  expect(dueSlots(Date.parse("2026-11-30T05:00:00Z"), 1, 150)).toEqual([
    { n: secondPost, date: "2026-11-30", slot: 1, publishAt: "2026-11-30T07:45:00.000Z" },
  ]);
  expect(dueSlots(Date.parse("2026-11-30T03:00:00Z"), 1, 150)).toEqual([]);
});

test("video QA catches wrong size, codec and length", () => {
  const probe = (w: number, codec: string, d: string) => ({ streams: [{ codec_type: "video", codec_name: codec, width: w, height: 1920 }], format: { duration: d } });
  expect(qaVideo(probe(1080, "h264", "20.0"), { width: 1080, height: 1920, seconds: 20 })).toEqual([]);
  expect(qaVideo(probe(720, "hevc", "25"), { width: 1080, height: 1920, seconds: 20 })).toEqual(["video codec hevc (want h264)", "size 720x1920 (want 1080x1920)", "duration 25s (want 20.00s)"]);
});

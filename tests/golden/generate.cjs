const { execFileSync } = require("node:child_process");
const { writeFileSync } = require("node:fs");
const { createRequire } = require("node:module");
const path = require("node:path");
const sha = require("../../versions.json")["remotion-live"];
const repo = path.resolve(process.argv[2] ?? path.join(__dirname, "../../.private/remotion"));
const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
process.env.START_LIAR_LINEUP ||= "2026-11-13";
if (git("rev-parse", "HEAD") !== sha || git("status", "--porcelain", "--untracked-files=no")) {
  throw new Error(`Expected unmodified tracked Remotion files at ${sha}`);
}
const legacy = createRequire(path.join(repo, "package.json"));
legacy("ts-node").register({ project: path.join(repo, "tsconfig.json"), transpileOnly: true });
const { CHANNELS, dateOfPost, slotTimeISO } = legacy("./channels/channels.ts");
const channel = CHANNELS["liar-lineup"];
const posts = Array.from({ length: 60 }, (_, i) => {
  const n = i + 1;
  const date = dateOfPost("liar-lineup", n);
  const slot = (n - 1) % channel.slots.length;
  return {
    n,
    date,
    slot,
    publishAt: slotTimeISO(date, channel.slots[slot]),
    meta: channel.meta(n),
    answer: channel.answer(n),
    props: channel.resolve(n),
    voice: channel.voice(n),
  };
});
writeFileSync(path.join(__dirname, "posts.json"), JSON.stringify({
  source: `Winplaybox/Remotion@${sha.slice(0, 7)} channels/channels.ts`,
  channel: "liar-lineup",
  posts,
}, null, 1) + "\n");

/**
 * Jasoos Bhai channel config, ported from the "liar-lineup" entry of Winplaybox/Remotion channels/channels.ts.
 * Published posts depend on these exact strings: tests/parity.test.ts checks posts 1-60 against the live repo.
 */
import { ASK_META, liarLineupAnswerComment, liarLineupForDay, liarLineupVoiceLines, type LiarLineup } from "@winplaybox/style-neon-arcade";
import { lookFor } from "./looks";
import { dateOfPost, SLOTS, START_DATE } from "./schedule";

export const CHANNEL = {
  id: "liar-lineup",
  name: "Jasoos Bhai",
  composition: "LiarLineup",
  startDate: START_DATE,
  slots: SLOTS,
  youtubeHandle: "@JasoosBhaiCases",
  youtubeTokenSecret: "YT_TOKEN_LIAR_LINEUP",
  metaSecretPrefix: "META_LIAR_LINEUP",
  pinterestSecretPrefix: "PINTEREST_LIAR_LINEUP",
  answerInNextFrom: 1,
} as const;

export interface PostMeta { title: string; description: string; tags: string[]; caption: string; language: string; categoryId: string }

/** Render props for post n, with its channel look. */
export function resolve(n: number): LiarLineup {
  const p = liarLineupForDay(n);
  const style = lookFor(n, dateOfPost(n));
  return style ? { ...p, style } : p;
}

export const voice = (n: number) => liarLineupVoiceLines(liarLineupForDay(n));

export const answer = (n: number): string => liarLineupAnswerComment(liarLineupForDay(n));

export function meta(n: number): PostMeta {
  const p = liarLineupForDay(n);
  return {
    title: `${p.title} 🤥 Jhooth kaun bol raha hai? | Case #${n} #shorts`,
    description: `Case #${n}: ${p.place.r} se ${p.item.r.toLowerCase()} gaayab! 3 suraag, 3 bayaan — ek jhooth hai. Pakdo! 🕵️\n${ASK_META.description}\n\nRoz naya case — Subscribe ${CHANNEL.youtubeHandle}\n#jasoos #mystery #riddle #paheli #detective #shorts`,
    tags: ["jasoos", "mystery", "riddle", "paheli", "detective", "jhooth kaun", "hindi puzzle", "brain teaser", "shorts"],
    caption: `Case #${n} 🕵️ ${p.title} Ek jhooth bol raha hai — kaun? 🤥\n${ASK_META.caption}\nYouTube pe roz naya case 👉 ${CHANNEL.youtubeHandle}\n#jasoos #mystery #paheli #reels`,
    language: "hi",
    categoryId: "24",
  };
}

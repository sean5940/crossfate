/**
 * 띠 궁합의 언어별 글이다. 모든 언어의 글이 딸려 오므로 서버에서만 부른다.
 * 브라우저에는 페이지가 고른 한 언어의 글만 넘기고 144편은 `lib/zodiac-match/load.ts` 가 따로 받는다.
 */
import type { ZodiacVerdict } from "@crossfate/engines/zodiac-match";

import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";

import type { RingKey, ZodiacHub, ZodiacHubText, ZodiacUi, ZodiacWord, ZodiacWordKey } from "./types";
import uiEn from "./ui/en.json";
import uiJa from "./ui/ja.json";
import uiKo from "./ui/ko.json";
import uiTh from "./ui/th.json";
import uiZhHant from "./ui/zh-hant.json";

const UI: Readonly<Record<ZodiacMatchLocale, ZodiacUi>> = { ko: uiKo, en: uiEn, ja: uiJa, "zh-hant": uiZhHant, th: uiTh };

/** 글 파일이 부르는 이름을 계산이 부르는 이름으로 옮긴다. 글 파일은 신년 띠 화면의 열쇠(`DdiTie`)를 따른다. */
export const TIE_OF = {
  pair: "yukhap",
  trio: "samhap",
  season: "banghap",
  opposite: "chung",
  wonjin: "wonjin",
  apart: "hae",
  mend: "hyeong",
  slip: "pa",
  same: "same",
  none: "none",
} as const satisfies Record<string, ZodiacWordKey>;

export const VERDICT_OF = {
  ...TIE_OF,
  pair_mixed: "yukhap_mixed",
  season_apart: "banghap_hae",
  same_self: "same_hyeong",
} as const satisfies Record<string, ZodiacVerdict>;

type FileTie = keyof typeof TIE_OF;
type FileVerdict = keyof typeof VERDICT_OF;

interface HubFile {
  lines: ZodiacHub["lines"];
  hub: Omit<ZodiacHubText, "verdicts" | "ring" | "words"> & {
    verdicts: Readonly<Record<FileVerdict, string>>;
    ring: readonly { key: FileTie; label: string; body: string }[];
    words: readonly (Omit<ZodiacWord, "key"> & { key: FileTie })[];
  };
}

const HUB: Readonly<Record<ZodiacMatchLocale, () => Promise<{ default: unknown }>>> = {
  ko: () => import("./hub/ko.json"),
  en: () => import("./hub/en.json"),
  ja: () => import("./hub/ja.json"),
  "zh-hant": () => import("./hub/zh-hant.json"),
  th: () => import("./hub/th.json"),
};

/** 글을 마지막으로 고친 날이다. 화면과 구조화 데이터가 함께 읽는다. */
export const ZODIAC_MATCH_UPDATED: Readonly<Record<ZodiacMatchLocale, string>> = {
  ko: "2026-12-25",
  en: "2026-12-25",
  ja: "2026-12-25",
  "zh-hant": "2026-12-28",
  th: "2026-12-28",
};

export function zodiacMatchUi(locale: ZodiacMatchLocale): ZodiacUi {
  return UI[locale];
}

/** JSON 의 `key` 는 글자로만 읽혀 좁은 타입으로 옮긴다. 값이 맞는지는 시험이 본다. */
export async function loadZodiacHub(locale: ZodiacMatchLocale): Promise<ZodiacHub> {
  const { lines, hub } = (await HUB[locale]()).default as HubFile;
  const verdicts = Object.fromEntries(Object.entries(hub.verdicts).map(([key, text]) => [VERDICT_OF[key as FileVerdict], text]));
  return {
    lines,
    hub: {
      ...hub,
      verdicts: verdicts as ZodiacHubText["verdicts"],
      ring: hub.ring.map((item) => ({ ...item, key: TIE_OF[item.key] as RingKey })),
      words: hub.words.map((item) => ({ ...item, key: TIE_OF[item.key] })),
    },
  };
}

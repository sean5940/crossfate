/**
 * 제야의 종 화면의 언어별 글이다. 다섯 언어 글이 다 딸려 오므로 서버에서만 부르고 브라우저에는 한 언어의 것만 넘긴다.
 * `lines` 는 번째마다 정해진 글이고 `reading` 은 출처가 있는 읽을거리다. 둘은 확인을 마친 글이라 화면에서 고쳐 쓰지 않는다.
 */
import type { BellLocale } from "@/i18n/bell-locales";

import copyEn from "./copy/en.json";
import copyJa from "./copy/ja.json";
import copyKo from "./copy/ko.json";
import copyTh from "./copy/th.json";
import copyZhHant from "./copy/zh-hant.json";
import linesEn from "./lines/en.json";
import linesJa from "./lines/ja.json";
import linesKo from "./lines/ko.json";
import linesTh from "./lines/th.json";
import linesZhHant from "./lines/zh-hant.json";
import readingEn from "./reading/en.json";
import readingJa from "./reading/ja.json";
import readingKo from "./reading/ko.json";
import readingTh from "./reading/th.json";
import readingZhHant from "./reading/zh-hant.json";
import paperEn from "./paper/en.json";
import paperJa from "./paper/ja.json";
import paperKo from "./paper/ko.json";
import paperTh from "./paper/th.json";
import paperZhHant from "./paper/zh-hant.json";
import wishEn from "./wish/en.json";
import wishJa from "./wish/ja.json";
import wishKo from "./wish/ko.json";
import wishTh from "./wish/th.json";
import wishZhHant from "./wish/zh-hant.json";

export type BellCopy = typeof copyKo;
/** 소원줄의 글이다. `wishes` 의 차례가 저장하는 소원 번호라서 순서를 바꾸지 않는다. */
export type BellWishCopy = Omit<typeof wishKo, "rows"> & {
  /** 그림에 적을 때 줄을 나누는 자리다. 이어 붙이면 `wishes` 의 글이다. 없으면 낱말 사이에서 알아서 나눈다. */
  rows?: string[][];
};
/** 「내 줄」 의 글이다. 열두 소원과 직접 쓰는 자리와 보내는 글은 모두의 소원줄과 같다. */
export type BellPaperCopy = typeof paperKo & Pick<BellWishCopy, "wishes" | "rows" | "share" | "write">;
/** 직접 쓰는 자리의 글이다. 두 줄이 함께 쓴다. */
export type BellWriteCopy = BellWishCopy["write"];
export type BellPlayCopy = BellCopy["play"];
export type BellShareCopy = BellCopy["share"];

export interface BellLine {
  n: number;
  /** 1~12. 지난 한 해를 1월부터 차례로 보낸다. */
  month: number;
  send: string;
  /** 새해에 맞는 것. 108번 치는 언어는 달마다 마지막 번째에만 있다. */
  receive?: string;
}

export interface BellReadingItem {
  id: string;
  title: string;
  /** 종 바로 아래에 먼저 보이는 한 줄이다. 누르면 이 글로 내려간다. */
  short?: string;
  body: string;
  sources: readonly { title: string; url: string }[];
}

interface RawReading {
  id?: string;
  title: string;
  short?: string;
  body: string;
  sources: readonly (string | { title: string; url: string })[];
}

interface BellTexts {
  copy: BellCopy;
  lines: readonly BellLine[];
  reading: readonly RawReading[];
  wish: BellWishCopy;
  paper: typeof paperKo;
}

const TEXTS: Readonly<Record<BellLocale, BellTexts>> = {
  ko: { copy: copyKo, lines: linesKo, reading: readingKo, wish: wishKo, paper: paperKo },
  en: { copy: copyEn, lines: linesEn, reading: readingEn, wish: wishEn, paper: paperEn },
  ja: { copy: copyJa, lines: linesJa, reading: readingJa, wish: wishJa, paper: paperJa },
  "zh-hant": { copy: copyZhHant, lines: linesZhHant, reading: readingZhHant, wish: wishZhHant, paper: paperZhHant },
  th: { copy: copyTh, lines: linesTh, reading: readingTh, wish: wishTh, paper: paperTh },
};

export function bellWishCopy(locale: BellLocale): BellWishCopy {
  return TEXTS[locale].wish;
}

export function bellPaperCopy(locale: BellLocale): BellPaperCopy {
  const { wish, paper } = TEXTS[locale];
  const { wishes, rows, share, write } = wish;
  return { ...paper, wishes, rows, share, write };
}

export function bellCopy(locale: BellLocale): BellCopy {
  return TEXTS[locale].copy;
}

export function bellLines(locale: BellLocale): readonly BellLine[] {
  return TEXTS[locale].lines;
}

/** 때가 정해진 읽을거리다. 행사가 끝나면 화면에서 뺀다. */
export const CEREMONY_READING_ID = "when_where";

/** 출처에 이름이 없으면 사이트 주소를 이름으로 쓴다. */
export function bellReading(locale: BellLocale): readonly BellReadingItem[] {
  return TEXTS[locale].reading.map(({ id, title, short, body, sources }, i) => ({
    id: id ?? `reading_${i + 1}`,
    title,
    ...(short === undefined ? {} : { short }),
    body,
    sources: sources.map((source) => (typeof source === "string" ? { title: new URL(source).hostname.replace(/^www\./, ""), url: source } : source)),
  }));
}

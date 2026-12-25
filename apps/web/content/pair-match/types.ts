/** `/match` 글의 모양이다. 한국어 파일이 곧 타입이다. */
import type { MatchTier } from "@crossfate/match";

import type { Branch, Stem } from "@/content/date-tools/codes";
import type { PairAxisId } from "@/lib/pair-match/read";

import type ko from "./copy/ko.json";

export type PairCopy = typeof ko;

export interface PairAxisLine {
  headline: string;
  body: string;
  advice: string;
}

/** 브라우저에 넘기는 한 언어의 글이다. */
export type PairToolCopy = PairCopy["tool"] & {
  stems: Readonly<Record<Stem, string>>;
  branches: Readonly<Record<Branch, string>>;
  /** 띠 번호 차례의 이름이다. */
  signNames: readonly string[];
  axisTitles: Readonly<Record<PairAxisId, string>>;
  axisLines: Readonly<Record<PairAxisId, Readonly<Record<MatchTier, PairAxisLine>>>>;
};

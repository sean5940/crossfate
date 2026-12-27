/** `/match` 글의 모양이다. 한국어 파일이 곧 타입이다. 태어난 곳을 묻는 언어는 `born` 을 더 갖는다. */
import type { MatchTier } from "@crossfate/match";

import type { DateToolScreenCopy } from "@/content/date-tools";
import type { Branch, Stem } from "@/content/date-tools/codes";
import type { PairAxisId } from "@/lib/pair-match/read";

import type ko from "./copy/ko.json";

/** 사람마다 따로 적는 글이다. */
interface PairSeatCopy {
  me: string;
  other: string;
}

/** 태어난 곳을 묻는 글이다. */
interface PairBornCopy {
  bornIn: string;
  change: string;
  /** 고르던 것을 접고 처음 나라로 두 사람을 함께 보는 단추다. */
  reset: string;
  country: PairSeatCopy;
  city: PairSeatCopy;
  cityError: string;
}

export type PairCopy = typeof ko & { born?: PairBornCopy };

export interface PairAxisLine {
  headline: string;
  body: string;
  advice: string;
}

/** 브라우저에 넘기는 한 언어의 글이다. */
export type PairToolCopy = PairCopy["tool"] & {
  /** 도시 칸의 나머지 글은 날짜 도구와 함께 쓴다. 태어난 곳을 묻지 않는 언어는 null 이다. */
  born: (PairBornCopy & { cityExample: string; cityEmpty: string; cityLoading: string }) | null;
  stems: Readonly<Record<Stem, string>>;
  branches: Readonly<Record<Branch, string>>;
  /** 활자 아래에 적는 소리다. */
  sounds: DateToolScreenCopy["sounds"];
  /** 소리를 로마자나 태국 글자로 적는 언어다. 활자 아래를 두 줄로 나눈다. */
  romanized: boolean;
  /** 띠 번호 차례의 이름이다. */
  signNames: readonly string[];
  axisTitles: Readonly<Record<PairAxisId, string>>;
  axisLines: Readonly<Record<PairAxisId, Readonly<Record<MatchTier, PairAxisLine>>>>;
};

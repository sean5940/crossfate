/**
 * 시기 문장의 언어별 자료다. `timing.ts` 가 결과 화면의 브라우저 묶음에도 실리므로
 * 덩치 큰 세부형 문장(`sentence-packs.ts`)과 파일을 나눴다.
 */

import type { TimingBand, TimingSubAxisId } from "@crossfate/axes";

import ja from "./data/ja/timing.json";
import th from "./data/th/timing.json";
import vi from "./data/vi/timing.json";
import zhHant from "./data/zh-hant/timing.json";
import type { RichLocale } from "./locales";

export interface TimingPack {
  bands: Readonly<Record<TimingBand, string>>;
  /** 시기 문장에 쓰면 안 되는 「지금 국면」 낱말. */
  currentPhaseWords: readonly string[];
  e2Mid: readonly string[];
  /** E2 의 중립 문장은 `e2Mid` 의 끝 문장을 쓴다. */
  neutral: Readonly<Record<Exclude<TimingSubAxisId, "E2">, string>>;
}

export const RICH_TIMING: Readonly<Record<RichLocale, TimingPack>> = { ja, "zh-hant": zhHant, th, vi };

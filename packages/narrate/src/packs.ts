/**
 * 언어별 풀이 문구 묶음.
 *
 * 풀이 문장은 언어마다 locales/<언어>/*.json 에 둔다. 코드에는 어떤 문장을
 * 고를지 정하는 규칙과 문장 틀을 채우는 일만 남긴다. 한국어 묶음이 곧
 * 타입이라 다른 언어 파일에 빠진 키가 있으면 타입 검사에서 걸린다.
 *
 * JSON 에 두는 까닭이 하나 더 있다. 저장소의 한자 차단 hook 은 코드 파일에
 * 새 한자가 들어오는 것을 막고 JSON 같은 로케일 원문은 통과시킨다. 일본어와
 * 중국어 문장도 같은 자리에 둘 수 있다.
 */

import koAxes from "./locales/ko/axes.json";
import koBasis from "./locales/ko/basis.json";
import koDomains from "./locales/ko/domains.json";
import koFortune from "./locales/ko/fortune.json";
import koLuckReport from "./locales/ko/luckReport.json";
import koMatch from "./locales/ko/match.json";
import koMatchReport from "./locales/ko/matchReport.json";
import koNames from "./locales/ko/names.json";
import koProducts from "./locales/ko/products.json";
import koProfile from "./locales/ko/profile.json";
import koTypes from "./locales/ko/types.json";
import type { Locale } from "./locale";

const KO = {
  axes: koAxes,
  basis: koBasis,
  domains: koDomains,
  fortune: koFortune,
  luckReport: koLuckReport,
  match: koMatch,
  matchReport: koMatchReport,
  names: koNames,
  products: koProducts,
  profile: koProfile,
  types: koTypes,
};

export type NarratePack = typeof KO;

const PACKS: Partial<Record<Locale, NarratePack>> = { ko: KO };

/** 번역이 아직 없는 언어는 한국어로 물러선다. */
export function pack(locale: Locale): NarratePack {
  return PACKS[locale] ?? KO;
}

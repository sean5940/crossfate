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
import enAxes from "./locales/en/axes.json";
import enBasis from "./locales/en/basis.json";
import enDomains from "./locales/en/domains.json";
import enFortune from "./locales/en/fortune.json";
import enLuckReport from "./locales/en/luckReport.json";
import enMatch from "./locales/en/match.json";
import enMatchReport from "./locales/en/matchReport.json";
import enNames from "./locales/en/names.json";
import enProducts from "./locales/en/products.json";
import enProfile from "./locales/en/profile.json";
import enTypes from "./locales/en/types.json";
import zhHantAxes from "./locales/zh-hant/axes.json";
import zhHantBasis from "./locales/zh-hant/basis.json";
import zhHantDomains from "./locales/zh-hant/domains.json";
import zhHantFortune from "./locales/zh-hant/fortune.json";
import zhHantLuckReport from "./locales/zh-hant/luckReport.json";
import zhHantMatch from "./locales/zh-hant/match.json";
import zhHantMatchReport from "./locales/zh-hant/matchReport.json";
import zhHantNames from "./locales/zh-hant/names.json";
import zhHantProducts from "./locales/zh-hant/products.json";
import zhHantProfile from "./locales/zh-hant/profile.json";
import zhHantTypes from "./locales/zh-hant/types.json";
import zhHansAxes from "./locales/zh-hans/axes.json";
import zhHansBasis from "./locales/zh-hans/basis.json";
import zhHansDomains from "./locales/zh-hans/domains.json";
import zhHansFortune from "./locales/zh-hans/fortune.json";
import zhHansLuckReport from "./locales/zh-hans/luckReport.json";
import zhHansMatch from "./locales/zh-hans/match.json";
import zhHansMatchReport from "./locales/zh-hans/matchReport.json";
import zhHansNames from "./locales/zh-hans/names.json";
import zhHansProducts from "./locales/zh-hans/products.json";
import zhHansProfile from "./locales/zh-hans/profile.json";
import zhHansTypes from "./locales/zh-hans/types.json";
import jaAxes from "./locales/ja/axes.json";
import jaBasis from "./locales/ja/basis.json";
import jaDomains from "./locales/ja/domains.json";
import jaFortune from "./locales/ja/fortune.json";
import jaLuckReport from "./locales/ja/luckReport.json";
import jaMatch from "./locales/ja/match.json";
import jaMatchReport from "./locales/ja/matchReport.json";
import jaNames from "./locales/ja/names.json";
import jaProducts from "./locales/ja/products.json";
import jaProfile from "./locales/ja/profile.json";
import jaTypes from "./locales/ja/types.json";
import thAxes from "./locales/th/axes.json";
import thBasis from "./locales/th/basis.json";
import thDomains from "./locales/th/domains.json";
import thFortune from "./locales/th/fortune.json";
import thLuckReport from "./locales/th/luckReport.json";
import thMatch from "./locales/th/match.json";
import thMatchReport from "./locales/th/matchReport.json";
import thNames from "./locales/th/names.json";
import thProducts from "./locales/th/products.json";
import thProfile from "./locales/th/profile.json";
import thTypes from "./locales/th/types.json";
import idAxes from "./locales/id/axes.json";
import idBasis from "./locales/id/basis.json";
import idDomains from "./locales/id/domains.json";
import idFortune from "./locales/id/fortune.json";
import idLuckReport from "./locales/id/luckReport.json";
import idMatch from "./locales/id/match.json";
import idMatchReport from "./locales/id/matchReport.json";
import idNames from "./locales/id/names.json";
import idProducts from "./locales/id/products.json";
import idProfile from "./locales/id/profile.json";
import idTypes from "./locales/id/types.json";
import viAxes from "./locales/vi/axes.json";
import viBasis from "./locales/vi/basis.json";
import viDomains from "./locales/vi/domains.json";
import viFortune from "./locales/vi/fortune.json";
import viLuckReport from "./locales/vi/luckReport.json";
import viMatch from "./locales/vi/match.json";
import viMatchReport from "./locales/vi/matchReport.json";
import viNames from "./locales/vi/names.json";
import viProducts from "./locales/vi/products.json";
import viProfile from "./locales/vi/profile.json";
import viTypes from "./locales/vi/types.json";
import arAxes from "./locales/ar/axes.json";
import arBasis from "./locales/ar/basis.json";
import arDomains from "./locales/ar/domains.json";
import arFortune from "./locales/ar/fortune.json";
import arLuckReport from "./locales/ar/luckReport.json";
import arMatch from "./locales/ar/match.json";
import arMatchReport from "./locales/ar/matchReport.json";
import arNames from "./locales/ar/names.json";
import arProducts from "./locales/ar/products.json";
import arProfile from "./locales/ar/profile.json";
import arTypes from "./locales/ar/types.json";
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

// 다른 언어는 한국어 묶음의 모양을 따라야 한다. 빠진 키가 있으면 여기서 타입 오류가 난다.
const EN: NarratePack = {
  axes: enAxes,
  basis: enBasis,
  domains: enDomains,
  fortune: enFortune,
  luckReport: enLuckReport,
  match: enMatch,
  matchReport: enMatchReport,
  names: enNames,
  products: enProducts,
  profile: enProfile,
  types: enTypes,
};

const ZH_HANT: NarratePack = {
  axes: zhHantAxes,
  basis: zhHantBasis,
  domains: zhHantDomains,
  fortune: zhHantFortune,
  luckReport: zhHantLuckReport,
  match: zhHantMatch,
  matchReport: zhHantMatchReport,
  names: zhHantNames,
  products: zhHantProducts,
  profile: zhHantProfile,
  types: zhHantTypes,
};

const ZH_HANS: NarratePack = {
  axes: zhHansAxes,
  basis: zhHansBasis,
  domains: zhHansDomains,
  fortune: zhHansFortune,
  luckReport: zhHansLuckReport,
  match: zhHansMatch,
  matchReport: zhHansMatchReport,
  names: zhHansNames,
  products: zhHansProducts,
  profile: zhHansProfile,
  types: zhHansTypes,
};

const JA: NarratePack = {
  axes: jaAxes,
  basis: jaBasis,
  domains: jaDomains,
  fortune: jaFortune,
  luckReport: jaLuckReport,
  match: jaMatch,
  matchReport: jaMatchReport,
  names: jaNames,
  products: jaProducts,
  profile: jaProfile,
  types: jaTypes,
};

const TH: NarratePack = {
  axes: thAxes,
  basis: thBasis,
  domains: thDomains,
  fortune: thFortune,
  luckReport: thLuckReport,
  match: thMatch,
  matchReport: thMatchReport,
  names: thNames,
  products: thProducts,
  profile: thProfile,
  types: thTypes,
};

const ID: NarratePack = {
  axes: idAxes,
  basis: idBasis,
  domains: idDomains,
  fortune: idFortune,
  luckReport: idLuckReport,
  match: idMatch,
  matchReport: idMatchReport,
  names: idNames,
  products: idProducts,
  profile: idProfile,
  types: idTypes,
};

const VI: NarratePack = {
  axes: viAxes,
  basis: viBasis,
  domains: viDomains,
  fortune: viFortune,
  luckReport: viLuckReport,
  match: viMatch,
  matchReport: viMatchReport,
  names: viNames,
  products: viProducts,
  profile: viProfile,
  types: viTypes,
};

const AR: NarratePack = {
  axes: arAxes,
  basis: arBasis,
  domains: arDomains,
  fortune: arFortune,
  luckReport: arLuckReport,
  match: arMatch,
  matchReport: arMatchReport,
  names: arNames,
  products: arProducts,
  profile: arProfile,
  types: arTypes,
};

const PACKS: Partial<Record<Locale, NarratePack>> = {
  ko: KO,
  en: EN,
  ja: JA,
  "zh-hant": ZH_HANT,
  "zh-hans": ZH_HANS,
  th: TH,
  vi: VI,
  id: ID,
  ar: AR,
};

/** 번역이 아직 없는 언어는 한국어로 물러선다. */
export function pack(locale: Locale): NarratePack {
  return PACKS[locale] ?? KO;
}

/** 그 언어의 번역이 등록돼 있는가. 한국어로 물러서지 않는 언어다. */
export function hasPack(locale: Locale): boolean {
  return locale in PACKS;
}

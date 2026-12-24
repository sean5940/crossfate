/**
 * 자기 칸 글의 언어별 자료다. 한국어는 이 폴더의 코드에, 다른 다섯 언어는 `locales/<언어>.json` 에 있다.
 * 여섯 언어가 모두 실리므로 서버에서만 읽는다. 브라우저 컴포넌트는 엮은 글만 받는다.
 */

import type { Locale } from "../locale";
import { CELL_BRIDGES } from "./bridges";
import { DATE_PROFILES } from "./date-profiles";
import { DDI_PROFILES } from "./ddi-profiles";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import th from "./locales/th.json";
import vi from "./locales/vi.json";
import zhHant from "./locales/zh-hant.json";
import type { BirthCellPack } from "./types";

export const CELL_BASIS_TEXT = "이 유형은 태어난 날과 띠만으로 정한 것입니다.";
export const CELL_IPCHUN_TEXT = "1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.";

const [WINTER, SPRING, SUMMER, AUTUMN] = ["겨울에 온", "봄에 온", "여름에 온", "가을에 온"] as const;

const ko: BirthCellPack = {
  name: "{date} {ddi}",
  join: " ",
  basis: CELL_BASIS_TEXT,
  yearTurn: CELL_IPCHUN_TEXT,
  seasons: [WINTER, WINTER, SPRING, SPRING, SPRING, SUMMER, SUMMER, SUMMER, AUTUMN, AUTUMN, AUTUMN, WINTER],
  shortBasis: "별명은 태어난 계절과 띠로만 지었어요.",
  dates: DATE_PROFILES,
  ddis: DDI_PROFILES,
  bridges: CELL_BRIDGES,
};

/** 자기 칸 글이 있는 언어다. 화면을 여는 여섯 언어와 같다. */
export type BirthCellLocale = Extract<Locale, "ko" | "en" | "ja" | "zh-hant" | "th" | "vi">;

export const BIRTH_CELL_PACKS: Readonly<Record<BirthCellLocale, BirthCellPack>> = { ko, en, ja, "zh-hant": zhHant, th, vi };

/** 글이 없는 언어면 null 이다. */
export function birthCellPackOf(locale: Locale): BirthCellPack | null {
  return Object.hasOwn(BIRTH_CELL_PACKS, locale) ? BIRTH_CELL_PACKS[locale as BirthCellLocale] : null;
}

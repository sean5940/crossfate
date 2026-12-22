/**
 * 토정비결 괘 글과 띠별 신년 글(ADR-0072 2절 7).
 *
 * 괘 글은 상괘별 파일 여덟에 있고 여기서 하나로 모은다.
 *
 * 지금은 글이 모두 비어 있고 조회 함수는 늘 오류 결과를 돌려준다.
 */

import type { SamjaeStage } from "@crossfate/engines";

import { TOJEONG_READINGS_1 } from "./tojeong-1";
import { TOJEONG_READINGS_2 } from "./tojeong-2";
import { TOJEONG_READINGS_3 } from "./tojeong-3";
import { TOJEONG_READINGS_4 } from "./tojeong-4";
import { TOJEONG_READINGS_5 } from "./tojeong-5";
import { TOJEONG_READINGS_6 } from "./tojeong-6";
import { TOJEONG_READINGS_7 } from "./tojeong-7";
import { TOJEONG_READINGS_8 } from "./tojeong-8";
import type { TojeongReading } from "./types";

export type { TojeongReading } from "./types";

/** 괘 키(「811」 꼴)로 찾는 글. */
export const TOJEONG_READINGS: Readonly<Record<string, TojeongReading>> = {
  ...TOJEONG_READINGS_1,
  ...TOJEONG_READINGS_2,
  ...TOJEONG_READINGS_3,
  ...TOJEONG_READINGS_4,
  ...TOJEONG_READINGS_5,
  ...TOJEONG_READINGS_6,
  ...TOJEONG_READINGS_7,
  ...TOJEONG_READINGS_8,
};

/** 해마다 띠 글 열둘. 자부터 해까지 지지 순서다. */
export const DDI_YEAR_READINGS: Readonly<Record<number, readonly string[]>> = {};

export const SAMJAE_STAGE_TEXTS: Readonly<Record<SamjaeStage, string>> = {
  none: "",
  deul: "",
  nul: "",
  nal: "",
};

/** 입춘 기준 띠와 설 기준 띠가 다를 때 붙는 글. */
export const BASIS_SPLIT_TEXT: string = "";

export const TOJEONG_BASIS_TEXT: string = "";

export const DDI_BASIS_TEXT: string = "";

export const NEWYEAR_DISCLAIMER: string = "";

export type NewyearTextError = "no_text_for_year" | "unknown_gua";

/** 괘 키로 글을 찾는다. 없는 괘면 `unknown_gua` 다. */
export function tojeongReading(
  _guaKey: string,
):
  | { ok: true; reading: TojeongReading; basisText: string; disclaimer: string }
  | { ok: false; error: NewyearTextError } {
  return { ok: false, error: "unknown_gua" };
}

/** 띠와 해로 글을 찾는다. 글이 없는 해면 `no_text_for_year` 다. `splitText` 는 두 기준의 띠가 같으면 null 이다. */
export function ddiYearReading(
  _ddiBranch: number,
  _year: number,
  _stage: SamjaeStage,
  _split: boolean,
):
  | {
      ok: true;
      yearText: string;
      samjaeText: string;
      splitText: string | null;
      basisText: string;
      disclaimer: string;
    }
  | { ok: false; error: NewyearTextError } {
  return { ok: false, error: "no_text_for_year" };
}

/** 신년 글 전부. 겹침과 금지 낱말을 검사할 때 쓴다. */
export function listNewyearTexts(): readonly string[] {
  return [];
}

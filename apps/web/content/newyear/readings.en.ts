/** 신년 글의 영어 판이 들어갈 자리다(ADR-0077 6절). 아직 글이 없다. */
import type { SamjaeStage } from "@crossfate/engines";
import type { TojeongReading } from "@crossfate/narrate";

/** 키는 `ALL_GUA_KEYS` 144개와 같다. */
export const TOJEONG_READINGS_EN: Readonly<Record<string, TojeongReading>> = {};

/** 해 → 지지 차례의 글 12개다. */
export const DDI_YEAR_READINGS_EN: Readonly<Record<number, readonly string[]>> = {};

export const SAMJAE_STAGE_TEXTS_EN: Readonly<Record<SamjaeStage, string>> = { none: "", deul: "", nul: "", nal: "" };

export const BASIS_SPLIT_TEXT_EN: string = "";
export const TOJEONG_BASIS_TEXT_EN: string = "";
export const DDI_BASIS_TEXT_EN: string = "";
export const NEWYEAR_DISCLAIMER_EN: string = "";

/** 이 파일의 모든 글을 한 줄로 편다. 한글이 섞였는지 보는 시험이 쓴다. */
export function listNewyearTextsEn(): readonly string[] {
  return [];
}

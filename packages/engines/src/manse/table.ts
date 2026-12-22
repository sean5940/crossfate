/**
 * 출생 입력에서 만세력 표를 만든다(Product ADR-0071 2절 2·6절).
 * 기존 엔진에 지장간 표가 없어 여기에 새로 둔다. 표를 만드는 함수는 아직 스텁이다.
 */

import type { Branch, Stem } from "../saju/ganzhi";
import type { BirthInput } from "../types";
import type { ManseResult } from "./types";

/** 지지마다 숨은 천간. 여기·중기·정기 순이고 중기가 없는 지지는 둘이다. */
export const HIDDEN_STEMS: Readonly<Record<Branch, readonly Stem[]>> = {
  자: ["임", "계"],
  축: ["계", "신", "기"],
  인: ["무", "병", "갑"],
  묘: ["갑", "을"],
  진: ["을", "계", "무"],
  사: ["무", "경", "병"],
  오: ["병", "기", "정"],
  미: ["정", "을", "기"],
  신: ["무", "임", "경"],
  유: ["경", "신"],
  술: ["신", "정", "무"],
  해: ["무", "갑", "임"],
};

export function computeManseTable(input: BirthInput): ManseResult {
  return { ok: false, error: "invalid_date" };
}

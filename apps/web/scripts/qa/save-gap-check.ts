/**
 * 저장 영역 간격 측정 스크립트 (ADR-0048 6절). 운영 번들과 CI 밖이다.
 *
 * 결과 화면에서 「이미지로 저장」 버튼 아래 가장자리와 저장 안내 위 가장자리 사이를 요소 상자
 * (`getBoundingClientRect`)로 재어 폭 375·390·1280 에서 8px(허용 1px)이고 가로로 넘치지 않는지 본다.
 * 글자 윗면이 아니라 요소 상자 기준이라 안내가 줄을 바꿔도 값은 같다.
 *
 * 불러 들이는 것만으로 브라우저를 띄우거나 서버를 열지 않는다.
 */

import { SAVE_GAP_PX } from "../../components/omikuji/save-gap.ts";

export interface SaveGapRow {
  width: number;
  gap: number;
  overflow: boolean;
}

export interface SaveGapVerdict {
  ok: boolean;
  violations: string[];
}

/** 허용 오차(px)다. 기준 8px 에서 이만큼까지 통과다. */
export const SAVE_GAP_TOLERANCE_PX = 1;

/** 측정하는 화면 폭이다(ADR-0048 6절). 높이는 결과 화면을 한 번에 담지 못해도 상관없어 폭마다 800 으로 둔다. */
export const SAVE_GAP_WIDTHS: readonly number[] = [375, 390, 1280];

/** 위 요소의 아래 끝과 아래 요소의 위 끝 사이 간격이다. */
export function gapBetween(upperBottom: number, lowerTop: number): number {
  return lowerTop - upperBottom;
}

/**
 * 폭별 측정 행을 판정한다. 모든 행이 `|gap − 8| ≤ 1` 이고 가로로 넘치지 않을 때만 통과다.
 * 위반은 폭마다 한 줄이고 줄 머리에 폭 숫자를 담는다. 행이 하나도 없으면 아무것도 재지 않은 것이라 통과가 아니다.
 */
export function saveGapVerdict(rows: readonly SaveGapRow[]): SaveGapVerdict {
  if (rows.length === 0) return { ok: false, violations: ["잰 폭이 하나도 없다"] };
  const violations: string[] = [];
  for (const row of rows) {
    const reasons: string[] = [];
    if (!Number.isFinite(row.gap) || Math.abs(row.gap - SAVE_GAP_PX) > SAVE_GAP_TOLERANCE_PX) {
      reasons.push(`간격 ${row.gap}px 이 기준 ${SAVE_GAP_PX}px 에서 ${SAVE_GAP_TOLERANCE_PX}px 넘게 벗어났다`);
    }
    if (row.overflow) reasons.push("화면이 가로로 넘친다");
    if (reasons.length > 0) violations.push(`width=${row.width} ${reasons.join(", ")}`);
  }
  return { ok: violations.length === 0, violations };
}

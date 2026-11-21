/**
 * 저장 영역 간격 측정 스크립트 (ADR-0048 6절). 운영 번들과 CI 밖이다.
 *
 * 이 파일은 스텁이다. 실제 판정과 Playwright 측정 본체는 TASK-1 이 채운다.
 * 불러 들이는 것만으로 브라우저를 띄우거나 서버를 열지 않는다.
 */

export interface SaveGapRow {
  width: number;
  gap: number;
  overflow: boolean;
}

export interface SaveGapVerdict {
  ok: boolean;
  violations: string[];
}

/** 위 요소의 아래 끝과 아래 요소의 위 끝 사이 간격이다. 스텁은 0 을 돌려준다. */
export function gapBetween(_upperBottom: number, _lowerTop: number): number {
  return 0;
}

/** 폭별 측정 행을 판정한다. 스텁은 늘 통과로 돌려준다. */
export function saveGapVerdict(_rows: readonly SaveGapRow[]): SaveGapVerdict {
  return { ok: true, violations: [] };
}

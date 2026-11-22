/**
 * 폭 1024 이상 배치 실측 스크립트 (UXDR-0043, ADR-0016 2절, UX-result-expectation-gap-01 1절 「폭 1280 구성」).
 * Playwright(Chromium)로 두 단(split) 결과와 한 단(single) 결과를 폭 1024·1280·1440 에서 열어
 * 머리줄·본문 왼쪽 끝, 두 칸 폭, 오른쪽 단 윗끝, 왼쪽 덩어리 간격, 가로 넘침을 재고 JSON 한 줄로 낸다.
 * 판정 기준에 어긋난 칸이 있으면 종료 코드 1, 측정을 시작하지 못하면 2 다. CI 에서 돌지 않고 저장소를 쓰지 않는다.
 *
 * 사용법은 USAGE 를 본다. 시드 출력은 `seed-fixtures.ts` 가 표준 출력에 내는 JSON 이고 `p2ResultId`(사지 않음)를 두 단 결과로 쓴다.
 * 시드는 열린 결과를 만들지 않는다. 한 단 결과는 운영자가 P1 을 열어 만든 뒤 `--single-id` 로 넘긴다. 없으면 한 단 측정을 건너뛴다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 는 개발 의존성이라 이름을 변수에 담아 동적으로 불러온다.
 */

import { RESULT_LAYOUT_WIDTHS } from "../../components/result-layout/layout.ts";
import type { ResultBodyLayout } from "../../components/result-layout/layout.ts";

export const WIDE_LAYOUT_WIDTHS = [1024, 1280, 1440] as const;
/** 위치·폭 차이의 허용 폭(px)이다. 화면 명세 판정 기준의 「1px 이하」 다. */
export const TOLERANCE_PX = 1;
/** 왼쪽 단 덩어리 사이 세로 간격이다. 폭 390 의 `space-y-8` 과 같은 값이다(ADR-0016 2절). */
export const LEFT_GAP_PX = 32;

export interface PaidSlotOverflow {
  tag: string;
  scrollWidth: number;
  clientWidth: number;
}

/** 브라우저 안에서 잰 값이다. 요소가 없으면 그 칸은 null 이다. */
export interface PageMeasure {
  layout: string | null;
  headerLeft: number | null;
  bodyLeft: number | null;
  columnLeft: number | null;
  columnRight: number | null;
  paidSlotTop: number | null;
  fortuneSummaryTop: number | null;
  leftGaps: number[];
  scrollWidth: number;
  innerWidth: number;
  /** 유료 안내 자리 안에서 `clientWidth` 가 0 이 아닌 요소 수다. 0 이면 넘침 판정을 아무것도 하지 않은 것이다. */
  paidSlotInnerChecked: number;
  paidSlotOverflows: PaidSlotOverflow[];
}

export interface WideLayoutRow extends PageMeasure {
  kind: ResultBodyLayout;
  id: string;
  width: number;
  /** 화면이 열리지 않았을 때(응답 없음·404·오류)의 까닭이다. 있으면 그 칸은 실패다. */
  httpError?: string;
}

function near(a: number, b: number): boolean {
  return Math.abs(a - b) <= TOLERANCE_PX;
}

/** 한 칸을 화면 명세 1절 판정 기준으로 본다. 어긋난 항목마다 한 줄을 돌려주고 빈 배열이면 통과다. */
export function judgeRow(row: WideLayoutRow): string[] {
  const at = `${row.kind} ${row.width}`;
  if (row.httpError !== undefined) return [`${at}: 화면이 열리지 않았다(${row.httpError})`];
  const failures: string[] = [];
  if (row.layout !== row.kind) failures.push(`${at}: data-result-layout 이 ${row.layout ?? "없음"} 이다(기대 ${row.kind})`);
  if (row.headerLeft === null || row.bodyLeft === null) failures.push(`${at}: 머리줄 h1 이나 결과 본문을 찾지 못했다`);
  else if (!near(row.headerLeft, row.bodyLeft)) failures.push(`${at}: bodyLeft ${row.bodyLeft} 와 headerLeft ${row.headerLeft} 차가 1px 를 넘는다`);
  if (row.scrollWidth > row.innerWidth) failures.push(`${at}: scrollWidth ${row.scrollWidth} 가 innerWidth ${row.innerWidth} 보다 크다`);
  if (row.kind !== "split") return failures;

  if (row.width === 1280) {
    const { columnLeft: left, columnRight: right } = RESULT_LAYOUT_WIDTHS;
    if (row.columnLeft === null || row.columnRight === null || !near(row.columnLeft, left) || !near(row.columnRight, right)) {
      failures.push(`${at}: 두 칸이 ${row.columnLeft ?? "없음"}·${row.columnRight ?? "없음"} 이다(기대 ${left}·${right})`);
    }
  }
  if (row.paidSlotTop === null || row.fortuneSummaryTop === null) failures.push(`${at}: 유료 안내 자리나 운세 요약을 찾지 못했다`);
  else if (!near(row.paidSlotTop, row.fortuneSummaryTop)) {
    failures.push(`${at}: paidSlotTop ${row.paidSlotTop} 와 fortuneSummaryTop ${row.fortuneSummaryTop} 차가 1px 를 넘는다`);
  }
  const offGaps = row.leftGaps.filter((gap) => !near(gap, LEFT_GAP_PX));
  if (offGaps.length > 0) failures.push(`${at}: 왼쪽 덩어리 간격 ${offGaps.join("·")} 이 ${LEFT_GAP_PX} 와 다르다`);
  if (row.width === 1024) {
    if (row.paidSlotInnerChecked === 0) failures.push(`${at}: 유료 안내 자리 안에 잴 요소가 없다`);
    for (const over of row.paidSlotOverflows) {
      failures.push(`${at}: 유료 안내 자리 안 ${over.tag} 의 scrollWidth ${over.scrollWidth} 가 clientWidth ${over.clientWidth} 보다 크다`);
    }
  }
  return failures;
}

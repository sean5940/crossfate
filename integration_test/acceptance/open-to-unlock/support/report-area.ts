/**
 * 세션 P 와 세션 O 가 렌더한 HTML 에서 리포트를 담는 영역(report_area)만 뽑아 견주는 도우미다.
 * 두 세션의 화면은 영역 밖에서 달라도 되고 영역 안은 같아야 하는 경우에 쓴다.
 *
 * 화면 번호 01 은 luck-deep 리포트 화면이고 02 는 match-deep 리포트 화면이다.
 * Key 문자열은 brief.md 5.1~5.2 의 UX Key 표에서 `uxkey:` 머리를 뗀 값을 그대로 옮겼다.
 * TASK-0b 의 ux-registry.ts 는 가져오지 않는다. HTML 에서는 `data-ux-key` 속성으로 찾는다.
 *
 * - `reportAreaHtml(html, screen)`: 해당 화면 번호 Key 요소의 `outerHTML` 이다. 요소가 없으면 null 이다.
 * - `sameReportArea(htmlP, htmlO, screen)`: 두 HTML 에 모두 영역이 있고 문자열이 같을 때만 true 다.
 *   둘 다 없을 때 true 를 내면 null 끼리 같다는 거짓 통과가 되므로 false 다.
 */

import { findByKey, parseHtml } from "./dom-reading";

export type ReportAreaScreen = "01" | "02";

const REPORT_AREA_KEYS: Record<ReportAreaScreen, string> = {
  "01": "ux.open_to_unlock.01.report_area",
  "02": "ux.open_to_unlock.02.report_area",
};

export function reportAreaHtml(html: string, screen: ReportAreaScreen): string | null {
  const { document, close } = parseHtml(html);
  try {
    return findByKey(document, REPORT_AREA_KEYS[screen])?.outerHTML ?? null;
  } finally {
    close();
  }
}

export function sameReportArea(htmlP: string, htmlO: string, screen: ReportAreaScreen): boolean {
  const areaP = reportAreaHtml(htmlP, screen);
  const areaO = reportAreaHtml(htmlO, screen);
  return areaP !== null && areaO !== null && areaP === areaO;
}

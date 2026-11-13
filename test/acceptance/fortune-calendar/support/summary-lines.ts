/**
 * 결과 페이지 위쪽 올해 운세 요약 줄을 다루는 골든 시험 도우미다.
 * 2026-11-04 사용자 결정으로 요약 줄은 한국 시간 1월 1일 0시에 그해 문장으로 바뀐다. 나머지 렌더는 해가 바뀌어도 그대로다.
 * 그래서 해를 넘는 비교는 요약 줄만 떼고 견주고, 요약 줄은 따로 그해 숫자를 단언한다.
 */

const SUMMARY_LINE = /<li data-ux-key="ux\.result_expectation_gap\.01\.fortune_summary_line">([^<]*)<\/li>/g;

/** 요약 줄 글자만 순서대로 */
export function summaryLines(html: string): string[] {
  return [...html.matchAll(SUMMARY_LINE)].map((match) => match[1] ?? "");
}

/** 요약 줄 항목을 모두 지운 HTML. 줄 수가 해마다 달라도 나머지만 견주게 항목째 지운다. */
export function withoutSummaryLines(html: string): string {
  return html.replace(SUMMARY_LINE, "");
}

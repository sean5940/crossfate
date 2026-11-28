/**
 * 결과 화면 배치 측정 도움(`test-support/result-layout-browser.ts`)이 실제로 도는지 한 번 확인하는 스크립트다(ADR-0054 확인 6·11).
 * 시험용 앱 서버와 Chromium 을 띄워 픽스처 결과(P1, 만든 사람 문맥) 하나를 폭 375·1280 에서 열고
 * `fortune_summary`·`paid_slot`·`type_name` 의 테두리 상자를 JSON 으로 낸다. 셋 중 하나라도 null 이면 종료 1, 측정을 못 하면 2 다.
 * CI 의 단위 시험 job 에는 브라우저가 없어서 단위 시험 대신 이 스크립트로 본다.
 *
 * 사용법: `node apps/web/scripts/qa/result-layout-probe.ts`
 * 지어낸 생년월일이 `apps/web/.data/` 에 들어간다. 이 폴더는 커밋하지 않는다.
 */

import {
  closeResultLayoutBrowser,
  measureResultLayoutForTest,
  resultLayoutFixtures,
} from "../../test-support/result-layout-browser.ts";
import type { ResultLayoutMeasure } from "../../test-support/result-layout-browser.ts";

export const PROBE_WIDTHS = [375, 1280] as const;

export const PROBE_KEYS = [
  "ux.result_expectation_gap.01.fortune_summary",
  "ux.result_expectation_gap.01.paid_slot",
  "ux.result_expectation_gap.01.type_name",
] as const;

/** 잰 값마다 Key 상자가 모두 있으면 참이다. */
export function probePassed(measures: readonly ResultLayoutMeasure[]): boolean {
  return measures.length === PROBE_WIDTHS.length && measures.every((measure) => PROBE_KEYS.every((key) => measure.rects[key] != null));
}

async function main(): Promise<number> {
  try {
    const fixtures = await resultLayoutFixtures();
    const measures: ResultLayoutMeasure[] = [];
    for (const width of PROBE_WIDTHS) {
      measures.push(await measureResultLayoutForTest({ locale: "ko", resultId: fixtures.p1ResultId, width, creator: true, keys: PROBE_KEYS }));
    }
    const passed = probePassed(measures);
    console.log(JSON.stringify({ resultId: fixtures.p1ResultId, passed, measures }, null, 2));
    return passed ? 0 : 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  } finally {
    await closeResultLayoutBrowser();
  }
}

if (process.argv[1]?.endsWith("result-layout-probe.ts")) {
  main().then((code) => {
    process.exitCode = code;
  });
}

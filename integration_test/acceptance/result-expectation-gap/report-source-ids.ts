/**
 * `r-reg-*` 같은 결과 id 에서 open-to-unlock 가짜 리포트로 가는 `report-content-source` 대응이다.
 *
 * 앞 에픽 가짜 리포트는 `FIXTURE_SUBJECTS` 의 여섯 subjectId 에만 답한다. 결과 읽기 픽스처 id 는 이 값이 아니므로
 * 어느 결과 id 로 물어도 상품별 첫 subjectId 의 가짜 리포트를 낸다.
 * 시험 파일은 머리에 아래 줄을 복사한다(page-render.ts 머리 주석에도 있다).
 *
 *   vi.mock("@/server/open-step/report-content-source", async () => (await import("./report-source-ids")).reportContentSourceModule);
 *
 * `LUCK_DEEP_FORBIDDEN` 은 그 luck-deep 가짜 리포트의 본문 문장 목록이다. 열기 전 화면에 나오면 안 된다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReportContentSource } from "@/server/open-step/report-content-source";

import { FIXTURE_SUBJECTS, fixtureReport } from "../open-to-unlock/support/fixtures";
import { buildForbiddenSentences } from "../open-to-unlock/support/forbidden";

export const resultIdReportContentSource: ReportContentSource = {
  report: async (product) => fixtureReport(product, FIXTURE_SUBJECTS[product][0]),
};

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. */
export const reportContentSourceModule = {
  getReportContentSource: (): ReportContentSource => resultIdReportContentSource,
};

const luckDeepReport = fixtureReport("luck-deep", FIXTURE_SUBJECTS["luck-deep"][0]);

/** luck-deep 가짜 리포트 본문에서 뽑은 금지 문장이다. 리포트가 없으면 빈 목록이다. */
export const LUCK_DEEP_FORBIDDEN: readonly string[] = luckDeepReport === null ? [] : buildForbiddenSentences([luckDeepReport]);

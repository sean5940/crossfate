/**
 * `report-content-source` 모듈을 가짜 리포트 원천으로 바꾸는 값이다.
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 둘째 줄이 server-only 대체다. 루트 node_modules 에는 server-only 가 없어서 원문 형이 아니라 apps/web 쪽 실제 경로로 건다.
 * 원문 형 vi.mock("server-only", ...) 은 대체 키가 어긋나 "cannot be imported from a Client Component module" 로 실패한다.
 * 셋째 줄의 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 *
 *   process.env.TZ = "UTC"; // 시각 시험이 로컬 시간대에 기대지 않게 한다. import 보다 늦게 실행되어도 괜찮다.
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReportContentSource } from "@/server/open-step/report-content-source";

import { fixtureReport } from "./fixtures";

export const fixtureReportContentSource: ReportContentSource = {
  report: async (product, subjectId) => fixtureReport(product, subjectId),
};

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 실제 모듈의 `getReportContentSource` 를 대신한다. */
export const reportContentSourceModule = {
  getReportContentSource: (): ReportContentSource => fixtureReportContentSource,
};

/**
 * jsdom 시험 파일이 `@/test-support/subtype-sample`·`subtype-screen` 을 읽게 하는 대체 값이다.
 * 앞 증분(`epic-20261116-i3`)이 쓰던 대체 모듈을 그대로 가져온다. 이유와 값 일치 확인은 원본 파일 머리가 말한다.
 *
 * 쓰는 시험 파일은 머리에 아래 줄을 더한다(상대 경로는 `test/acceptance/epic-20261116-i4/` 바로 아래 시험 파일 기준).
 *
 *   vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-support")).judgmentRegressionModuleForJsdom);
 */

export { REGRESSION_REFERENCE_TIME, judgmentRegressionModuleForJsdom } from "../../epic-20261116-i3/support/jsdom-support";

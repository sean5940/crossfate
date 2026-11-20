/**
 * jsdom 시험 파일(TC-003·009 와 env)이 `@/test-support/subtype-sample`·`subtype-screen` 을 읽게 하는 대체 값이다.
 * 앞 에픽(`epic-20261116`)이 정한 대체 모듈을 그대로 쓴다. 이유와 값 일치 확인은 그 파일 머리와 env 시험이 말한다.
 *
 * 쓰는 시험 파일은 머리에 아래 줄을 더한다(상대 경로는 `test/acceptance/epic-20261116-i2/` 바로 아래 시험 파일 기준).
 *
 *   vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-support")).judgmentRegressionModuleForJsdom);
 */

export { REGRESSION_REFERENCE_TIME, judgmentRegressionModuleForJsdom } from "../../epic-20261116/support/jsdom-subtype-support";

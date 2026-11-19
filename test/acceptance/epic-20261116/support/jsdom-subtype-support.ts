/**
 * `@/test-support/subtype-sample`·`subtype-screen` 을 jsdom 에서 읽게 하는 대체 값이다.
 *
 * 두 모듈은 `@/test-support/judgment-regression` 을 import 하고 그 모듈이 `judgment-golden` 을 거쳐
 * `fileURLToPath(new URL("../../..", import.meta.url))` 를 부른다. jsdom 에서는 vite 가 이 꼴을 http 주소로 바꿔
 * 「The URL must be of scheme file」 로 던진다. 두 모듈이 `judgment-regression` 에서 쓰는 값은 `REGRESSION_REFERENCE_TIME` 하나라
 * 그 모듈을 이 값으로 대체한다. 값이 원본과 같은지는 node env 시험(`integration_test/acceptance/epic-20261116/env.test.ts`)이 지킨다.
 *
 * 쓰는 시험 파일은 머리에 아래 줄을 더한다(상대 경로는 `test/acceptance/epic-20261116/` 바로 아래 시험 파일 기준).
 *
 *   vi.mock("@/test-support/judgment-regression", async () => (await import("./support/jsdom-subtype-support")).judgmentRegressionModuleForJsdom);
 */

export const REGRESSION_REFERENCE_TIME = new Date("2026-11-17T00:00:00+09:00");

export const judgmentRegressionModuleForJsdom = { REGRESSION_REFERENCE_TIME };

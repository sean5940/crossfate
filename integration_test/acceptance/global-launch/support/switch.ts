/**
 * 스위치 켬과 환경 값 도우미다 (테스트 계획 1절 공통 규칙 "스위치"·"server-only", 4절 "환경 값").
 *
 * CI job 에는 `GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY` 가 없다.
 * 그 값에 기대는 경로를 지나는 TC 는 아래 두 가지를 함께 쓴다.
 *
 * 1. 모듈 대체. vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. TC 파일 머리에 아래 줄을 복사한다.
 *    server-only 는 두 줄이다. 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있어서
 *    원문 형 `vi.mock("server-only", ...)` 하나로는 apps/web 모듈의 `import "server-only"` 가 대체되지 않는다
 *    (open-to-unlock `report-source-mock.ts` 머리 주석). 원문 형 줄도 함께 두어 테스트 계획의 꼴을 지킨다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));
 *
 *    셋째 줄의 상대 경로는 integration_test/acceptance/global-launch/ 바로 아래 시험 파일 기준이다.
 *    같은 모듈 안에서 `isGlobalLaunchEnabled` 를 부르는 함수(`isLocaleEnabled` 등)는 export 대체를 거치지 않을 수 있다.
 *    그래서 2 의 `stubGlobalLaunchEnv()` 로 환경 값도 함께 켠다.
 *
 * 2. 환경 값. `beforeEach(() => stubGlobalLaunchEnv())`, `afterEach(restoreEnv)` 짝으로 쓴다.
 *    `vi.stubEnv` 로 바꾼 값은 `vi.unstubAllEnvs()` 가 시험 전 값으로 되돌린다.
 *    vitest 는 `beforeAll` 을 `beforeEach` 보다 먼저 돌린다. `beforeAll` 의 셈 도우미 머리 단언(preflight.ts)도
 *    켠 스위치를 봐야 하므로 그 안에서 먼저 한 번 켠다. `afterEach(restoreEnv)` 가 되돌려도 다음 시험의 `beforeEach` 가 다시 켠다.
 *
 *   beforeAll(() => {
 *     stubGlobalLaunchEnv();
 *     assertCounterHeads({ payButtonCount, hangulCount, isLocaleEnabled });
 *   });
 *   beforeEach(() => stubGlobalLaunchEnv());
 *   afterEach(restoreEnv);
 */

import { vi } from "vitest";

/** 스위치를 켜는 환경 값이다. */
export const GLOBAL_LAUNCH_ON = { GLOBAL_LAUNCH: "on" } as const;

/** `@/i18n/config` 의 원래 값을 펼치고 `isGlobalLaunchEnabled` 만 true 로 바꾼 모듈 값이다. */
export function globalLaunchOnConfig<T extends object>(original: T): T & { isGlobalLaunchEnabled: () => boolean } {
  return { ...original, isGlobalLaunchEnabled: () => true };
}

/** `GLOBAL_LAUNCH=on` 과 더 준 값을 `vi.stubEnv` 로 넣는다. */
export function stubGlobalLaunchEnv(extra: Readonly<Record<string, string>> = {}): void {
  for (const [name, value] of Object.entries({ ...GLOBAL_LAUNCH_ON, ...extra })) {
    vi.stubEnv(name, value);
  }
}

/** `vi.stubEnv` 로 바꾼 환경 값을 모두 되돌린다. */
export function restoreEnv(): void {
  vi.unstubAllEnvs();
}

/**
 * 스위치 켬과 환경 값 도우미다 (테스트 계획 1절 공통 규칙 "스위치"·"server-only", 4절 "환경 값").
 *
 * CI job 에는 `ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY` 가 없다.
 * 영어가 켜진 화면을 그리는 TC 는 아래 두 가지를 함께 쓴다.
 * 영어는 `ENABLED_LOCALES: 'ko,en'` 과 `GLOBAL_LAUNCH: 'on'` 을 함께 두어 켠다. 뒤 구현이 en 을 `ENABLED_LOCALES` 로만
 * 켜게 바뀌어도 `GLOBAL_LAUNCH` 하나에 기댄 시험이 깨지지 않게 하려는 것이다.
 * 판매 스위치는 환경 값으로 켜지 않는다. 시험 진입점과 `startCheckoutForTest`·`saleContextFor` 의 `salesOpen` 칸으로 정한다.
 *
 * 1. 모듈 대체. vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. TC 파일 머리에 아래 줄을 복사한다.
 *    server-only 는 두 줄이다. 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있어서
 *    원문 형 `vi.mock("server-only", ...)` 하나로는 apps/web 모듈의 `import "server-only"` 가 대체되지 않는다
 *    (open-to-unlock `report-source-mock.ts` 머리 주석). 원문 형 줄도 함께 두어 테스트 계획의 꼴을 지킨다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
 *
 *    셋째 줄의 상대 경로는 integration_test/acceptance/global-launch/ 바로 아래 시험 파일 기준이다.
 *    같은 모듈 안에서 서로 부르는 함수(`isLocaleEnabled` 가 부르는 `enabledLocales` 등)는 export 대체를 거치지 않을 수 있다.
 *    그래서 2 의 `stubGlobalLaunchEnv()` 로 환경 값도 함께 켠다.
 *
 * 2. 환경 값. `beforeEach(() => stubGlobalLaunchEnv())`, `afterEach(restoreEnv)` 짝으로 쓴다.
 *    `vi.stubEnv` 로 바꾼 값은 `vi.unstubAllEnvs()` 가 시험 전 값으로 되돌린다.
 *    vitest 는 `beforeAll` 을 `beforeEach` 보다 먼저 돌린다. `beforeAll` 의 셈 도우미 머리 단언(preflight.ts)도
 *    켠 스위치를 봐야 하므로 그 안에서 먼저 한 번 켠다. `afterEach(restoreEnv)` 가 되돌려도 다음 시험의 `beforeEach` 가 다시 켠다.
 *
 *   beforeAll(() => {
 *     stubGlobalLaunchEnv();
 *     assertCounterHeads({ payButtonCount, hangulCount });
 *   });
 *   beforeEach(() => stubGlobalLaunchEnv());
 *   afterEach(restoreEnv);
 */

import { vi } from "vitest";

/** 영어를 켜는 환경 값이다. 켜진 언어와 영어판 스위치를 함께 둔다. */
export const GLOBAL_LAUNCH_ON = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" } as const;

type EnvArg = Readonly<Record<string, string | undefined>> | undefined;

/**
 * 원래 함수를 영어가 켜진 env 로 부르는 함수를 만든다. `envIndex` 는 env 인자의 위치다.
 * 호출한 쪽이 env 를 넘기면 그대로 넘긴다(env 인자로 부르는 스위치 조합 시험이 대체에 묶이지 않게).
 * 넘기지 않으면 `GLOBAL_LAUNCH_ON` 을 얹은 env 를 넘기고, 부르는 동안만 process.env 에도 같은 값을 둔다.
 * 지금 스텁처럼 env 인자를 읽지 않고 process.env 를 읽는 판정도 영어가 켜진 값을 보게 하려는 것이다.
 */
function withEnglishOn<A extends unknown[], R>(fn: (...args: A) => R, envIndex: number): (...args: A) => R {
  return (...args: A) => {
    if ((args[envIndex] as EnvArg) !== undefined) return fn(...args);
    const saved = Object.keys(GLOBAL_LAUNCH_ON).map((name) => [name, process.env[name]] as const);
    Object.assign(process.env, GLOBAL_LAUNCH_ON);
    try {
      const next = [...args] as unknown[];
      next[envIndex] = { ...process.env };
      return fn(...(next as A));
    } finally {
      for (const [name, value] of saved) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    }
  };
}

/** env 인자의 위치다. 원래 모듈에 있는 이름만 감싼다. */
const ENV_ARG_INDEX = { isGlobalLaunchEnabled: 0, enabledLocales: 0, isLocaleEnabled: 1, isEnabledLocale: 1 } as const;

/** `@/i18n/config` 의 원래 값을 펼치고 영어 켬 판정 넷을 영어가 켜진 env 로 부르게 바꾼 모듈 값이다. */
export function englishOnConfig<T extends object>(original: T): T {
  const wrapped: Record<string, unknown> = {};
  for (const [name, envIndex] of Object.entries(ENV_ARG_INDEX)) {
    const fn = (original as Record<string, unknown>)[name];
    if (typeof fn === "function") wrapped[name] = withEnglishOn(fn as (...args: unknown[]) => unknown, envIndex);
  }
  return { ...original, ...wrapped };
}

/**
 * 옛 대체다. 이 폴더 밖 시험(`epic-20261102` 인수 시험,
 * `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx`)이 이 이름에 기대어 남긴다.
 * `englishOnConfig` 위에서 `isGlobalLaunchEnabled` 를 늘 true 로 둔다. 원래 값이 false 여도 true 로 바꾸는 옛 동작을 지키면서
 * en 이 `ENABLED_LOCALES` 로만 켜지는 판정(TASK-13)이 와도 `isLocaleEnabled('en')` 이 켜진 값을 보게 한다.
 * 이 폴더 안 시험은 `englishOnConfig` 를 쓴다.
 */
export function globalLaunchOnConfig<T extends object>(original: T): T & { isGlobalLaunchEnabled: () => boolean } {
  return { ...englishOnConfig(original), isGlobalLaunchEnabled: () => true };
}

/** 영어를 켜는 환경 값(`GLOBAL_LAUNCH_ON`)과 더 준 값을 `vi.stubEnv` 로 넣는다. */
export function stubGlobalLaunchEnv(extra: Readonly<Record<string, string>> = {}): void {
  for (const [name, value] of Object.entries({ ...GLOBAL_LAUNCH_ON, ...extra })) {
    vi.stubEnv(name, value);
  }
}

/** `vi.stubEnv` 로 바꾼 환경 값을 모두 되돌린다. */
export function restoreEnv(): void {
  vi.unstubAllEnvs();
}

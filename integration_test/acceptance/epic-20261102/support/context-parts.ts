/**
 * epic-20261102 TC 가 바꿔 끼우는 문맥 조각이다. 앞 에픽 지원 모듈을 import 해서 쓰고 고치지 않는다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 서버 모듈을 부르는 TC 파일이 머리에 필요한 줄을 복사한다.
 * 루트에는 `server-only`·`next` 가 없어 이름으로 건 대체는 걸리지 않는다. 모두 apps/web 쪽 실제 경로(`@/node_modules/...`)로 건다.
 * 아래 줄의 상대 경로는 integration_test/acceptance/epic-20261102/ 바로 아래 TC 파일 기준이다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/context-parts")).englishOnConfig(await importOriginal<object>()));
 *   vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/context-parts")).groupReleasedModuleOf(await importOriginal<object>()));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/context-parts")).nextHeadersSessionModule);
 *
 * 영어를 켜는 TC 는 `beforeEach(() => stubEnglishEnv())` 와 `afterEach(restoreEnv)` 짝도 쓴다.
 * 소유 쿠키 문맥은 `useOwnerOf(결과 아이디)` 나 `useStranger()` 로 고르고 최상위에 아래 줄을 둔다.
 *
 *   afterEach(resetContextParts);
 *
 * 테스트 계획 1절의 `request-cookie`·`creatorCookieHeader` 는 Source 에 이 이름으로 없다.
 * 그래서 open-to-unlock `sessions.ts` 의 세션으로 같은 효과를 낸다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { globalLaunchOnConfig, restoreEnv, stubGlobalLaunchEnv } from "../../global-launch/support/switch";
import {
  SESSION_O,
  nextHeadersSessionModule,
  resetSession,
  sessionP,
  useSession,
} from "../../open-to-unlock/support/sessions";

export { nextHeadersSessionModule, restoreEnv };

/** `@/i18n/config` 의 원래 값을 펼치고 영어(해외 판매)를 켠 모듈 값이다. */
export const englishOnConfig = globalLaunchOnConfig;

/** 영어를 켜는 환경 값을 `vi.stubEnv` 로 넣는다. 되돌리는 것은 `restoreEnv` 다. */
export const stubEnglishEnv = stubGlobalLaunchEnv;

/** 이후 `next/headers` 대체가 이 결과 아이디의 소유 쿠키를 낸다. */
export function useOwnerOf(resultId: string): void {
  useSession(sessionP([resultId]));
}

/** 이후 `next/headers` 대체가 쿠키 없는 브라우저를 낸다. */
export function useStranger(): void {
  useSession(SESSION_O);
}

/** `release` 모듈의 원래 값을 펼치고 주간·연간·그룹 단계를 모두 연 모듈 값이다. 단계 이름 밖의 export 는 원래 값 그대로다. */
export function groupReleasedModuleOf<T extends object>(original: T) {
  const phases = ["week", "year", "group"] as const;
  return {
    ...original,
    isPhaseReleased: (phase: string): boolean => (phases as readonly string[]).includes(phase),
    releasedPhases: (): ReadonlySet<string> => new Set(phases),
  };
}

/** 세션과 소유 열쇠를 처음 상태로 돌린다. TC 파일이 `afterEach` 에서 부른다. */
export function resetContextParts(): void {
  resetSession();
}

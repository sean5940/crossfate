/**
 * `unlockReport` 가 대상 확인에 읽는 저장(`@/lib/db` 의 `store()`)에 고른 id 만 넣는 대체 값이다.
 *
 * open-to-unlock 의 `libDbModule` 은 어떤 id 로 물어도 대상이 있다고 답한다. 이 감싸개는 그 위에 얹어
 * `getReading`·`getMatch` 가 든 id 에만 값을 내고 나머지 id 에는 null 을 낸다. 나머지 메서드는 `libDbModule` 의 것이다.
 *
 * 시험 파일은 머리에 아래 줄을 복사한다(`vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다).
 *
 *   vi.mock("@/lib/db", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/target-seed")).unlockTargetsModule({ matches: ["m-fc-x"], results: [] }),
 *   }));
 *
 * apps/web 의 런타임 import 는 없다.
 */

import { libDbModule } from "../../open-to-unlock/support/page-env";

export interface UnlockTargets {
  /** 궁합 id 중 대상 확인에서 있다고 답할 것. */
  matches: readonly string[];
  /** 결과 id 중 대상 확인에서 있다고 답할 것. */
  results: readonly string[];
}

export function unlockTargetsModule(targets: UnlockTargets) {
  return {
    store: () => {
      const base = libDbModule.store();
      return {
        ...base,
        getReading: async (id: string) => (targets.results.includes(id) ? base.getReading(id) : null),
        getMatch: async (id: string) => (targets.matches.includes(id) ? base.getMatch(id) : null),
      };
    },
  };
}

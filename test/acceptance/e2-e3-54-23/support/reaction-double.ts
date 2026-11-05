/**
 * 반응을 누르는 widget TC 가 쓰는 반응 요청 대역이다 (테스트 계획 1절 「반응 요청」).
 *
 * - `createReactionDouble` 은 앞 에픽 `createReactionBridge` 를 만들어 전역 `fetch` 에 바로 끼운다.
 *   `POST /api/result-reactions` 가 `handleReactionRequest` 에 닿는다. 처리기를 따로 넘기면 서버 모듈을 불러오지 않는다.
 *   오프라인은 다리의 `offline()` 이 `TypeError("Failed to fetch")` 로 reject 하게 한다. 끝에서 `uninstall()` 로 되돌린다.
 * - `failingWrites` 는 저장소의 쓰기 둘(`saveReaction`·`clearReaction`)만 reject 하게 바꾼 사본이다. 읽기는 원본에 맡긴다.
 *   테스트 계획의 「저장소 오류」 다.
 */

import type { ReactionStore } from "@/server/reactions/reaction-store";

import { createReactionBridge, type ReactionBridgeOptions } from "../../result-expectation-gap/support/reaction-bridge";

export type ReactionDouble = ReturnType<typeof createReactionBridge>;

/**
 * 반응 다리를 만들어 `fetch` 에 끼워 돌려준다.
 * 앞 에픽 다리의 `uninstall()` 은 `vi.unstubAllGlobals()` 라 TC 가 따로 건 다른 전역(`matchMedia` 등)까지 푼다.
 * 그래서 여기서는 `fetch` 와 `navigator.onLine` 만 되돌리는 `uninstall()` 로 바꿔 낸다.
 */
export function createReactionDouble(options: ReactionBridgeOptions): ReactionDouble {
  const bridge = createReactionBridge(options);
  const originalFetch = globalThis.fetch;
  bridge.install();
  return {
    ...bridge,
    uninstall: () => {
      globalThis.fetch = originalFetch;
      Reflect.deleteProperty(navigator, "onLine");
    },
  };
}

/** 저장과 지우기가 `error` 로 reject 하고 읽기는 원본 저장소가 답하는 저장소를 낸다. */
export function failingWrites(store: ReactionStore, error: Error = new Error("db down")): ReactionStore {
  return {
    listReactions: (resultId) => store.listReactions(resultId),
    listReactionRows: () => store.listReactionRows(),
    saveReaction: () => Promise.reject(error),
    clearReaction: () => Promise.reject(error),
  };
}

/**
 * 브라우저에서 GPT 보상형 광고를 띄우는 드라이버다 (ADR-0037 2.4·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 상수와 타입은 실제 값이고 `loadGpt`·`gptRewardedAdDriver` 는 스텁이다. TASK-2 가 채운다.
 */

export const GPT_SCRIPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";

export const AD_READY_TIMEOUT_MS = 8000;

export type RewardedAdOutcome =
  | { kind: "closed_after_grant" }
  | { kind: "closed_early" }
  | { kind: "unavailable"; reason: "no_fill" | "unsupported" };

/** `show` 는 던지지 않는다. */
export interface RewardedAdDriver {
  show(input: { unitPath: string; customData: string }): Promise<RewardedAdOutcome>;
}

/** 스텁이다. script 를 달지 않고 false 를 낸다. */
export async function loadGpt(doc?: Document): Promise<boolean> {
  void doc;
  return false;
}

/** 스텁이다. 늘 `unavailable`(`unsupported`)이다. */
export const gptRewardedAdDriver: RewardedAdDriver = {
  show: async () => ({ kind: "unavailable", reason: "unsupported" }),
};

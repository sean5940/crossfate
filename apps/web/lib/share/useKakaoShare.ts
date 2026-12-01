"use client";

/**
 * 카카오 SDK 를 불러와 초기화하고 공유를 보내는 훅 (ADR-0060 6절).
 * 스텁: 늘 `unavailable` 이고 `send` 는 아무것도 하지 않는다. SDK 적재는 카카오 버튼을 그리는 task 가 채운다.
 */
import type { KakaoShareArgs } from "./kakao";

export type KakaoShareStatus = "pending" | "ready" | "unavailable";

export function useKakaoShare(appKey: string | null): { status: KakaoShareStatus; send: (args: KakaoShareArgs) => void } {
  void appKey;
  return { status: "unavailable", send: () => {} };
}

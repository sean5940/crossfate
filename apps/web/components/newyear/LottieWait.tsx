"use client";

export type LottieWaitState = "static" | "loading" | "playing" | "failed" | "reduced";

/** 결과를 기다리는 그림 자리다(ADR-0077 2.14·6절). 재생기는 이 파일에서만 동적으로 받는다. 아직 받지 않는다. */
export function LottieWait(props: { startAfterMs?: number }) {
  void props;
  return <span />;
}

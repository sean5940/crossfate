"use client";

/**
 * 결과 공유 이미지를 한 번만 그려 저장 버튼과 링크 상자가 함께 쓰게 하는 문맥이다 (ADR-0042 6절).
 * TASK-3 이 채운다. 지금은 공급자가 children 을 그대로 그리고 훅은 빈 그림과 null 을 돌려준다.
 */

import type { JSX, ReactNode } from "react";

import type { ShareImageSpec } from "./share-image";

export function OmikujiShareImageProvider(props: {
  spec: ShareImageSpec;
  children: ReactNode;
  render?: (spec: ShareImageSpec) => Promise<Blob>;
}): JSX.Element {
  return <>{props.children}</>;
}

/** ensure 는 그림을 그려 돌려주고 ready 는 다 그렸으면 그 그림, 아니면 null 이다. */
export function useShareImage(): { ensure(): Promise<Blob>; ready(): Blob | null } {
  return {
    ensure: async () => new Blob([], { type: "image/png" }),
    ready: () => null,
  };
}

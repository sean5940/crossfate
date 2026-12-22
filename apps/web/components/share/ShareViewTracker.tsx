"use client";

/**
 * 공유 묶음이 처음 보일 때 `share_view` 를 한 번 보내는 감싸개다 (ADR-0076 2.6·6절).
 * 지금은 스텁이라 이벤트 없이 자식만 그린다.
 */
import type { JSX, ReactElement } from "react";

import type { ShareSurface } from "@/lib/share/share-marker";

export function ShareViewTracker(props: { surface: ShareSurface; children: ReactElement }): JSX.Element {
  return props.children;
}

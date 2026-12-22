"use client";

/**
 * 공유 묶음이 처음 절반 넘게 보일 때 `share_view` 를 한 번 보내는 감싸개다 (ADR-0076 2.6·6절).
 *
 * 화면이 아니라 공유 상자가 자기 최상위 요소를 스스로 감싼다. 페이지는 서버 컴포넌트라 거기서 만든 요소는
 * 관찰되지 않기 때문이다(`TrackOnFirstView` 머리 주석).
 * 감싸개가 겹치면 바깥 하나만 보낸다. 바깥이 이미 본다는 사실을 context 로 내려보내고 안쪽은 자식만 그린다.
 */
import { createContext, useContext, type JSX, type ReactElement } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import type { ShareSurface } from "@/lib/share/share-marker";

const InsideShareView = createContext(false);

/** 바깥 감싸개가 이미 `share_view` 를 맡았는지다. */
export function useInsideShareView(): boolean {
  return useContext(InsideShareView);
}

export function ShareViewTracker(props: { surface: ShareSurface; children: ReactElement }): JSX.Element {
  const { surface, children } = props;
  if (useInsideShareView()) return children;
  return (
    <InsideShareView.Provider value={true}>
      <TrackOnFirstView event="share_view" params={{ surface }} threshold={0.5}>
        {children}
      </TrackOnFirstView>
    </InsideShareView.Provider>
  );
}

"use client";

/**
 * 결과 공유 이미지를 한 번만 그려 저장 버튼과 링크 상자가 함께 쓰게 하는 문맥이다 (ADR-0042 6절).
 * 처음 `ensure` 때 그리기를 한 번 돌려 Promise 를 붙잡는다. 실패하면 붙잡은 것을 버려 다음 `ensure` 가 다시 그린다.
 */

import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import type { JSX, ReactNode } from "react";

import { brushFont } from "./brush-font";
import { renderShareImage, type ShareImageSpec } from "./share-image";

/** 화면 밖 저장 틀이다. 레이아웃 폭을 차지하지 않는다 (ADR-0050 6절). */
const CAPTURE_HOLDER = "pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden";

interface ShareImageHandle {
  ensure(): Promise<Blob>;
  ready(): Blob | null;
  /** 저장하거나 보낼 파일의 이름이다. 없으면 기본 이름을 쓴다. */
  fileName?: string;
}

const NO_PROVIDER: ShareImageHandle = {
  ensure: () => Promise.reject(new Error("OmikujiShareImageProvider 밖에서 부를 수 없다")),
  ready: () => null,
};

const ShareImageContext = createContext<ShareImageHandle>(NO_PROVIDER);

export function OmikujiShareImageProvider(props: {
  spec: ShareImageSpec;
  children: ReactNode;
  fileName?: string;
  render?: (spec: ShareImageSpec) => Promise<Blob>;
}): JSX.Element {
  const pending = useRef<Promise<Blob> | null>(null);
  const done = useRef<Blob | null>(null);
  const latest = useRef(props);
  const { fileName } = props;
  useEffect(() => {
    latest.current = props;
  });

  const handle = useMemo<ShareImageHandle>(
    () => ({
      ensure() {
        if (pending.current === null) {
          const { spec, render = renderShareImage } = latest.current;
          const attempt = render(spec).then(
            (blob) => {
              done.current = blob;
              return blob;
            },
            (error: unknown) => {
              if (pending.current === attempt) pending.current = null;
              throw error;
            },
          );
          pending.current = attempt;
        }
        return pending.current;
      },
      ready: () => done.current,
      fileName,
    }),
    [fileName],
  );

  // 이미지는 canvas 로 그려 DOM 틀이 없다. 화면 밖 저장 틀은 안이 빈 0×0 상자 하나로 자식 뒤에 둔다(ADR-0050 6절).
  // `renderShareImage` 가 이 틀의 계산된 글꼴에서 붓글씨 family 를 읽으므로 글꼴 클래스와 표지를 함께 둔다.
  return (
    <ShareImageContext.Provider value={handle}>
      {props.children}
      <div aria-hidden="true" data-share-brush="" className={`${CAPTURE_HOLDER} ${brushFont.className}`} />
    </ShareImageContext.Provider>
  );
}

/** ensure 는 그림을 그려 돌려주고 ready 는 다 그렸으면 그 그림, 아니면 null 이다. */
export function useShareImage(): ShareImageHandle {
  return useContext(ShareImageContext);
}

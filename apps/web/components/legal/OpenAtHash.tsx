"use client";

import { type JSX, type ReactNode, useEffect, useRef } from "react";

/**
 * 주소의 `#` 이 이 자리를 가리키면 안의 접힘을 편다. 바뀌는 글을 보러 온 사람이 제목을 한 번 더 누르지 않게 한다.
 * 스크립트가 없으면 접힌 제목까지만 간다.
 */
export function OpenAtHash({ id, children }: { id: string; children: ReactNode }): JSX.Element {
  const at = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const open = () => {
      const details = at.current?.querySelector("details");
      if (details && window.location.hash === `#${id}`) details.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [id]);
  return (
    <div id={id} ref={at}>
      {children}
    </div>
  );
}

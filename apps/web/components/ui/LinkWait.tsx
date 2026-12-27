"use client";

import { useLinkStatus } from "next/link";
import { useEffect, useRef, type JSX, type RefObject } from "react";

/** 이만큼 지나면 다시 누를 수 있다. 연결이 멎으면 요청이 끝나지 않아 다시 눌러야 새로 받는다. */
const HOLD_MS = 8_000;

/**
 * 누른 링크가 새 화면을 받는 동안 다시 눌리지 않게 붙든다. 다시 누르면 처음부터 다시 받고 누름도 한 번 더 센다.
 * CSS 로 막으면 키보드 누름이 새어서 누름을 링크에서 잡는다. 새 탭으로 여는 누름은 막지 않는다.
 * 돌려준 ref 는 링크 안의 요소에 단다.
 */
export function useHeldLink(pending: boolean): RefObject<HTMLSpanElement | null> {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const link = pending ? mark.current?.closest("a") : null;
    if (!link) return;
    const hold = (click: MouseEvent) => {
      if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
      click.preventDefault();
      click.stopPropagation();
    };
    const release = () => link.removeEventListener("click", hold, true);
    link.addEventListener("click", hold, true);
    const timer = setTimeout(release, HOLD_MS);
    return () => {
      clearTimeout(timer);
      release();
    };
  }, [pending]);
  return mark;
}

/**
 * 누른 링크가 새 화면을 받는 동안에만 있는 표지다. 링크 안에 둔다.
 * 문서를 새로 열지 않는 이동은 브라우저가 아무 표시도 하지 않아 눌린 줄 모른다. 누른 모양은 `globals.css` 의 `data-link-wait` 가 그린다.
 */
export function LinkWait(): JSX.Element | null {
  const { pending } = useLinkStatus();
  const mark = useHeldLink(pending);
  return pending ? <span ref={mark} data-link-wait="" aria-hidden="true" /> : null;
}

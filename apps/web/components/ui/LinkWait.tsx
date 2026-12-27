"use client";

import { useLinkStatus } from "next/link";
import type { JSX } from "react";

/**
 * 누른 링크가 새 화면을 받는 동안에만 있는 표지다. 링크 안에 둔다.
 * 문서를 새로 열지 않는 이동은 브라우저가 아무 표시도 하지 않아 눌린 줄 모른다.
 * 누른 모양을 내고 다시 눌리지 않게 하는 일은 `globals.css` 의 `data-link-wait` 가 맡는다.
 */
export function LinkWait(): JSX.Element | null {
  const { pending } = useLinkStatus();
  return pending ? <span data-link-wait="" aria-hidden="true" /> : null;
}

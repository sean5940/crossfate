"use client";

import NextLink from "next/link";
import type { ComponentProps, JSX } from "react";

import { LinkWait } from "./LinkWait";

/** 앱 안에서 옮기는 링크다. 새 화면을 기다리는 동안 눌린 모양을 보인다. `next/link` 를 바로 가져오면 그 모양이 없어 린트가 막는다. */
export function Link({ children, ...link }: ComponentProps<typeof NextLink>): JSX.Element {
  return (
    <NextLink {...link}>
      {children}
      <LinkWait />
    </NextLink>
  );
}

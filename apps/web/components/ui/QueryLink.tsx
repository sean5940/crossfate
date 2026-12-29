"use client";

import { useState, type ComponentProps, type JSX } from "react";
import { flushSync } from "react-dom";

import { Link } from "./Link";

/**
 * 고른 값을 물음표 뒤에 붙여 여는 링크다. 화면 글에는 `page` 만 싣고 손가락·마우스·초점이 닿으면 `params` 까지 붙은 주소가 된다.
 *
 * 색인하지 않는 주소를 화면 글에 걸어 두면 검색 로봇이 하나하나 받아 보고 버린다. `rel="nofollow"` 로는 막지 못했다(Product ADR-0172).
 * 값은 주소로 잇지 않고 따로 받는다. 이은 글을 받으면 서버가 보내는 자료에 그 주소가 남는다. 스크립트가 없거나 아직 붙지 않았으면 고르기 전의 쪽이 열린다.
 */
export function QueryLink({ page, params, children, ...link }: Omit<ComponentProps<typeof Link>, "href" | "prefetch" | "rel"> & { page: string; params: Readonly<Record<string, string>> }): JSX.Element {
  const [touched, setTouched] = useState(false);
  const touch = () => setTouched(true);
  return (
    <Link
      {...link}
      href={touched ? `${page}?${new URLSearchParams(params)}` : page}
      prefetch={false}
      rel="nofollow"
      onPointerEnter={touch}
      onPointerDown={touch}
      onFocus={touch}
      // 화면을 읽어 주는 프로그램은 누르기만 보내기도 한다. 그 누름이 바뀐 주소로 가게 바로 다시 그린다.
      onClickCapture={() => flushSync(touch)}
    >
      {children}
    </Link>
  );
}

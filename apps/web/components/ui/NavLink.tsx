"use client";

import Link, { useLinkStatus } from "next/link";
import { useSyncExternalStore, type ComponentProps, type JSX, type ReactNode } from "react";

import { isPageSettled, onPageSettled } from "@/lib/page-settled";

import { useHeldLink } from "./LinkWait";
import { ACTIVE_PATCH } from "./nav-patch";

/**
 * 메뉴의 링크다. 보던 화면을 다 그린 뒤 가리키는 화면을 통째로 미리 받아 둔다. 받은 것은 5분 동안 쓴다.
 * 서버까지 다녀오는 데 0.2초, 잠든 서버를 깨우면 1초가 걸려서 누른 뒤에 받으면 멈춘 것처럼 보인다.
 * `ahead` 가 거짓이면 미리 받지 않는다. 한 화면에 많은 링크는 이렇게 둔다.
 * 방문 기록이 이 미리 받기를 보고 사람을 센다(`server/landing/follow.ts`). 메뉴가 미리 받기를 그만두면 사람 수가 0 이 된다.
 */
export function NavLink({ ahead = true, ...link }: Omit<ComponentProps<typeof Link>, "prefetch"> & { ahead?: boolean }): JSX.Element {
  const settled = useSyncExternalStore(onPageSettled, isPageSettled, () => false);
  return <Link {...link} prefetch={ahead && settled} />;
}

/** 메뉴 아이콘의 자리다. 다 받기 전에 누르면 새 화면을 기다리는 동안 고른 조각이 먼저 옮겨 온다(`globals.css` 의 `data-nav-pending`). */
export function NavMark({ active, children }: { active: boolean; children: ReactNode }): JSX.Element {
  const { pending } = useLinkStatus();
  const mark = useHeldLink(pending);
  const patch = active ? `${ACTIVE_PATCH} min-[840px]:contents` : pending ? ACTIVE_PATCH : "";
  return (
    <span ref={mark} data-nav-pending={pending ? "" : undefined} className={`flex h-8 w-14 items-center justify-center min-[840px]:w-auto ${patch}`}>
      {children}
    </span>
  );
}

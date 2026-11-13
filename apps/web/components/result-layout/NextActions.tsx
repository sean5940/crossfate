/**
 * 결과 화면 다음 행동 덩어리 (ADR-0029 6절). 서버 컴포넌트다.
 * 「궁합 보러 가기」(화면의 유일한 주 버튼) → 결과 공유 상자 → 그룹 자리 순서다. 공유와 그룹은 주 버튼 꼴을 쓰지 않는다.
 * 고정 구매 막대는 이 덩어리가 화면에 들어오면 숨으므로 페이지가 `id` 를 넘겨 막대의 숨김 기준으로 쓴다.
 */
import Link from "next/link";
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { buttonPrimary } from "@/components/ui";

export interface NextActionsProps {
  matchHref: string;
  matchLabel: string;
  share: JSX.Element;
  group: JSX.Element | null;
  /** 주 버튼 바로 아래 안내 한 줄(궁합 가격 안내). 없으면 그리지 않는다. */
  matchNote?: string;
  /** 고정 구매 막대가 숨김 기준으로 찾는 요소 id 다. */
  id?: string;
}

/** ADR 이 값을 정하지 않아 지금 주 버튼 클래스를 그대로 쓴다. */
export const PRIMARY_BUTTON_CLASS: string = buttonPrimary;

export function NextActions({ matchHref, matchLabel, share, group, matchNote, id }: NextActionsProps): JSX.Element {
  return (
    <section id={id} data-ux-key={epicUxKey("03", "next_actions")} className="mt-14">
      <Link href={matchHref} data-ux-key={epicUxKey("03", "match_button")} className={PRIMARY_BUTTON_CLASS}>
        {matchLabel}
      </Link>
      {matchNote && <p className="mt-3 text-center text-xs text-[var(--color-muted)]">{matchNote}</p>}
      {share}
      {group}
    </section>
  );
}

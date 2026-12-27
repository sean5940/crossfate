/**
 * 결과 화면 다음 행동 덩어리 (ADR-0029 6절). 서버 컴포넌트다.
 * 「궁합 보러 가기」(화면의 유일한 주 버튼) → 결과 공유 상자 → 그룹 자리 순서다. 공유와 그룹은 주 버튼 꼴을 쓰지 않는다.
 */
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { KR_CAPTION, KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";

export interface NextActionsProps {
  matchHref: string;
  matchLabel: string;
  share: JSX.Element;
  group: JSX.Element | null;
  /** 주 버튼 바로 아래 안내 한 줄(궁합 가격 안내). 없으면 그리지 않는다. */
  matchNote?: string;
}

/** 이 덩어리의 주 버튼 클래스다. 인수 시험이 주 버튼이 하나인지 셀 때도 읽는다. */
export const PRIMARY_BUTTON_CLASS: string = KR_PRIMARY_BUTTON;

export function NextActions({ matchHref, matchLabel, share, group, matchNote }: NextActionsProps): JSX.Element {
  return (
    <section data-ux-key={epicUxKey("03", "next_actions")} className="mt-10">
      <Link
        href={matchHref}
        data-ui="button-primary"
        data-ux-key={epicUxKey("03", "match_button")}
        className={PRIMARY_BUTTON_CLASS}
      >
        {matchLabel}
      </Link>
      {matchNote && <p className={`${KR_CAPTION} mt-3 mb-6 text-center text-(--kr-text-muted)`}>{matchNote}</p>}
      <PatchGrid columns={1} className={matchNote ? undefined : "mt-6"}>
        {share}
        {group && <Patch tone="kr-saemosi">{group}</Patch>}
      </PatchGrid>
    </section>
  );
}

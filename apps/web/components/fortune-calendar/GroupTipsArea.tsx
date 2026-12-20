"use client";

/**
 * 고른 지난해 요령 자리(07)다 (ADR-0007 6절 `GroupTipsArea`).
 * `view.kind` 가 `not_bought` 면 머리말·소개·구매 링크, `pre_open` 이면 머리말과 열기 전 표시(`PreOpenBlock`), `opened` 면 머리말과 동료마다 요령 줄, `all_left` 면 동료가 떠났다는 문구만 그린다.
 * 열어보기가 성공하면 같은 자리를 요령 줄로 바꾼다. 이때 `axesOpen` 이 거짓이면 축 부분도 열렸을 것이므로 `router.refresh()` 로 같은 주소를 다시 그린다.
 * 구매 링크는 `buyHref` 를 받았을 때만 그린다. 결제 확인 문구는 사지 않은 해가 아닐 때 `showPaidNotice` 로 둔다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { card } from "../ui";
import { useRouter } from "next/navigation";
import { useState, type JSX } from "react";

import type { GroupDeepBody, GroupTipMember } from "@/server/groups/group-deep-content";
import type { GroupTipsView } from "@/server/groups/group-deep-view";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import { GROUP_PAGE_MESSAGES_KO } from "./group-messages";
import type { GroupPageMessages } from "./group-messages";
import type { PeriodDeepMessages } from "./messages";
import { PaidNotice } from "./PaidNotice";
import { PreOpenBlock } from "./PreOpenBlock";
import { fcKeyAttr } from "./ux-key";

export interface GroupTipsAreaProps {
  groupId: string;
  viewerResultId: string;
  year: number;
  view: GroupTipsView | { kind: "all_left" };
  axesOpen: boolean;
  /** 생략하면 한국어 상수를 쓴다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 생략한다. */
  messages?: GroupPageMessages;
  deepMessages: Omit<PeriodDeepMessages, "pastItem">;
  showPaidNotice?: boolean;
  /** 사지 않은 해의 구매 링크다. 없으면 구매 링크를 그리지 않는다. */
  buyHref?: string;
}

interface OpenedGroupDeep {
  body: { product: "group-deep"; body: GroupDeepBody };
}

export function GroupTipsArea(props: GroupTipsAreaProps): JSX.Element {
  const { view, deepMessages } = props;
  const messages = props.messages ?? GROUP_PAGE_MESSAGES_KO;
  const router = useRouter();
  const [openedTips, setOpenedTips] = useState<readonly GroupTipMember[] | null>(null);

  function handleOpened(response: OpenedGroupDeep) {
    setOpenedTips(response.body.body.members.map(({ memberNo, workTip }) => ({ memberNo, workTip })));
    if (!props.axesOpen) router.refresh();
  }

  if (view.kind === "all_left") {
    return (
      <p className="mt-6 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "all_left_notice")}>
        {messages.allLeft}
      </p>
    );
  }

  const tips = view.kind === "opened" ? view.tips : openedTips;

  return (
    <section className="mt-8" {...fcKeyAttr("07", "tips_area")}>
      <h3 className="font-display text-xl font-bold break-keep" {...fcKeyAttr("07", "tips_title")}>
        {messages.tipsTitle(view.year)}
      </h3>
      {props.showPaidNotice && view.kind !== "not_bought" ? <PaidNotice screen="07" text={deepMessages.paidNotice} /> : null}
      {view.kind === "not_bought" ? (
        <>
          <p className="mt-3 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "tips_intro")}>
            {messages.tipsIntro(view.year)}
          </p>
          {/* 무료 열기 동안은 구매 링크를 그리지 않는다(ADR-0069 2.8). */}
          {props.buyHref !== undefined && !isFreeOpen() ? (
            <a
              href={props.buyHref}
              className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)]"
              {...fcKeyAttr("07", "buy_button")}
            >
              {deepMessages.notBought.buyButton}
            </a>
          ) : null}
        </>
      ) : tips !== null ? (
        <ul className="mt-4 space-y-3">
          {tips.map((tip) => (
            <li key={tip.memberNo} className={`${card} p-5`} {...fcKeyAttr("07", "tip_member")}>
              <p className="font-display text-lg font-bold" {...fcKeyAttr("07", "tip_member_label")}>
                {messages.memberLabel(tip.memberNo)}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-line break-keep" {...fcKeyAttr("07", "work_tips")}>
                {tip.workTip}
              </p>
            </li>
          ))}
        </ul>
      ) : view.kind === "pre_open" ? (
        <PreOpenBlock<OpenedGroupDeep>
          screen="07"
          product="group-deep"
          toc={view.toc}
          messages={deepMessages.preOpen}
          request={{ product: "group-deep", subjectId: props.groupId, periodKey: String(view.year), viewerResultId: props.viewerResultId }}
          onOpened={handleOpened}
        />
      ) : null}
    </section>
  );
}

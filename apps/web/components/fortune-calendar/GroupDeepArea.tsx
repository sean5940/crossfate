"use client";

/**
 * 그룹 페이지 내 기준 그룹 상세 자리(07)다 (ADR-0007 6절 `GroupDeepArea`).
 * 컨테이너 `deep_area` 안에 제목(`deep_title`)을 두고, 그 뒤는 `view.kind` 로 갈린다.
 * 사지 않음이면 `NotBoughtBlock`, 열기 전이면 `PreOpenBlock`, 축 부분이 열렸으면 동료마다 축 점수·풀이 카드와 지금 해 요령 부분(`GroupTipsArea`), 동료가 모두 떠났으면 그 문구다.
 * 결제 복귀 요청이면 제목 바로 뒤에 결제 확인 문구를 둔다(사지 않음에는 없다).
 * 열기 전 자리에서 열어보기가 성공하면 같은 자리를 축 카드와 요령 줄로 바꾸고 첫 동료 표시에 초점을 준다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useState, type JSX } from "react";

import type { GroupAxisMember, GroupDeepBody } from "@/server/groups/group-deep-content";
import type { GroupDeepView } from "@/server/groups/group-deep-view";

import { GROUP_PAGE_MESSAGES_KO } from "./group-messages";
import type { GroupPageMessages } from "./group-messages";
import { GroupTipsArea } from "./GroupTipsArea";
import type { PeriodDeepMessages } from "./messages";
import { NotBoughtBlock } from "./NotBoughtBlock";
import { PaidNotice } from "./PaidNotice";
import { PreOpenBlock } from "./PreOpenBlock";
import { fcKeyAttr } from "./ux-key";

export interface GroupDeepAreaProps {
  groupId: string;
  viewerResultId: string;
  view: GroupDeepView;
  /** 생략하면 한국어 상수를 쓴다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 생략한다. */
  messages?: GroupPageMessages;
  deepMessages: Omit<PeriodDeepMessages, "pastItem">;
  buyHref: string;
  showPaidNotice?: boolean;
}

interface OpenedGroupDeep {
  body: { product: "group-deep"; body: GroupDeepBody };
}

// 모듈 수준에 하나만 두어야 다시 그릴 때 초점이 당겨지지 않는다.
function focusElement(element: HTMLElement | null) {
  element?.focus();
}

function AxisCards(props: { members: readonly GroupAxisMember[]; messages: GroupPageMessages; focusFirst?: boolean }) {
  return (
    <ul className="mt-4 space-y-3">
      {props.members.map((member, index) => (
        <li
          key={member.memberNo}
          className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
          {...fcKeyAttr("07", "deep_member")}
        >
          <p
            ref={props.focusFirst && index === 0 ? focusElement : undefined}
            tabIndex={-1}
            className="font-display text-lg font-bold"
            {...fcKeyAttr("07", "deep_member_label")}
          >
            {props.messages.memberLabel(member.memberNo)}
          </p>
          {member.axes.map((axis) => (
            <div key={axis.id} className="mt-3">
              <p className="text-[15px] font-semibold" {...fcKeyAttr("07", "axis_score")}>
                {props.messages.axisLine(axis.label, axis.score)}
              </p>
              <p className="mt-1 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "axis_reading")}>
                {axis.reading}
              </p>
            </div>
          ))}
        </li>
      ))}
    </ul>
  );
}

export function GroupDeepArea(props: GroupDeepAreaProps): JSX.Element {
  const { view, deepMessages } = props;
  const messages = props.messages ?? GROUP_PAGE_MESSAGES_KO;
  const [opened, setOpened] = useState<{ year: number; body: GroupDeepBody } | null>(null);

  function handleOpened(response: OpenedGroupDeep) {
    setOpened({ year: response.body.body.year, body: response.body.body });
  }

  return (
    <section className="mt-12" {...fcKeyAttr("07", "deep_area")}>
      <h2 className="font-display text-2xl font-bold break-keep" {...fcKeyAttr("07", "deep_title")}>
        {messages.deepTitle}
      </h2>
      {props.showPaidNotice && view.kind !== "not_bought" ? <PaidNotice screen="07" text={deepMessages.paidNotice} /> : null}
      {view.kind === "not_bought" ? (
        <NotBoughtBlock screen="07" messages={{ ...deepMessages.notBought, contents: view.contents }} buyHref={props.buyHref} />
      ) : view.kind === "all_left" ? (
        <p className="mt-4 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("07", "all_left_notice")}>
          {messages.allLeft}
        </p>
      ) : view.kind === "axes_open" ? (
        <>
          <AxisCards members={view.axes} messages={messages} />
          <GroupTipsArea
            groupId={props.groupId}
            viewerResultId={props.viewerResultId}
            year={view.current.year}
            view={view.current}
            axesOpen
            messages={messages}
            deepMessages={deepMessages}
            buyHref={props.buyHref}
          />
        </>
      ) : opened !== null ? (
        <>
          <AxisCards members={opened.body.members} messages={messages} focusFirst />
          <GroupTipsArea
            groupId={props.groupId}
            viewerResultId={props.viewerResultId}
            year={opened.year}
            view={{ kind: "opened", year: opened.year, tips: opened.body.members }}
            axesOpen
            messages={messages}
            deepMessages={deepMessages}
          />
        </>
      ) : (
        <PreOpenBlock<OpenedGroupDeep>
          screen="07"
          product="group-deep"
          toc={view.toc}
          messages={deepMessages.preOpen}
          request={{ product: "group-deep", subjectId: props.groupId, periodKey: String(view.year), viewerResultId: props.viewerResultId }}
          onOpened={handleOpened}
        />
      )}
    </section>
  );
}

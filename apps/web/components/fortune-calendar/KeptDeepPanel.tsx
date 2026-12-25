"use client";

/**
 * 결과 페이지 남은 판(09)이다 (ADR-0007 6절 `KeptDeepPanel`).
 * 컨테이너 `kept_area` 안에 제목(산 해)·그룹 줄(만든 날짜와 지워진 그룹 또는 내가 나온 그룹)·까닭 문장을 두고, 그 뒤는 `panel.state.kind` 로 갈린다.
 * 열기 전이면 `PreOpenBlock`, 연 판이면 동료마다 축 점수·풀이·요령 카드, 동료가 모두 떠났으면 그 문구다. 결제 복귀 요청이면 제목 바로 뒤에 결제 확인 문구를 둔다.
 * 열어보기가 성공하면 같은 자리를 카드로 바꾸고 첫 동료 표시에 초점을 준다. 요청에는 이 결과의 번호(`resultId`)를 `viewerResultId` 로 싣는다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useState, type JSX } from "react";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";
import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";
import type { GroupDeepBody, GroupDeepMemberContent } from "@/server/groups/group-deep-content";
import type { KeptDeepPanelView } from "@/server/groups/kept-view";

import { AREA_CLASS, AREA_TITLE_CLASS, ROW_CLASS, ROW_TITLE_CLASS } from "./area-style";
import { keptPanelMessages } from "./group-messages";
import type { KeptPanelMessages } from "./group-messages";
import type { PeriodDeepMessages } from "./messages";
import { PaidNotice } from "./PaidNotice";
import { PreOpenBlock } from "./PreOpenBlock";
import { fcKeyAttr } from "./ux-key";

export interface KeptDeepPanelProps {
  resultId: string;
  panel: KeptDeepPanelView;
  /** 화면 언어의 문구 자료(`fortuneScreens(locale)`)다. 생략하면 한국어다. */
  copy?: FortuneScreens;
  /** 생략하면 `copy` 로 만든다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 `copy` 를 넘긴다. */
  messages?: KeptPanelMessages;
  /** 열기 문구가 없으면(한국어 밖) 열기 전 판을 그리지 않는다. 서버(`kept-view.ts`)도 그 판을 보내지 않는다. */
  deepMessages: Omit<PeriodDeepMessages, "pastItem">;
  showPaidNotice?: boolean;
}

interface OpenedGroupDeep {
  body: { product: "group-deep"; body: GroupDeepBody };
}

// 모듈 수준에 하나만 두어야 다시 그릴 때 초점이 당겨지지 않는다.
function focusElement(element: HTMLElement | null) {
  element?.focus();
}

function MemberCards(props: { members: readonly GroupDeepMemberContent[]; messages: KeptPanelMessages; focusFirst?: boolean }) {
  return (
    <ul>
      {props.members.map((member, index) => (
        <li key={member.memberNo} className={ROW_CLASS} {...fcKeyAttr("09", "deep_member")}>
          <p
            ref={props.focusFirst && index === 0 ? focusElement : undefined}
            tabIndex={-1}
            className={ROW_TITLE_CLASS}
            {...fcKeyAttr("09", "deep_member_label")}
          >
            {props.messages.memberLabel(member.memberNo)}
          </p>
          {member.axes.map((axis) => (
            <div key={axis.id} className="mt-3">
              <p className={KR_LABEL} {...fcKeyAttr("09", "axis_score")}>
                {props.messages.axisLine(axis.label, axis.score)}
              </p>
              {/* 저장된 한국어 문장을 다른 언어로 되찾지 못하면 빈 글이 온다. 그때는 점수만 보인다. */}
              {axis.reading !== "" && (
                <p className={`${KR_BODY} mt-1 break-keep`} {...fcKeyAttr("09", "axis_reading")}>
                  {axis.reading}
                </p>
              )}
            </div>
          ))}
          {member.workTip !== "" && (
            <p className={`${KR_BODY} mt-3 whitespace-pre-line break-keep`}{...fcKeyAttr("09", "work_tips")}>
              {member.workTip}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function KeptDeepPanel(props: KeptDeepPanelProps): JSX.Element | null {
  const { panel } = props;
  const { preOpen, paidNotice } = props.deepMessages;
  const messages = props.messages ?? keptPanelMessages(props.copy);
  const [openedMembers, setOpenedMembers] = useState<readonly GroupDeepMemberContent[] | null>(null);
  const { state } = panel;

  function handleOpened(response: OpenedGroupDeep) {
    setOpenedMembers(response.body.body.members);
  }

  if (state.kind === "pre_open" && preOpen === undefined) return null;

  return (
    <section className={AREA_CLASS} {...fcKeyAttr("09", "kept_area")}>
      <h2 className={AREA_TITLE_CLASS} {...fcKeyAttr("09", "kept_title")}>
        {messages.title(panel.year)}
      </h2>
      <p className={`${KR_LABEL} mt-2 text-(--kr-text-muted)`} {...fcKeyAttr("09", "kept_group")}>
        {messages.groupLine(panel.groupCreatedAt, panel.reason)}
      </p>
      <p className={`${KR_BODY} mt-2 break-keep`}{...fcKeyAttr("09", "kept_notice")}>
        {messages.reasonNotice(panel.reason)}
      </p>
      {props.showPaidNotice && paidNotice !== undefined ? <PaidNotice screen="09" text={paidNotice} /> : null}
      {state.kind === "all_left" ? (
        <p className={`${KR_BODY} mt-4 break-keep`} {...fcKeyAttr("09", "all_left_notice")}>
          {messages.allLeft}
        </p>
      ) : state.kind === "opened" ? (
        <MemberCards members={state.members} messages={messages} />
      ) : openedMembers !== null ? (
        <MemberCards members={openedMembers} messages={messages} focusFirst />
      ) : preOpen === undefined ? null : (
        <PreOpenBlock<OpenedGroupDeep>
          screen="09"
          product="group-deep"
          toc={state.toc}
          messages={preOpen}
          request={{ product: "group-deep", subjectId: panel.groupId, periodKey: String(panel.year), viewerResultId: props.resultId }}
          onOpened={handleOpened}
        />
      )}
    </section>
  );
}

/**
 * 초대 화면 본문 (ADR-0029 6절). 서버 컴포넌트다.
 * 받은 사람은 제목 → 리드 → 폼 → 「궁합을 이렇게 봐요」 순이고 보낼 링크 상자가 없다.
 * 초대를 만든 사람은 제목 → 리드 → 보낼 링크 상자 → 모인 궁합 → 「궁합을 이렇게 봐요」 → 폼 순이다.
 * 그려지면 `invite_view` 를 역할과 함께 한 번 보낸다. 문구는 `i18n/epic-20261104-forms.json` 에서 읽는다.
 */
import type { JSX, ReactNode } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { copyLocaleOf, type AppLocale } from "@/i18n/config";
import formsDictionary from "@/i18n/epic-20261104-forms.json";
import { localeClientCopy } from "@/i18n/locale-client";
import { localeScreens } from "@/i18n/locale-screens";
import { getMessages } from "@/i18n/messages";
import type { InviteRole } from "@/server/invite/invite-role";

export interface InvitePageBodyProps {
  role: InviteRole;
  title: string;
  lead: ReactNode;
  /** 전에 넣은 생년월일로 바로 보는 단추다. 이 브라우저에서 결과를 만든 적이 있는 받은 사람에게만 있다. */
  oneTap?: JSX.Element | null;
  /** 리드 아래에 덧붙이는 한 줄이다. 카카오톡 안에서 연 사람에게만 있다. */
  leadLink?: JSX.Element | null;
  form: JSX.Element;
  howTo: JSX.Element;
  sendLinkBox: JSX.Element | null;
  /** 모인 궁합이다. 만든 사람에게만 있고 목록을 읽지 못했으면 없다. */
  board?: JSX.Element | null;
}

/**
 * 낮은 휴대폰에서 줄일 만큼이다. 화면이 740 보다 낮은 만큼, 많아도 72 까지다. 여백만 이 값에서 제 몫을 빼고 글자와 칸의 크기는 그대로다.
 * 글이 긴 영어판에서도 처음 온 사람의 화면에 생년월일 칸이 보이게 하려는 것이다.
 */
const SQUEEZE = "max-[840px]:supports-[height:1svh]:[--invite-squeeze:clamp(0px,calc(740px-100svh),72px)]";

/** 폼 조각의 위 여백과 폼 안 줄 간격이다. 페이지가 폼 조각에 건다. */
export const INVITE_FORM_PATCH =
  "pt-[calc(20px-var(--invite-squeeze,0px)*.15)] [&_form>*:not(:last-child)]:mb-[calc(24px-var(--invite-squeeze,0px)*.17)]";

export function InvitePageBody({ role, title, lead, oneTap, leadLink, form, howTo, sendLinkBox, board }: InvitePageBodyProps): JSX.Element {
  return (
    <div className={`${SQUEEZE} max-w-2xl pt-[calc(16px-var(--invite-squeeze,0px)*.2)]`}>
      <TrackOnMount event="invite_view" params={{ role }} />
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi" weave className="py-[calc(20px-var(--invite-squeeze,0px)*.15)]">
          <h1 className={`${KR_HEADLINE} [overflow-wrap:anywhere]`}>{title}</h1>
          <p className={`mt-2 ${KR_BODY} text-(--kr-text-muted)`}>{lead}</p>
          {oneTap}
          {leadLink}
        </Patch>
        {role === "owner" ? (
          <>
            {sendLinkBox}
            {board}
            {howTo}
            {form}
          </>
        ) : (
          <>
            {form}
            {howTo}
          </>
        )}
      </PatchGrid>
    </div>
  );
}

export interface InviteFormMessages {
  titleGuest: string;
  titleOwner: string;
  submit: string;
  loading: string;
}

/**
 * 제출 버튼 이름은 새 사전 키를 만들지 않고 지금 초대 화면 문구(`ui.invite.submit`)에서 읽는다.
 */
export function getInviteFormMessages(locale: AppLocale): InviteFormMessages {
  const base = formsDictionary[copyLocaleOf(locale)].invite;
  const invite = { ...base, ...localeScreens(locale)?.invite };
  return {
    titleGuest: invite.formTitleGuest,
    titleOwner: invite.formTitleOwner,
    submit: getMessages(locale).ui.invite.submit,
    loading: localeClientCopy(locale)?.inviteLoading ?? base.loading,
  };
}

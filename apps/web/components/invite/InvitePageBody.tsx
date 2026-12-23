/**
 * 초대 화면 본문 (ADR-0029 6절). 서버 컴포넌트다.
 * 받은 사람은 제목 → 리드 → 폼 → 「궁합을 이렇게 봐요」 순이고 보낼 링크 상자가 없다.
 * 초대를 만든 사람은 제목 → 리드 → 보낼 링크 상자 → 「궁합을 이렇게 봐요」 → 폼 순이다.
 * 그려지면 `invite_view` 를 역할과 함께 한 번 보낸다. 문구는 `i18n/epic-20261104-forms.json` 에서 읽는다.
 */
import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import formsDictionary from "@/i18n/epic-20261104-forms.json";
import { getMessages } from "@/i18n/messages";
import type { InviteRole } from "@/server/invite/invite-role";

export interface InvitePageBodyProps {
  role: InviteRole;
  title: string;
  lead: string;
  form: JSX.Element;
  howTo: JSX.Element;
  sendLinkBox: JSX.Element | null;
}

export function InvitePageBody({ role, title, lead, form, howTo, sendLinkBox }: InvitePageBodyProps): JSX.Element {
  return (
    <div className="max-w-2xl pt-4">
      <TrackOnMount event="invite_view" params={{ role }} />
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi" weave>
          <h1 className={KR_HEADLINE}>{title}</h1>
          <p className={`mt-2 ${KR_BODY} text-(--kr-text-muted)`}>{lead}</p>
        </Patch>
        {role === "owner" ? (
          <>
            {sendLinkBox}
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

type FormsDictionaryLocale = (typeof formsDictionary)["ko"];

const FORMS_DICTIONARY: Readonly<Record<string, FormsDictionaryLocale>> = formsDictionary;

/**
 * 사전에 없는 로캘은 한국어 문구를 돌려준다.
 * 제출 버튼 이름은 새 사전 키를 만들지 않고 지금 초대 화면 문구(`ui.invite.submit`)에서 읽는다.
 */
export function getInviteFormMessages(locale: AppLocale): InviteFormMessages {
  const messages = Object.hasOwn(FORMS_DICTIONARY, locale) ? FORMS_DICTIONARY[locale] : undefined;
  const invite = (messages ?? formsDictionary.ko).invite;
  return {
    titleGuest: invite.formTitleGuest,
    titleOwner: invite.formTitleOwner,
    submit: getMessages(locale).ui.invite.submit,
    loading: invite.loading,
  };
}

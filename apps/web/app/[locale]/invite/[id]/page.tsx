import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { createMatch } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { PrivacyNotice, PrivacySummary, formUxKey, getFormPrivacyMessages, privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { InviteFormClient } from "@/components/invite/InviteFormClient";
import { INVITE_FORM_PATCH, InvitePageBody, getInviteFormMessages } from "@/components/invite/InvitePageBody";
import { SendLinkBox } from "@/components/invite/SendLinkBox";
import { InviteLink } from "@/components/InviteLink";
import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { rich } from "@/i18n/rich";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { asAppLocale } from "@/lib/start-intent";
import { getReading } from "@/lib/store";
import { requestOrigin } from "@/lib/typeArt";
import { minAgeFor } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { getInviteRoleCheck } from "@/server/invite/invite-role";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  // 메신저 미리보기 카드의 글이다. 저장소를 읽지 않아 초대한 사람의 닉네임이 실리지 않는다.
  return { title: ui.invite.metaTitle, description: ui.invite.metaDescription, robots: { index: false, follow: false } };
}

/**
 * 초대 화면.
 *
 * 초대한 사람은 여기서 링크를 복사해 보내고, 초대받은 사람은 같은 주소에서
 * 자기 생일만 넣으면 된다. 가입은 어느 쪽도 필요 없다.
 */
export default async function InvitePage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.invite;
  const { id } = await params;
  const country = await visitorCountry(locale);
  const inviter = await getReading(id);
  if (!inviter) notFound();
  // 초대 주소의 아이디가 곧 초대한 사람의 결과 아이디다. 그 결과의 소유 쿠키가 있으면 만든 사람이다.
  const role = await getInviteRoleCheck().roleOf({ inviteId: id, inviterResultId: id }, await readRequestCookieHeader());

  const who = inviter.nickname
    ? fmt(t.whoNamed, { name: inviter.nickname })
    : t.whoDefault;

  const app = asAppLocale(locale);
  const privacy = getFormPrivacyMessages(app ?? "en");
  const consentCopy = birthConsentCopy(locale);
  const formMessages = getInviteFormMessages(app ?? "en");
  // 기준 나이는 요청마다 읽는다. 위 `visitorCountry` 가 요청 헤더를 읽어 이 페이지는 요청 때 그린다.
  const minAge = minAgeFor(locale, getAgeGateConfig());

  // 궁합 판단의 기준을 미리 밝혀둔다. 이걸 모르면 결과가 자의적으로 보인다.
  const howTo = (
    <Patch tone="kr-yeonssuk">
      <p className="text-[16px] leading-[26px] font-bold">{t.howTitle}</p>
      <ul className={`mt-3 space-y-2 ${KR_BODY}`}>
        {t.howItems.map((item) => (
          <li key={item}>
            {rich(item, {
              b: (c) => <span className="font-bold">{c}</span>,
            })}
          </li>
        ))}
      </ul>
      <p className={`mt-3 ${KR_CAPTION}`}>{t.howNote}</p>
    </Patch>
  );

  // 옛 Key 는 한 요소에 둘을 달 수 없어 폼을 감싼 div 에 둔다. 새 Key 는 form 자체에 단다.
  const form = (
    <Patch tone="kr-saemosi" uxKey={uxKeyGL("03", "partner_form")} className={INVITE_FORM_PATCH}>
      <InviteFormClient role={role} submit={createMatch}>
        <BirthForm
          submitLabel={formMessages.submit}
          defaultCountry={country}
          inviterId={id}
          // 받은 사람은 자기 이름을 넣으므로 생년월일 화면과 같은 「닉네임」 이다.
          nicknameLabel={role === "owner" ? t.partnerNickname : undefined}
          minAge={minAge}
          underAgeNotice={minAge === null ? undefined : underAgeNoticeText(minAge, ui.errors)}
          uxKeys={{
            form: formUxKey("06", "invite_form"),
            field: formUxKey("06", "birth_field"),
            date: uxKeyGL("03", "partner_birth_input"),
            submit: formUxKey("06", "submit_button"),
            submitText: uxKeyGL("03", "partner_submit"),
            error: uxKeyGL("03", "partner_error"),
          }}
          heading={
            <h2 data-ux-key={formUxKey("06", "form_title")} className={KR_BRAND}>
              {role === "owner" ? formMessages.titleOwner : formMessages.titleGuest}
            </h2>
          }
          // 받는 항목과 목적과 보관 기간과 해외 보관 사실을 넣기 전에 알린다.
          summary={
            <PrivacySummary
              screen="06"
              text={privacy.summary}
              linkLabel={privacy.policyLink}
              href={privacyPolicyHref(app ?? "en")}
            />
          }
          notice={<PrivacyNotice screen="06" text={ui.birth.privacyNote} />}
          consent={consentCopy && { copy: consentCopy, policyHref: privacyPolicyHref(app ?? "en") }}
        />
      </InviteFormClient>
    </Patch>
  );

  // 보낼 링크 상자는 초대를 만든 브라우저에만 그린다. 주소 표시는 서버가 만들고 복사·공유는 `InviteLink` 가 브라우저 주소로 한다.
  const sendLinkBox =
    role === "owner" ? (
      <SendLinkBox title={ui.inviteLink.title} url={`${await requestOrigin()}${publicPath(locale, `/invite/${id}`)}`}>
        <InviteLink readingId={id} />
      </SendLinkBox>
    ) : null;

  return (
    <PageFrame locale={locale} pathname={`/invite/${id}`}>
      <InvitePageBody
        role={role}
        // 닉네임이 없으면 "상대"라 "상대과의"가 되지 않게 틀이 받침을 본다.
        title={fmt(t.title, { who })}
        // 결과 링크를 보내는 쪽은 받은 사람이다. 만든 사람에게는 돌려받으라고 말한다.
        lead={role === "owner" ? t.ownerLead : t.lead}
        form={form}
        howTo={howTo}
        sendLinkBox={sendLinkBox}
      />
    </PageFrame>
  );
}

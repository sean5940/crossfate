import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { createMatch, matchWithMine } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { PrivacyNotice, PrivacySummary, formUxKey, getFormPrivacyMessages, privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { BoardPeople, BoardSlots } from "@/components/invite/FriendBoard";
import { InviteFormClient } from "@/components/invite/InviteFormClient";
import { INVITE_FORM_PATCH, InvitePageBody, getInviteFormMessages } from "@/components/invite/InvitePageBody";
import { OneTapMatch } from "@/components/invite/OneTapMatch";
import { RefreshOnReturn } from "@/components/invite/RefreshOnReturn";
import { SendLinkBox } from "@/components/invite/SendLinkBox";
import { friendBoardUxKey } from "@/components/invite/ux-key";
import { InviteLink } from "@/components/InviteLink";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy, sendCopyOf, type FriendBoardCopy } from "@/i18n/friend-board";
import { publicPath } from "@/i18n/public-path";
import { rich } from "@/i18n/rich";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { kakaoOpenUrl, lunarDevice } from "@/lib/lunar/device";
import { asAppLocale } from "@/lib/start-intent";
import { cleanNickname } from "@/lib/nickname";
import { getReading } from "@/lib/store";
import { requestOrigin } from "@/lib/typeArt";
import { minAgeFor } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { loadFriendBoard, type FriendBoard } from "@/server/invite/friend-board";
import { getInviteRoleCheck } from "@/server/invite/invite-role";
import { inviteShareImage, kakaoKeyFor } from "@/server/invite/invite-send";
import { loadOneTapPeople } from "@/server/invite/one-tap";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { shareCardMetadata } from "@/server/seo/share-card";
import { inviteShareCard } from "@/server/seo/share-cards";

const OPEN_OUTSIDE_CLASS = `${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`;

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const { id } = await params;
  // 만든 사람의 화면 제목은 친구를 부르는 글이 아니다. 화면 낭독기는 화면이 바뀔 때 이 제목을 읽는다.
  const role = await getInviteRoleCheck().roleOf({ inviteId: id, inviterResultId: id }, await readRequestCookieHeader());
  // 메신저 미리보기 카드의 글과 그림이다. 저장소를 읽지 않아 초대한 사람의 닉네임과 유형이 실리지 않는다.
  return {
    title: role === "owner" ? friendBoardCopy(locale).title : ui.invite.metaTitle,
    description: ui.invite.metaDescription,
    robots: { index: false, follow: false },
    ...shareCardMetadata(inviteShareCard(locale), locale),
  };
}

/**
 * 초대 화면.
 *
 * 초대한 사람은 여기서 링크 하나를 여러 친구에게 보내고 친구가 생일을 넣을 때마다 장면마다 누구와 잘 맞는지 본다.
 * 초대받은 사람은 같은 주소에서 자기 생일만 넣으면 된다. 가입은 어느 쪽도 필요 없다.
 */
export default async function InvitePage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.invite;
  const { id } = await params;
  const country = await visitorCountry(locale);
  const inviter = await getReading(id);
  if (!inviter) notFound();
  // 초대 주소의 아이디가 곧 초대한 사람의 결과 아이디다. 그 결과의 소유 쿠키가 있으면 만든 사람이다.
  const cookieHeader = await readRequestCookieHeader();
  const role = await getInviteRoleCheck().roleOf({ inviteId: id, inviterResultId: id }, cookieHeader);
  const oneTapPeople = role === "owner" ? [] : await loadOneTapPeople(inviter, locale, cookieHeader);

  const boardCopy = friendBoardCopy(locale);
  // 받은 사람의 화면에서는 읽지 않는다. 누가 몇 명 봤는지는 만든 사람만 안다.
  const board =
    role === "owner" ? await loadFriendBoard(inviter, { locale, someone: boardCopy.someone, inviter: boardCopy.inviter }) : null;
  // 카카오톡 안의 브라우저는 소유 쿠키를 따로 쓴다. 만든 사람도 거기서는 받은 사람으로 보여 바깥 브라우저로 가는 길을 둔다.
  const inKakao = lunarDevice((await headers()).get("user-agent") ?? "") === "kakao";
  const inviteUrl = async (readingId: string) => `${await requestOrigin()}${publicPath(locale, `/invite/${readingId}`)}`;
  const openOutside = async (readingId: string) => (
    <a href={kakaoOpenUrl(await inviteUrl(readingId))} data-ux-key={friendBoardUxKey("01", "open_outside")} className={OPEN_OUTSIDE_CLASS}>
      {boardCopy.openOutside}
    </a>
  );

  const inviterName = cleanNickname(inviter.nickname);
  const who = inviterName ? fmt(t.whoNamed, { name: inviterName }) : t.whoDefault;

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
          // 만든 사람에게는 보내기가, 전에 넣은 사람에게는 바로 보기가 먼저라 그 단추만 채운다.
          submitVariant={role === "owner" || oneTapPeople.length > 0 ? "secondary" : "primary"}
          defaultCountry={country}
          inviterId={id}
          // 받은 사람은 자기 이름을 넣으므로 생년월일 화면과 같은 「닉네임」 이다.
          nicknameLabel={role === "owner" ? t.partnerNickname : undefined}
          nicknameHint={role === "owner" ? undefined : boardCopy.nicknameHint}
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
          notice={<PrivacyNotice screen="06" text={role === "owner" ? boardCopy.ownerNotice : boardCopy.guestNotice} />}
          consent={consentCopy && { copy: consentCopy, policyHref: privacyPolicyHref(app ?? "en") }}
        />
      </InviteFormClient>
    </Patch>
  );

  // 보낼 링크 상자는 초대를 만든 브라우저에만 그린다. 주소 표시는 서버가 만들고 복사·공유는 `InviteLink` 가 브라우저 주소로 한다.
  // 내 링크를 시험한 브라우저면 친구들이 모인 처음 링크를 보낸다. 모인 사람이 이 브라우저에 보인다는 안내는 그때 맞지 않는다.
  const elsewhere = board?.elsewhere ?? null;
  const sendId = elsewhere ?? id;
  const sendLinkBox =
    role === "owner" ? (
      <SendLinkBox title={ui.inviteLink.title} url={await inviteUrl(sendId)} note={elsewhere === null ? boardCopy.sendNote : undefined}>
        <InviteLink readingId={sendId} copy={sendCopyOf(boardCopy)} image={inviteShareImage(locale)} kakaoKey={kakaoKeyFor(locale)} />
      </SendLinkBox>
    ) : null;

  let leadLink: ReactNode = null;
  if (inKakao && role !== "owner") {
    leadLink = (
      <p data-ux-key={friendBoardUxKey("01", "own_link")} className={`${KR_LABEL} ${oneTapPeople.length > 0 ? "mt-1 " : ""}flex flex-wrap items-center gap-x-2`}>
        {boardCopy.ownLinkAsk}
        {await openOutside(id)}
      </p>
    );
  } else if (inKakao && elsewhere !== null) {
    leadLink = await openOutside(elsewhere);
  }

  return (
    <PageFrame locale={locale} pathname={`/invite/${id}`}>
      <InvitePageBody
        role={role}
        // 닉네임이 없으면 "상대"라 "상대과의"가 되지 않게 틀이 받침을 본다.
        title={role === "owner" ? boardCopy.title : fmt(t.title, { who })}
        lead={role === "owner" ? ownerLead(boardCopy, board) : oneTapPeople.length > 0 ? boardCopy.oneTap.notice : t.lead}
        oneTap={
          oneTapPeople.length > 0 ? (
            <>
              <OneTapMatch inviterId={id} people={oneTapPeople} submit={matchWithMine} />
              <p
                data-ux-key={friendBoardUxKey("01", "one_tap_other")}
                className={`mt-[calc(8px-var(--invite-squeeze,0px)*.08)] ${KR_CAPTION} text-(--kr-text-muted)`}
              >
                {boardCopy.oneTap.other}
              </p>
            </>
          ) : null
        }
        leadLink={leadLink}
        form={form}
        howTo={howTo}
        sendLinkBox={sendLinkBox}
        board={
          board && (
            <>
              <BoardSlots locale={locale} board={board} resultId={id} />
              {board.people.length > 0 && <BoardPeople locale={locale} people={board.people} />}
            </>
          )
        }
      />
      {role === "owner" && <RefreshOnReturn />}
    </PageFrame>
  );
}

/** 목록을 읽지 못한 때는 아무도 없는 때와 같은 글이다. */
function ownerLead(copy: FriendBoardCopy, board: FriendBoard | null): ReactNode {
  if (board === null) return copy.leadNone;
  const [latest] = board.people;
  if (latest === undefined) return board.elsewhere === null ? copy.leadNone : copy.elsewhere;
  const { length: count } = board.people;
  if (count === 1) return fmt(copy.leadOne, { name: latest.name });
  return (
    <>
      {fmt(copy.leadMany, { count })} {/* 좁은 화면에서 「최근에 본 / 사람」 으로 갈라지지 않게 한 덩어리로 둔다. */}
      <span className="inline-block">{fmt(copy.latest, { name: latest.name })}</span>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createMatch } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { InviteFormClient } from "@/components/invite/InviteFormClient";
import { InviteLink } from "@/components/InviteLink";
import { card } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { getReading } from "@/lib/store";
import { getInviteRoleCheck } from "@/server/invite/invite-role";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.invite.metaTitle, robots: { index: false, follow: false } };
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

  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:max-w-xl sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        {t.eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">
        {/* 닉네임이 없으면 "상대"라 "상대과의"가 되지 않게 틀이 받침을 본다. */}
        {fmt(t.title, { who })}
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        {t.lead}
      </p>

      {/* 궁합 판단의 기준을 미리 밝혀둔다. 이걸 모르면 결과가 자의적으로
          보인다. */}
      <div className={`mt-6 ${card} p-5`}>
        <p className="text-[14px] font-semibold">{t.howTitle}</p>
        <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--color-text)]/85">
          {t.howItems.map((item) => (
            <li key={item}>
              {rich(item, {
                b: (c) => (
                  <span className="font-semibold text-[var(--color-gold-soft)]">{c}</span>
                ),
              })}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
          {t.howNote}
        </p>
      </div>

      <InviteLink readingId={id} />

      <div className="thin-rule my-8" />

      <h2 className="font-display text-xl font-bold">{t.partnerTitle}</h2>
      <p className="mt-2 text-[13px] text-[var(--color-muted)]">{t.partnerLead}</p>
      {/* 넣기 전에 무엇을 받아 어디에 얼마나 두는지 알린다. */}
      <p className="mt-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
        {ui.birth.privacyNote}{" "}
        <Link
          href={localePath(locale, "/legal/privacy")}
          className="text-[var(--color-gold)] underline underline-offset-4"
        >
          {ui.birth.privacyLink}
        </Link>
      </p>

      <InviteFormClient role={role} submit={createMatch}>
        <BirthForm
          submitLabel={t.submit}
          defaultCountry={country}
          inviterId={id}
          nicknameLabel={t.partnerNickname}
          uxKeys={{
            form: uxKeyGL("03", "partner_form"),
            date: uxKeyGL("03", "partner_birth_input"),
            submit: uxKeyGL("03", "partner_submit"),
            error: uxKeyGL("03", "partner_error"),
          }}
        />
      </InviteFormClient>
    </main>
  );
}

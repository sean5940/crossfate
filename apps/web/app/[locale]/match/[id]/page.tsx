import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import {
  buildMatchProfile,
  buildMatchReport,
  buildProfile,
  fallbackNames,
  products,
} from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";

import { MatchCard } from "@/components/MatchCard";
import {
  AdvicePanel,
  LockedMatchHero,
  MatchHero,
  PeopleStrip,
} from "@/components/MatchPanels";
import { Paywall } from "@/components/Paywall";
import { MatchReportView } from "@/components/PremiumReports";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { findPurchase, paymentAdapter } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.match.metaTitle, robots: { index: false, follow: false } };
}

export default async function MatchPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.match;
  const { id } = await params;
  const match = await getMatch(id);
  if (!match) notFound();

  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) notFound();

  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;

  const readingsA = computeAll(a.input);
  const readingsB = computeAll(b.input);
  const crossA = crossRead(readingsA);
  const crossB = crossRead(readingsB);
  const reading = matchRead(crossA, crossB);

  const profile = buildMatchProfile(
    reading,
    { name: nameA, profile: buildProfile(crossA, a.nickname, locale) },
    { name: nameB, profile: buildProfile(crossB, b.nickname, locale) },
    locale,
  );

  // 궁합은 점수부터 유료다(products.ts). 한 사람이 열면 같은 링크로 둘 다 본다.
  const purchase = await findPurchase("match-deep", id);
  const adapter = paymentAdapter();

  const header = (
    <>
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        {t.eyebrow}
      </p>
      <h1 className="mt-3 mb-7 font-display text-2xl font-bold">
        {nameA} <span className="text-[var(--color-muted)]">x</span> {nameB}
      </h1>
    </>
  );

  const resultLinks = (
    <div className="mt-14 flex gap-2">
      <Link
        href={localePath(locale, `/result/${match.a}`)}
        className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
      >
        {fmt(t.resultLink, { name: nameA })}
      </Link>
      <Link
        href={localePath(locale, `/result/${match.b}`)}
        className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
      >
        {fmt(t.resultLink, { name: nameB })}
      </Link>
    </div>
  );

  // 열기 전에는 두 사람이 각자 어떤 사람인지만 보여준다. 이건 각자의 무료
  // 결과에서 온 것이라 값을 받을 자리가 아니다.
  if (!purchase) {
    return (
      <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
        {header}
        <LockedMatchHero t={t} />
        <PeopleStrip profile={profile} />
        <Paywall
          product={products(locale)["match-deep"]}
          targetId={id}
          action={unlockReport}
          notice={adapter.notice ? ui.purchase[adapter.notice] : ""}
          live={adapter.live}
        />
        {resultLinks}
      </main>
    );
  }

  // 연 뒤에만 상세 리포트를 계산한다. 열기 전 화면에서는 쓰지 않는다.
  const detail = buildMatchReport(
    [...profile.strengths, ...profile.ordinary, ...profile.frictions, ...profile.neutral],
    crossA,
    crossB,
    readingsA,
    readingsB,
    nameA,
    nameB,
    locale,
  );

  const sections = [
    { items: profile.strengths, title: t.strengthsTitle, intro: t.strengthsIntro },
    { items: profile.frictions, title: t.frictionsTitle, intro: t.frictionsIntro },
    { items: profile.ordinary, title: t.ordinaryTitle, intro: t.ordinaryIntro },
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {header}

      <MatchHero profile={profile} t={t} />
      <PeopleStrip profile={profile} />

      {sections.map(
        (s) =>
          s.items.length > 0 && (
            <section key={s.title} className="mt-12">
              <h2 className="font-display text-2xl font-bold">{s.title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
                {s.intro}
              </p>
              <div className="mt-5 space-y-3">
                {s.items.map((n) => (
                  <MatchCard key={n.item.def.id} item={n} t={ui} />
                ))}
              </div>
            </section>
          ),
      )}

      <AdvicePanel items={profile.advice} t={t} />

      {profile.neutral.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">{t.neutralTitle}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {t.neutralIntro}
          </p>
          <div className="mt-5 space-y-3">
            {profile.neutral.map((n) => (
              <MatchCard key={n.item.def.id} item={n} t={ui} />
            ))}
          </div>
        </section>
      )}

      <MatchReportView report={detail} settled={purchase.settled} t={ui} />

      {resultLinks}
    </main>
  );
}

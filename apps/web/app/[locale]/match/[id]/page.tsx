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
  honor,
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
import { DeleteReading } from "@/components/DeleteReading";
import { getOpenStepMessages } from "@/components/open-step/messages";
import { ReportArea } from "@/components/open-step/ReportArea";
import { Paywall } from "@/components/Paywall";
import { ShareBar } from "@/components/ShareBar";
import { MatchAxisCard } from "@/components/premium/MatchAxisCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { MatchReportView } from "@/components/PremiumReports";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { BUSINESS } from "@/lib/legal";
import { isOwner } from "@/lib/ownership";
import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
import { receiptForOwner } from "@/lib/receipt";
import { getMatch, getReading } from "@/lib/store";
import { paidSummaryVisible } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";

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
  const purchase = await findUnlockedPurchase("match-deep", id);
  // 열기 전인지 연 뒤인지는 이 한 곳에서 정한다.
  const reportView = await getReportView("match-deep", id);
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

  // 두 결과 가운데 이 브라우저가 만든 쪽. 초대받아 생일을 넣은 사람은 보통 b 다.
  // 그 사람은 자기 결과 화면을 거치지 않고 여기로 오므로 여기서도 지울 수 있게 한다.
  // 계약 내용 줄도 둘 중 한 쪽이라도 만든 브라우저에만 보인다. 링크만 받은 사람에게는 가린다.
  const ownId = (await isOwner(match.b)) ? match.b : (await isOwner(match.a)) ? match.a : null;
  const receipt = receiptForOwner(
    ownId !== null,
    purchase,
    products(locale)["match-deep"],
    BUSINESS,
    locale,
  );

  const resultLinks = (
    <>
      <div className="mt-14 flex gap-2">
        <Link
          href={localePath(locale, `/result/${match.a}`)}
          className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
        >
          {fmt(t.resultLink, { name: honor(nameA, locale) })}
        </Link>
        <Link
          href={localePath(locale, `/result/${match.b}`)}
          className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
        >
          {fmt(t.resultLink, { name: honor(nameB, locale) })}
        </Link>
      </div>
      {ownId && <DeleteReading readingId={ownId} locale={locale} t={ui.deleteReading} />}
    </>
  );

  // 결제는 끝났고 아직 열어보지 않은 궁합이다. 상품 설명은 궁합 점수부터 유료 항목으로 적었고
  // 열어보기를 누르는 순간 제공이 시작된다고 알린다. 그래서 점수·강점과 부딪힘 카드·조언은 연 뒤에만 그리고
  // 여기서는 구매 전과 같은 잠긴 점수 자리 아래에 열어보기 버튼이 있는 리포트 자리를 둔다.
  // 이미 산 사람이라 결제창은 다시 띄우지 않는다. 공유 막대는 남긴다. 산 궁합을 다시 여는 길이 이 주소뿐이고
  // 열지 않고 떠났다가 돌아올 사람에게 더 필요하다. 이 분기는 결제창 분기보다 앞에 있어야 한다.
  if (reportView.kind === "pre_open") {
    return (
      <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
        {header}
        <LockedMatchHero t={t} />
        <PeopleStrip profile={profile} />
        <ShareBar path={`/match/${id}`} kind="match" />
        <ReportArea view={reportView} messages={getOpenStepMessages(locale)} />
        {receipt && <PurchaseReceipt fields={receipt} t={ui.receipt} />}
        {resultLinks}
      </main>
    );
  }

  // 상세 리포트는 구매 전에도 계산한다. 첫 축을 결제 화면의 미리보기로 쓴다.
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

  // 구매 전에는 두 사람이 각자 어떤 사람인지와 리포트의 한 축만 보여준다.
  // 두 사람 소개는 각자의 무료 결과에서 온 것이라 값을 받을 자리가 아니다.
  // 연 뒤 구매와 무료 기간 기록은 아래 구매 레이아웃으로 넘어간다. 열기 전 구매는 위에서 이미 돌려보냈다.
  if (!paidSummaryVisible(reportView, purchase)) {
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
          payerName={defaultPayerName(ownId === match.a ? a.nickname : b.nickname, ownId !== null)}
          preview={detail.axes[0] && <MatchAxisCard axis={detail.axes[0]} t={ui} />}
        />
        {resultLinks}
      </main>
    );
  }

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
      {/* 산 궁합을 다시 여는 길은 이 주소뿐이다. 맨 아래에 두면 놓치므로 점수 바로 밑에 둔다. */}
      <ShareBar path={`/match/${id}`} kind="match" />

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

      {/* 연 뒤 구매는 리포트를 ReportArea 로 그린다. 기존 MatchReportView 는 무료 기간 기록만 남는다. */}
      {reportView.kind === "opened" ? (
        <>
          <ReportArea view={reportView} messages={getOpenStepMessages(locale)} />
          {receipt && <PurchaseReceipt fields={receipt} t={ui.receipt} />}
        </>
      ) : (
        <MatchReportView
          report={detail}
          settled={purchase?.settled ?? false}
          receipt={receipt}
          t={ui}
        />
      )}

      {resultLinks}
    </main>
  );
}

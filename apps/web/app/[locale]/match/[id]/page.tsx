import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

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
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { WeekArea } from "@/components/fortune-calendar/WeekArea";
import { YearMatchLine } from "@/components/fortune-calendar/YearMatchLine";
import { periodDeepMessagesKo, WEEK_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { getMatchPaidItemsLabels, getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { offerCheckoutHref } from "@/components/global-launch/offer-href";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { isLocaleClosedOffer, isOffListPrice, isPaidSaleOpenFor, resolveSaleOffer } from "@/server/global-launch/sale-offer";
import type { AppLocale } from "@/i18n/config";
import { ReportArea } from "@/components/open-step/ReportArea";
import { Paywall } from "@/components/Paywall";
import { ShareBar } from "@/components/ShareBar";
import { MatchAxisCard } from "@/components/premium/MatchAxisCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { MatchReportView } from "@/components/PremiumReports";
import { localePath } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { isOwner } from "@/lib/ownership";
import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { getMatch, getReading } from "@/lib/store";
import { getMatchWeekView } from "@/server/fortune-calendar/match-week-view";
import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";
import { getNow } from "@/server/fortune-calendar/now-source";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { isKoreanLocale, periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { matchPageMode } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";

type Params = {
  params: Promise<{ locale: string; id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.match.metaTitle, robots: { index: false, follow: false } };
}

export default async function MatchPage({ params, searchParams }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.match;
  const { id } = await params;
  const match = await getMatch(id);
  if (!match) notFound();

  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) notFound();

  // 이번 주 단계가 열렸으면 기준 시각을 요청마다 한 번만 읽어 열람 기록과 이번 주 뷰가 같이 쓴다.
  // 열람 기록은 로캘과 상관없고 실패해도 던지지 않는다.
  const now = isPhaseReleased("week") ? getNow() : null;
  if (now !== null) {
    await recordWeeklyView(
      { kind: "match", targetId: id, now, headers: await headers() },
      { store: getWeeklyViewStore() },
    );
  }

  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;

  const readingsA = computeAll(a.input, FIXED_READING_REFERENCE_TIME);
  const readingsB = computeAll(b.input, FIXED_READING_REFERENCE_TIME);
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
  // 결제 미확인 갈래의 제목과 안내는 영어와 한국어만 있어 그 밖의 언어는 한국어로 읽는다.
  const reportLocale: AppLocale = locale === "en" ? "en" : "ko";
  const reportView = await getReportView("match-deep", id, undefined, reportLocale);
  const mode = matchPageMode(reportView, purchase);
  const adapter = paymentAdapter();
  // 요청마다 접속 나라로 판매 제안을 정한다. 판매 불가(EU·영국)면 결제 구획을 그리지 않고 안내만 낸다.
  const saleContext = await getSaleContext(reportLocale);
  const offer = resolveSaleOffer(saleContext, "match-deep");
  // 영어 판매는 판매 스위치가 켜졌을 때만 연다. 켜졌으면 영어에서도 결제 구획(#paywall)을 그린다.
  // 스위치가 꺼진 영어 화면(locale_closed)과 한국어·영어 밖 언어는 사지 않은 궁합에 유료 안내 자리를 두지 않는다.
  const omitPaidOffer = purchase === null && (locale !== reportLocale || isLocaleClosedOffer(offer));
  const offerUnavailable = !isPaidSaleOpenFor(saleContext, "match-deep");
  const paywallShown = !omitPaidOffer && !offerUnavailable;
  // 국내 판매(스위치 끔·한국 접속·나라 모름 ko)는 이 에픽 전 표시 그대로다. 결제 구획이 곧 안내 자리라 안내 자리를 하나 더 그리지 않는다.
  // 한국어 밖 언어처럼 국내 판매를 닫은 페이지(omitPaidOffer)에도 구매 링크를 내지 않는다.
  // 해외 판매도 국내 채널(KG이니시스)이지만 가격(원화 2,900원)이 달라 이 에픽 전 표시를 쓰지 않고 안내 자리를 그린다.
  const domesticOffer = offer.kind === "sell" && offer.channel === "domestic" && !isOffListPrice(offer);
  const showOffer = !(domesticOffer && (omitPaidOffer || paywallShown));

  // 한국어이고 이번 주 단계가 열렸을 때만 이번 주 자리를 만든다.
  let weekView: MatchWeekView | null = null;
  if (isKoreanLocale(locale) && now !== null) {
    const query = await searchParams;
    const stringOf = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
    weekView = await getMatchWeekView(id, now, { week: stringOf(query?.week), paid: stringOf(query?.paid) });
  }

  let weekBlock: ReactNode = null;
  if (weekView !== null) {
    const matchPath = publicPath(locale, `/match/${id}`);
    const buyHref = periodCheckoutPath({ product: "week-deep", subjectId: id, locale });
    const paidWeek = weekView.paid?.kind === "week" ? weekView.paid.week : null;
    // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 목록 라벨은 여기서 만든다.
    const { pastItem, ...currentMessages } = periodDeepMessagesKo("week-deep", weekView.current.periodKey, true);
    const items = weekView.pastWeeks.map((key) => ({ periodKey: key, label: pastItem(key), href: `${matchPath}?week=${key}` }));
    const selected = weekView.selected;
    const { pastItem: _unusedPastItem, ...selectedMessages } = periodDeepMessagesKo(
      "week-deep",
      selected?.periodKey ?? weekView.current.periodKey,
      false,
    );
    weekBlock = (
      <>
        <WeekArea view={weekView} messages={WEEK_AREA_MESSAGES_KO} />
        <PeriodDeepArea
          key={weekView.current.periodKey}
          view={weekView.current}
          messages={currentMessages}
          buyHref={buyHref}
          showPaidNotice={paidWeek === weekView.current.periodKey}
        />
        <PastPeriodList
          screen="01"
          heading={currentMessages.pastHeading}
          items={items}
          selected={selected?.periodKey}
        />
        {selected !== null && (
          <PeriodDeepArea
            key={selected.periodKey}
            view={selected}
            messages={selectedMessages}
            buyHref={buyHref}
            showPaidNotice={paidWeek === selected.periodKey}
          />
        )}
      </>
    );
  }

  // 그해 궁합 문장은 6축 점수가 그려지는(또는 들어올) 구획 바로 앞 형제다. 결제와 상관없이 단계가 열리면 늘 그린다.
  const yearMatchBlock =
    weekView !== null ? <YearMatchLine year={weekView.yearMatch.year} line={weekView.yearMatch.line} /> : null;

  const header = (
    <>
      <p className="font-display text-xs tracking-[0.08em] text-[var(--color-gold)]/70">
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
    receiptBusiness(locale),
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

  // 상세 리포트는 결제 화면의 미리보기와 무료 기간 기록의 기존 렌더에만 쓴다.
  // 열어보기 단계 뒤 구매는 ReportArea 가 그리므로 계산하지 않는다.
  const detail =
    reportView.kind === "unchanged"
      ? buildMatchReport(
          [...profile.strengths, ...profile.ordinary, ...profile.frictions, ...profile.neutral],
          crossA,
          crossB,
          readingsA,
          readingsB,
          nameA,
          nameB,
          locale,
        )
      : null;

  // 구매 전에는 두 사람이 각자 어떤 사람인지와 리포트의 한 축만 보여준다.
  // 두 사람 소개는 각자의 무료 결과에서 온 것이라 값을 받을 자리가 아니다.
  // 열어보기 전·후 구매와 무료 기간 기록은 아래 구매 레이아웃으로 넘어간다.
  if (mode === "locked") {
    return (
      <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
        {weekBlock}
        <div data-ux-key={uxKeyGL("03", "free_match")}>
          {header}
          <LockedMatchHero t={t} />
          <PeopleStrip profile={profile} />
        </div>
        {/* 그해 궁합 문장 바로 다음 형제는 결제 안내여야 해서 컨테이너 밖에 둔다. */}
        {yearMatchBlock}
        {paywallShown && (
          <Paywall
            product={products(locale)["match-deep"]}
            targetId={id}
            action={unlockReport}
            notice={adapter.notice ? ui.purchase[adapter.notice] : ""}
            live={adapter.live}
            sale={offer}
            payerName={defaultPayerName(ownId === match.a ? a.nickname : b.nickname, ownId !== null)}
            preview={detail?.axes[0] && <MatchAxisCard axis={detail.axes[0]} t={ui} />}
          />
        )}
        {/* 그해 궁합 문장 다음 형제 검사(match-page-week-gate)가 Paywall 을 기대해 안내 자리는 그 뒤에 둔다. */}
        {showOffer && (
          <OfferArea
            offer={offer}
            locale={reportLocale}
            messages={getSaleMessages(reportLocale)}
            checkoutHref={offerCheckoutHref({
              locale,
              product: "match-deep",
              subjectId: id,
              paywallRendered: paywallShown,
            })}
          />
        )}
        {resultLinks}
      </main>
    );
  }

  // paid 가 참인 구획(강점 카드·부딪힘 카드)과 아래 조언은 궁합 유료 항목이다.
  // 열어보기 단계를 지나는 구매는 이 항목을 ReportArea 가 연 뒤에만 그린다.
  const legacy = mode === "legacy";
  const sections = [
    { items: profile.strengths, title: t.strengthsTitle, intro: t.strengthsIntro, paid: true },
    { items: profile.frictions, title: t.frictionsTitle, intro: t.frictionsIntro, paid: true },
    { items: profile.ordinary, title: t.ordinaryTitle, intro: t.ordinaryIntro, paid: false },
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {weekBlock}
      <div data-ux-key={uxKeyGL("03", "free_match")}>
      {header}

      {/* 점수 숫자와 게이지는 궁합 유료 항목이라 무료 기간 기록만 그린다. 제목·등급·총평은 늘 보인다. */}
      <MatchHero profile={profile} t={t} scoreVisible={legacy} />
      <PeopleStrip profile={profile} />
      {/* 산 궁합을 다시 여는 길은 이 주소뿐이다. 맨 아래에 두면 놓치므로 상단 소개 바로 밑에 둔다. */}
      <ShareBar path={`/match/${id}`} kind="match" />

      {sections.map(
        (s) =>
          (legacy || !s.paid) &&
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

      {legacy && <AdvicePanel items={profile.advice} t={t} />}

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
      </div>

      {/* 그해 궁합 문장 바로 다음 형제는 6축 점수가 그려지는 리포트 구획이어야 해서 무료 궁합 컨테이너 밖에 둔다. */}
      {yearMatchBlock}

      {/* 열기 전·연 뒤 구매는 리포트를 ReportArea 로 그린다. 기존 MatchReportView 는 무료 기간 기록만 남는다. */}
      {/* 이름표는 열기 전에도 넘긴다. 방금 연 구매가 같은 화면에서 궁합 유료 항목을 그리려면 미리 받아야 한다. */}
      {reportView.kind !== "unchanged" ? (
        <>
          <ReportArea
            view={reportView}
            messages={getOpenStepMessages(locale)}
            paidItemsLabels={getMatchPaidItemsLabels(locale)}
            unconfirmedMessages={getUnconfirmedMessages(reportLocale)}
            locale={reportLocale}
          />
          {receipt && <PurchaseReceipt fields={receipt} t={ui.receipt} />}
        </>
      ) : (
        detail && (
          <MatchReportView
            report={detail}
            settled={purchase?.settled ?? false}
            receipt={receipt}
            t={ui}
          />
        )
      )}

      {resultLinks}
    </main>
  );
}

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

import { getAdUnlockMessages } from "@/components/ad-unlock/messages";
import { RewardCard } from "@/components/ad-unlock/RewardCard";
import { MatchCard } from "@/components/MatchCard";
import { AdvicePanel, MatchHero, PeopleStrip } from "@/components/MatchPanels";
import { DeleteReading } from "@/components/DeleteReading";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { WeekArea } from "@/components/fortune-calendar/WeekArea";
import { YearMatchLine } from "@/components/fortune-calendar/YearMatchLine";
import { periodDeepMessagesKo, WEEK_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { getMatchPaidItemsLabels, getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { LockedMatchBody, LockedMatchTypeCards, LockedScoreCard } from "@/components/match/LockedMatchBody";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { formatPriceLine, isLocaleClosedOffer, resolveSaleOffer, withOfferProduct } from "@/server/global-launch/sale-offer";
import type { AppLocale } from "@/i18n/config";
import { ReportArea } from "@/components/open-step/ReportArea";
import { MatchShareBox } from "@/components/ShareBar";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { getGuideCardMessages, PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { StickyBuyBar } from "@/components/premium/StickyBuyBar";
import { MatchReportView } from "@/components/PremiumReports";
import { localePath } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { publicPath } from "@/i18n/public-path";
import { getResultScreenMessages, isEpicDictionaryLocale } from "@/i18n/result-screen";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { typeArtSrcForArt } from "@/lib/design/type-art-path";
import { isOwner } from "@/lib/ownership";
import { findUnlockedPurchase } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { getMatch, getReading } from "@/lib/store";
import { adOfferIncludes } from "@/server/ad-unlock/offer-copy";
import { loadMonetizationSlot } from "@/server/ad-unlock/page-state";
import { getMatchWeekView } from "@/server/fortune-calendar/match-week-view";
import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";
import { getNow } from "@/server/fortune-calendar/now-source";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { isKoreanLocale, periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { matchPageMode } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { loadFreeOpenReport } from "@/server/paid-sale/free-open-report";
import { FreeOpenReport } from "@/components/paid-sale/FreeOpenReport";

/** 고정 구매 막대가 나타나고 숨는 기준 요소 id 다. 안내 카드를 지나면 나타나고 끝 요소가 보이면 숨는다. */
const GUIDE_CARD_ID = "match-guide-card";
const MATCH_TAIL_ID = "match-tail";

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

  const profileA = buildProfile(crossA, a.nickname, locale);
  const profileB = buildProfile(crossB, b.nickname, locale);
  const profile = buildMatchProfile(reading, { name: nameA, profile: profileA }, { name: nameB, profile: profileB }, locale);

  // 궁합은 점수부터 유료다(products.ts). 한 사람이 열면 같은 링크로 둘 다 본다.
  const purchase = await findUnlockedPurchase("match-deep", id);
  // 열기 전인지 연 뒤인지는 이 한 곳에서 정한다.
  // 결제 미확인 갈래의 제목과 안내는 영어와 한국어만 있어 그 밖의 언어는 한국어로 읽는다.
  const reportLocale: AppLocale = locale === "en" ? "en" : "ko";
  const reportView = await getReportView("match-deep", id, undefined, reportLocale);
  // 판정 순서는 무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로다(ADR-0069 2.8).
  // 무료 열기면 잠금 갈래를 건너뛰고 점수·유료 항목·리포트를 모두 펼친다. 구매 여부와 상관없이 같은 화면이다.
  const freeOpen = isFreeOpen();
  const mode = freeOpen ? "free_open" : matchPageMode(reportView, purchase);
  // 요청마다 접속 나라로 판매 제안을 정한다. 판매 불가(EU·영국)면 안내 카드 대신 판매 안내 문장을 낸다.
  const saleContext = await getSaleContext(reportLocale);
  const offer = resolveSaleOffer(saleContext, "match-deep");
  // 영어 판매는 판매 스위치가 켜졌을 때만 연다.
  // 스위치가 꺼진 영어 화면(locale_closed)과 한국어·영어 밖 언어는 사지 않은 궁합에 유료 안내 자리를 두지 않는다.
  const omitPaidOffer = purchase === null && (locale !== reportLocale || isLocaleClosedOffer(offer));
  // 광고 열기 갈래는 잠긴 궁합의 ko·en 화면에서만 읽는다(ADR-0037). 광고 갈래면 판매 판정보다 먼저 광고 열기 카드를 둔다.
  const monetization = mode === "locked" && locale === reportLocale ? await loadMonetizationSlot("match-deep", id) : null;
  const adSlot = monetization !== null && monetization.kind !== "unchanged" ? monetization : null;
  // 판매가 열렸으면 결제 화면으로 가는 안내 카드, 판매 불가 나라면 판매 안내 문장이다. 이 화면에서는 결제를 시작하지 않는다.
  const guideCardShown = adSlot === null && !omitPaidOffer && offer.kind === "sell";
  const salesOffShown = adSlot === null && !omitPaidOffer && offer.kind === "unavailable";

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
    <h1 className="mb-7 font-display text-2xl font-bold">
      {nameA} <span className="text-[var(--color-muted)]">x</span> {nameB}
    </h1>
  );

  // 보내는 주소는 지금 궁합 화면 주소다. origin 은 상자가 마운트 뒤에 붙인다.
  const sharePath = publicPath(locale, `/match/${id}`);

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
    reportView.kind === "unchanged" && !freeOpen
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
    const matchProduct = products(locale)["match-deep"];
    const checkoutHref = premiumCheckoutPath("match-deep", reportLocale, id);
    const guideButtonLabel = getGuideCardMessages(reportLocale).buttonLabel;
    // 화면 글은 화면 로캘로 읽는다. 유형 카드 소제목과 보내기 상자 제목은 ko·en 밖이면 그 로캘 파일에서 읽는다.
    // 잠금 안내는 ko·en 이 이 에픽 새 문구이고 그 밖 로캘은 그 로캘 ui.json 의 기존 글(`match.lockedNote`)이다.
    const matchMessages = getResultScreenMessages(locale).match;
    const lockedScoreNote = isEpicDictionaryLocale(locale) ? resultDictionary[locale].match.lockedScoreNote : t.lockedNote;
    // 판매가 꺼진 판(골든 sales-off)은 판매 안내 문장이고 닫힌 언어 판은 자리째 없다.
    // 광고 모드는 안내 카드와 같은 간격에 광고 열기 카드를 둔다. 「상세 풀이 보기」 는 결제 화면 주소로 간다.
    const paidSlot = adSlot !== null ? (
      <div className="mt-8">
        <RewardCard
          slot={adSlot}
          product="match-deep"
          subjectId={id}
          locale={reportLocale}
          productName={matchProduct.name}
          intro={matchProduct.tagline}
          includes={adOfferIncludes("match-deep", matchProduct.includes)}
          messages={getAdUnlockMessages(reportLocale)}
          detailHref={checkoutHref}
        />
      </div>
    ) : guideCardShown ? (
      // 고정 구매 막대는 이 카드가 화면 위로 다 지나간 뒤 나타난다. 막대가 카드를 찾는 id 다.
      <div id={GUIDE_CARD_ID} className="mt-8">
        <PurchaseGuideCard
          screen="07"
          product="match-deep"
          href={checkoutHref}
          name={matchProduct.name}
          intro={matchProduct.tagline}
          includes={matchProduct.includes}
          priceLabel={(offer.kind === "sell" ? formatPriceLine(offer, reportLocale) : null) ?? matchProduct.priceLabel}
          buttonLabel={guideButtonLabel}
        />
      </div>
    ) : salesOffShown ? (
      <OfferArea offer={offer} locale={reportLocale} messages={getSaleMessages(reportLocale)} checkoutHref={checkoutHref} />
    ) : (
      <></>
    );

    return (
      // 고정 구매 막대가 있으면 막대가 마지막 내용을 가리지 않게 본문 끝을 막대 높이만큼 띄운다.
      <main className={`mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20 ${guideCardShown ? "pb-24" : ""}`}>
        {weekBlock}
        <div data-ux-key={uxKeyGL("03", "free_match")}>
          {header}
          <LockedMatchBody
            typeCards={
              <LockedMatchTypeCards
                heading={matchMessages.typeCardsHeading}
                people={[
                  { name: nameA, typeName: profileA.typeName, imageSrc: typeArtSrcForArt(profileA.typeArt) },
                  { name: nameB, typeName: profileB.typeName, imageSrc: typeArtSrcForArt(profileB.typeArt) },
                ]}
              />
            }
            lockedScore={<LockedScoreCard points={t.points} note={lockedScoreNote} />}
            yearLine={yearMatchBlock}
            paidSlot={paidSlot}
            shareBox={<MatchShareBox state="locked" url={sharePath} title={matchMessages.shareTitle} surface="match" />}
            // 막대는 이 끝 요소가 보이면 숨는다. id 를 단 요소가 보내기 상자를 감싸지 않게 끝 요소에만 단다.
            tail={<div id={MATCH_TAIL_ID}>{resultLinks}</div>}
          />
        </div>
        {/* 안내 카드가 화면 위로 지나간 뒤 아래에 붙고 끝 요소가 보이면 숨는다. 카드와 같은 결제 화면을 연다. */}
        {guideCardShown && (
          <StickyBuyBar
            screen="07"
            href={checkoutHref}
            // 해외 판매는 안내 카드와 같은 가격 줄(달러 참고 + 청구 원화)을 쓴다. 원화만 홀로 보이지 않게 한다.
            productLine={`${matchProduct.name} ${
              (offer.kind === "sell" ? formatPriceLine(offer, reportLocale) : null) ??
              fmt(ui.paywall.stickyPrice, {
                price: withOfferProduct(matchProduct, offer, reportLocale).price.toLocaleString("en-US"),
              })
            }`}
            buttonLabel={guideButtonLabel}
            showAfterId={GUIDE_CARD_ID}
            hideWhenId={MATCH_TAIL_ID}
          />
        )}
      </main>
    );
  }

  // paid 가 참인 구획(강점 카드·부딪힘 카드)과 아래 조언은 궁합 유료 항목이다.
  // 열어보기 단계를 지나는 구매는 이 항목을 ReportArea 가 연 뒤에만 그린다.
  const legacy = mode === "legacy" || mode === "free_open";
  const freeReport = freeOpen ? await loadFreeOpenReport("match-deep", id, now ?? getNow(), reportLocale) : null;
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
      <MatchShareBox
        state="unlocked"
        url={sharePath}
        title={ui.share.match.title}
        note={ui.share.match.note}
        surface="match"
      />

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
      {/* 무료 열기는 계약 내용 줄 없이 같은 리포트를 모두 펼친다(구매 여부 표시 없음). */}
      {freeReport !== null ? (
        <FreeOpenReport
          locale={reportLocale}
          title={freeReport.title}
          sections={freeReport.sections}
          reloadHref={localePath(locale, `/match/${id}`)}
        />
      ) : reportView.kind !== "unchanged" ? (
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

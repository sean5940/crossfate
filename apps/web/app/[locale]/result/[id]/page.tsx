import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX, ReactNode } from "react";

import { computeAll } from "@crossfate/engines";
import { buildLuckReport, luckyItems, products, systemSummaries } from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";

import { LuckyPanel } from "@/components/FortunePanels";
import { DeleteReading } from "@/components/DeleteReading";
import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { GenderPick } from "@/components/GenderPick";
import { getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import {
  isLocaleClosedOffer,
  isOffListPrice,
  isPaidSaleOpenFor,
  resolveSaleOffer,
  withOfferPrice,
  withOfferProduct,
} from "@/server/global-launch/sale-offer";
import { ReportArea } from "@/components/open-step/ReportArea";
import { Paywall } from "@/components/Paywall";
import { BirthPlaceRow } from "@/components/place/BirthPlaceRow";
import { LuckChapterCard } from "@/components/premium/LuckChapterCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { LuckReportView } from "@/components/PremiumReports";
import { ShareBar } from "@/components/ShareBar";
import { buttonPrimary } from "@/components/ui";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { StartSlot } from "@/components/start-intent/StartSlot";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { KeptDeepPanel } from "@/components/fortune-calendar/KeptDeepPanel";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { YearArea } from "@/components/fortune-calendar/YearArea";
import { GROUP_AREA_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo, YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { getReactionMessages } from "@/components/reactions/messages";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import { ResultBody } from "@/components/result-layout/ResultBody";
import { luckDeepCheckoutHref, luckDeepSaleSpotOf } from "@/components/result-layout/luck-deep-checkout-href";
import { getResultLayoutMessages } from "@/components/result-layout/messages";
import { luckDeepEntryLabel, luckDeepEntryPriceLabel } from "@/components/result-layout/timing-messages";
import { resultUxKey } from "@/components/result-layout/ux-key";
import { localePath, type AppLocale } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { genderPickView } from "@/lib/genderPick";
import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { isOwner } from "@/lib/ownership";
import { asAppLocale, parseStartIntent, resolveStartSlot, START_INTENT_PARAM } from "@/lib/start-intent";
import { getReading } from "@/lib/store";
import { toSlug } from "@/lib/typeSlug";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { legacyBodyOpen } from "@/server/open-step/legacy-body-gate";
import { getNow } from "@/server/fortune-calendar/now-source";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { isKoreanLocale, parsePaidMarker, periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getResultYearView } from "@/server/fortune-calendar/result-year-view";
import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";
import { getKeptDeepPanels } from "@/server/groups/kept-view";
import { getResultGroupArea } from "@/server/groups/result-group-area";
import { getReportView } from "@/server/open-step/report-view";
import { getReactionStore, type ReactionValue } from "@/server/reactions/reaction-store";
import { assembleResultBody, insertSectionAfter, luckDeepEntryShownFor } from "@/server/result-view/assemble";
import { getCreatorCheck } from "@/server/result-view/creator-check";
import { REACTION_ITEMS_MIN } from "@/server/result-view/reaction-items";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";
import { getResultSectionGroupMessages } from "@/server/result-view/section-groups";

type Params = {
  params: Promise<{ locale: string; id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/** 개인 결과는 검색에 잡히면 안 된다. 남의 결과가 색인되는 건 사고다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.result.metaTitle, robots: { index: false, follow: false } };
}

export default async function ResultPage({ params, searchParams }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.result;
  const { id } = await params;
  const stored = await getReading(id);
  if (!stored) notFound();
  // 기준 시각은 요청마다 한 번만 읽어 올해 운세 요약·열람 기록·올해 뷰가 같이 쓴다.
  // 요약 한 줄과 올해 영역이 같은 시각·같은 한국 시간 해 판정으로 그해를 정한다.
  const now = getNow();
  const baseReading = await getResultReadingSource().reading(id, locale, now);
  if (!baseReading) notFound();

  // 요청 쿠키로 결과를 만든 브라우저인지 정한다. 반응 저장소는 창작자일 때만 읽는다.
  const isCreator = await getCreatorCheck().isCreator(id, await readRequestCookieHeader());
  let savedReactions: Readonly<Record<string, ReactionValue>> = {};
  if (isCreator) {
    try {
      savedReactions = await getReactionStore().listReactions(id);
    } catch (error) {
      console.error("result-view: 저장된 반응을 읽지 못해 빈 값으로 그린다", id, error);
    }
  }

  // 열람 기록은 이번 주 단계가 열렸을 때 로캘과 상관없이 남기고 실패해도 던지지 않는다.
  const weekOpen = isPhaseReleased("week");
  const yearOpen = isKoreanLocale(locale) && isPhaseReleased("year");
  if (weekOpen) {
    await recordWeeklyView(
      { kind: "result", targetId: id, now, headers: await headers() },
      { store: getWeeklyViewStore() },
    );
  }

  // 한국어이고 올해 단계가 열렸을 때만 올해 자리를 만든다.
  const query = await searchParams;
  const stringOf = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
  let yearView: ResultYearView | null = null;
  if (yearOpen) {
    yearView = await getResultYearView(id, now, { year: stringOf(query?.year), paid: stringOf(query?.paid) });
  }

  // 카드에서 넘어온 시작 표시다. 기존 자리가 있을 때만 그 자리를 시작 자리로 감싼다.
  const appLocale = asAppLocale(locale);
  const startIntent = appLocale === null ? null : parseStartIntent(query?.[START_INTENT_PARAM], appLocale);
  const startMessages = appLocale !== null && startIntent !== null ? getStartIntentMessages(appLocale, startIntent) : null;
  // 궁합 초대 자리(결과 아래 링크)는 늘 그려지므로 시작 표시가 궁합이면 늘 감싼다.
  const matchSlot =
    resolveStartSlot({ intent: startIntent, hasGroupSlot: false, hasMatchInviteSlot: true }) === "match" &&
    startMessages !== null;

  // 올해 단계가 열렸으면 운세 요약의 글을 fortune-calendar 올해 글로 바꾼다. 조립 모델은 출처(source)를 쓰지 않아
  // 첫 항목의 출처를 그대로 재사용해도 안전하다. 모델이 출처를 쓰게 되면 이 교체를 다시 봐야 한다.
  const firstYearSentence = baseReading.yearFortune[0];
  const reading =
    yearView !== null && firstYearSentence
      ? { ...baseReading, yearFortune: [{ text: yearView.fortune, source: firstYearSentence.source }] }
      : baseReading;

  // 한국어이고 그룹 단계가 열렸을 때만 쿠키를 읽어 그룹 자리와 남은 판을 만든다.
  const groupOpen = isKoreanLocale(locale) && isPhaseReleased("group");
  let groupBlock: ReactNode = null;
  let groupStartBlock: ReactNode = null;
  let keptBlock: ReactNode = null;
  let keptTitle = "";
  if (groupOpen) {
    const cookieHeader = (await headers()).get("cookie");
    const groupArea = await getResultGroupArea(id, locale, cookieHeader);
    const keptPanels = await getKeptDeepPanels(id, cookieHeader);
    const keptPaid = parsePaidMarker(stringOf(query?.paid));
    if (groupArea !== null) {
      const groupAreaView = <GroupArea resultId={id} locale={locale} links={groupArea.links} />;
      const groupSlot =
        resolveStartSlot({ intent: startIntent, hasGroupSlot: true, hasMatchInviteSlot: false }) === "group" &&
        startMessages !== null;
      // 그룹 카드로 들어왔으면 그룹 자리를 접힘 구획에 넣지 않고 접힘 밖 시작 자리로 그린다. 접힌 채로 두면
      // 들어온 목적인 그룹 만들기 버튼이 바로 보이지 않는다(TC-epic-20261102-004).
      if (groupSlot) {
        groupStartBlock = (
          <StartSlot intent="group" heading={startMessages.slotHeading}>
            {groupAreaView}
          </StartSlot>
        );
      } else {
        groupBlock = groupAreaView;
      }
    }
    const firstPanel = keptPanels[0];
    if (firstPanel) {
      keptTitle = KEPT_PANEL_MESSAGES_KO.title(firstPanel.year);
      keptBlock = (
        <>
          {keptPanels.map((panel) => {
            // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 서버에서 떼고 나머지만 넘긴다.
            const { pastItem: _unusedPastItem, ...deepMessages } = periodDeepMessagesKo("group-deep", String(panel.year), false);
            return (
              <KeptDeepPanel
                key={panel.purchaseId}
                resultId={id}
                panel={panel}
                deepMessages={deepMessages}
                showPaidNotice={keptPaid?.kind === "kept" && keptPaid.groupId === panel.groupId && keptPaid.year === panel.year}
              />
            );
          })}
        </>
      );
    }
  }

  const readings = computeAll(stored.input, FIXED_READING_REFERENCE_TIME);
  const lucky = luckyItems(readings, locale);

  // 유료 리포트는 성별을 받아 열 해 흐름을 계산할 수 있을 때만 존재한다.
  const luckReport = buildLuckReport(readings, locale);
  const purchase = await findUnlockedPurchase("luck-deep", id);
  // 열기 전인지 연 뒤인지는 이 한 곳에서 정한다.
  // 결제 미확인 갈래의 제목과 안내는 영어와 한국어만 있어 그 밖의 언어는 한국어로 읽는다.
  const reportLocale: AppLocale = locale === "en" ? "en" : "ko";
  const reportView = await getReportView("luck-deep", id, undefined, reportLocale);
  const adapter = paymentAdapter();
  // 요청마다 접속 나라로 판매 제안을 정한다. 판매 불가(EU·영국)면 결제 구획을 그리지 않고 안내만 낸다.
  const saleContext = await getSaleContext(reportLocale);
  const offer = resolveSaleOffer(saleContext, "luck-deep");
  // 궁합 안내 줄의 가격도 같은 접속 나라의 궁합 판매 제안으로 적는다. 국내 가격표와 다른 가격(해외 2,900원)일 때만 바뀐다.
  const matchCtaNote = withOfferPrice(t.matchCtaNote, resolveSaleOffer(saleContext, "match-deep"), reportLocale);
  // 산 결과인지는 getReportView 결과 하나로만 본다. 결제 확인되고 환불되지 않은 구매만 pre_open·opened 다.
  // findUnlockedPurchase 는 결제 확인 전 구매에도 값을 내므로 이 판정에 쓰지 않는다(ADR-0016 3절).
  const purchased = reportView.kind === "pre_open" || reportView.kind === "opened";
  // 판매 스위치가 꺼진 영어 화면(locale_closed)과 한국어·영어 밖 언어는 사지 않은 결과에 유료 안내 자리를 두지 않는다.
  // 판매가 닫힌 언어 판이어도 산 결과에는 유료 안내 자리를 둔다(UXDR-0020). EU·영국 판매 불가는 자리를 두고 안내를 보인다.
  const omitPaidOffer = !purchased && (locale !== reportLocale || isLocaleClosedOffer(offer));
  const paidSlotShown = !omitPaidOffer;
  const offerUnavailable = !isPaidSaleOpenFor(saleContext, "luck-deep");
  // 계약 내용 줄과 지우기 버튼은 결과를 만든 브라우저에만 보인다.
  const owner = await isOwner(id);
  const receipt = receiptForOwner(
    owner,
    purchase,
    products(locale)["luck-deep"],
    receiptBusiness(locale),
    locale,
  );
  // 결제 구획을 그릴지, 결과를 만든 브라우저에 성별부터 받을지 정한다.
  const view = genderPickView({
    hasLuckReport: luckReport !== null,
    hasGender: stored.input.gender !== undefined,
    owner,
  });
  // 이 에픽 전부터 있던 한국어 판매 구획(결제 구획·성별 고르기)을 그리는지 본다. 아래 렌더 조건과 같다.
  const reportUnopened = reportView.kind === "unchanged" && !legacyBodyOpen(reportView, purchase);
  const paywallShown = reportUnopened && view === "paywall" && luckReport !== null && !omitPaidOffer && !offerUnavailable;
  const genderPickShown = view === "pick" && !omitPaidOffer && !offerUnavailable;
  // 국내 판매(스위치 끔·한국 접속·나라 모름 ko)는 이 에픽 전 표시 그대로다. 결제 구획이나 성별 고르기가 곧 안내 자리라
  // 안내 자리를 하나 더 그리지 않는다. 한국어 밖 언어처럼 국내 판매를 닫은 페이지(omitPaidOffer)에도 구매 링크를 내지 않는다.
  // 둘 다 없는 한국어 결과(성별 없이 만든 남의 결과)는 이 에픽 전에 판매 구획이 없었다. 스위치를 켠 나라 모름 접속만
  // 인수 시험 TC-034 가 구매 버튼을 요구해 안내 자리를 그리고 스위치 끔·한국 접속은 이 에픽 전처럼 비워 둔다.
  // 해외 판매도 국내 채널(KG이니시스)이지만 가격(원화 2,900원)이 달라 이 에픽 전 표시를 쓰지 않고 안내 자리를 그린다.
  const domesticOffer = offer.kind === "sell" && offer.channel === "domestic" && !isOffListPrice(offer);
  const legacyOfferShown = paywallShown || genderPickShown;
  const unknownAccessOffer = saleContext.salesOpen && saleContext.access === "unknown";
  const showOffer =
    reportUnopened && !(domesticOffer && (omitPaidOffer || legacyOfferShown || !unknownAccessOffer));
  // 구매 버튼과 luck-deep 진입은 같은 주소로 간다.
  const checkoutHref = luckDeepCheckoutHref({
    locale,
    resultId: id,
    input: stored.input,
    paywallRendered: paywallShown,
    genderPickRendered: genderPickShown,
  });
  // 이 요청에서 실제로 그린 판매 자리다. 구매 버튼은 유료 안내 자리가 있고 판매 제안이 sell 일 때만 그려진다.
  const saleSpot = luckDeepSaleSpotOf({
    showOffer: paidSlotShown && showOffer && offer.kind === "sell",
    paywallRendered: paywallShown,
    genderSelectRendered: genderPickShown,
  });
  const luckDeepEntryShown = luckDeepEntryShownFor(reportView, saleContext, saleSpot);
  // 진입은 판매 자리가 있는 ko·en 에서만 그려지므로 금액 글의 언어는 판매 문맥과 같은 reportLocale 로 낸다.
  const entryLabel =
    luckDeepEntryShown && offer.kind === "sell"
      ? luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, reportLocale))
      : null;

  let yearBlock: ReactNode = null;
  if (yearView !== null) {
    const paidYear = yearView.paid?.kind === "year" ? String(yearView.paid.year) : null;
    // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 서버에서 떼고 나머지만 넘긴다.
    const { pastItem, ...currentMessages } = periodDeepMessagesKo("year-deep", String(yearView.year), true);
    const buyHref = periodCheckoutPath({ product: "year-deep", subjectId: id, locale });
    const resultPath = localePath(locale, `/result/${id}`);
    const items = yearView.pastYears.map((year) => ({
      periodKey: String(year),
      label: pastItem(String(year)),
      href: `${resultPath}?year=${year}`,
    }));
    const selected = yearView.selected;
    const { pastItem: _unusedPastItem, ...selectedMessages } = periodDeepMessagesKo(
      "year-deep",
      selected?.periodKey ?? String(yearView.year),
      false,
    );
    yearBlock = (
      <>
        <YearArea view={yearView} messages={YEAR_AREA_MESSAGES_KO} />
        <PeriodDeepArea
          key={String(yearView.year)}
          view={yearView.current}
          messages={currentMessages}
          buyHref={buyHref}
          showPaidNotice={paidYear === yearView.current.periodKey}
        />
        <PastPeriodList
          screen="03"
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
            showPaidNotice={paidYear === selected.periodKey}
          />
        )}
      </>
    );
  }

  // 올해 구획은 올해 단계가 열렸을 때만 `luck_flow` 뒤에 끼운다. 그룹 자리와 남은 판은 있을 때만 목록 끝에 붙인다.
  let model = assembleResultBody({
    reading,
    isCreator,
    saved: savedReactions,
    messages: getResultLayoutMessages(locale),
    paidSlotShown,
    luckDeepEntryShown,
    luckDeepEntryHref: luckDeepEntryShown ? checkoutHref : null,
    luckDeepEntryLabel: entryLabel,
    // 아래 칸은 조립이 아직 읽지 않는다. 판매 닫힘은 자리를 빼고 EU·영국 판매 불가는 자리와 안내를 둔다.
    purchased,
    saleOpen: !offerUnavailable && !omitPaidOffer,
    salesOffSlot: omitPaidOffer ? "omit" : "notice",
    nickname: stored.nickname ?? null,
    titleFallback: t.title,
    typeSlug: toSlug(reading.typeBlock.name),
    groupMessages: getResultSectionGroupMessages(reportLocale),
  });
  if (yearBlock !== null) model = insertSectionAfter(model, "luck_flow", { id: "year_fortune", title: t.thisYear, kind: "custom" });
  if (groupBlock !== null) {
    model = insertSectionAfter(model, "", { id: "group_area", title: GROUP_AREA_MESSAGES_KO.title, kind: "custom" });
  }
  if (keptBlock !== null) model = insertSectionAfter(model, "", { id: "kept_deep", title: keptTitle, kind: "custom" });
  if (model.fortuneSummary.lines.length === 0) console.error("result-view: 운세 요약 줄이 없다", id);
  if (isCreator && model.reactions?.items.length === 0) console.warn(`result-view: 반응 항목이 ${REACTION_ITEMS_MIN}개보다 적다`, id);
  // 진입을 그리지 않는 결과는 요소를 만들지 않는다. 그릴 때만 구매 버튼과 같은 주소의 글자 링크를 넘긴다.
  const luckDeepEntry =
    model.luckDeepEntryShown && model.luckDeepEntryHref !== null && model.luckDeepEntryLabel !== null ? (
      <LuckDeepEntry href={model.luckDeepEntryHref} label={model.luckDeepEntryLabel} />
    ) : null;

  const matchInviteBlock = (
    <div className="mt-8">
      <Link
        href={localePath(locale, `/invite/${id}`)}
        className={buttonPrimary}
      >
        {t.matchCta}
      </Link>
      <span className="mt-3 block text-center text-xs text-[var(--color-muted)]">{matchCtaNote}</span>
    </div>
  );

  // 접힌 구획 가운데 문장이 아니라 화면 조각으로 그리는 본문이다.
  const customSectionBodies: Record<string, JSX.Element> = {
    lucky_items: <LuckyPanel lucky={lucky} t={ui.fortune} />,
    cross_compare: (
      <div className="space-y-2 pb-4">
        <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">{t.howBody}</p>
        <BirthPlaceRow input={stored.input} locale={locale} t={t} />
        {systemSummaries(readings, locale).map((s) => (
          <div
            key={s.system}
            className="flex items-baseline gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2.5"
          >
            <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">{s.name}</span>
            <span className="text-[13px]">{s.summary}</span>
          </div>
        ))}
      </div>
    ),
  };
  if (yearBlock !== null) customSectionBodies.year_fortune = <>{yearBlock}</>;
  if (groupBlock !== null) customSectionBodies.group_area = <>{groupBlock}</>;
  if (keptBlock !== null) customSectionBodies.kept_deep = <>{keptBlock}</>;

  // 자리를 두지 않는 결과(판매가 닫힌 언어 판의 사지 않은 결과)는 리포트 자리를 만들지 않는다.
  const paidSlot = !paidSlotShown ? null : (
    <>
      {/* 열기 전·연 뒤 구매는 리포트를 여기서 그린다. 그릴지는 getReportView 하나가 정하므로
          아래 결제 구획의 성별·열 해 흐름 조건과 묶지 않는다. */}
      {reportView.kind !== "unchanged" && (
        <>
          <ReportArea
            view={reportView}
            messages={getOpenStepMessages(locale)}
            unconfirmedMessages={getUnconfirmedMessages(reportLocale)}
            locale={reportLocale}
          />
          {receipt && <PurchaseReceipt fields={receipt} t={ui.receipt} />}
        </>
      )}

      {/* 안내 자리는 접속 나라로 정한 판매 제안을 보인다. 해외 판매·판매 불가는 성별과 상관없이 그린다(인수 테스트 TC-024·025·034 계약). */}
      {showOffer && (
        <OfferArea
          offer={offer}
          locale={reportLocale}
          messages={getSaleMessages(reportLocale)}
          checkoutHref={checkoutHref}
        />
      )}

      {/* 열 해 흐름을 계산할 수 있을 때만 상세 리포트를 판다. 성별을 받지
          못했으면 팔 물건 자체가 없다. */}
      {reportView.kind === "unchanged" &&
        view === "paywall" &&
        luckReport &&
        (legacyBodyOpen(reportView, purchase) ? (
          <LuckReportView
            report={luckReport}
            settled={purchase?.settled ?? false}
            receipt={receipt}
            t={ui}
          />
        ) : (
          !omitPaidOffer &&
          !offerUnavailable && (
            <Paywall
              product={products(locale)["luck-deep"]}
              targetId={id}
              action={unlockReport}
              notice={adapter.notice ? ui.purchase[adapter.notice] : ""}
              live={adapter.live}
              sale={offer}
              entryUxKey={resultUxKey("01", "paid_checkout_entry")}
              payerName={defaultPayerName(stored.nickname, owner)}
              preview={
                luckReport.chapters[0] && (
                  <LuckChapterCard chapter={luckReport.chapters[0]} t={ui} />
                )
              }
            />
          )
        ))}

      {/* 성별 없이 만든 결과는 결제 구획 대신 성별부터 받는다. 결과를 만든 브라우저에만 보인다. */}
      {view === "pick" && !omitPaidOffer && !offerUnavailable && (
        <GenderPick
          readingId={id}
          // 해외 접속이면 결제 구획과 같은 해외 가격(2,900원)을 보인다. 국내 가격표 그대로 두면 1,000원을 보고 들어가 2,900원을 낸다.
          product={withOfferProduct(products(locale)["luck-deep"], offer, reportLocale)}
          t={ui.genderPick}
        />
      )}
    </>
  );

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <header className="mb-7 flex items-baseline justify-between gap-4">
        <span className="font-display text-xs tracking-[0.08em] text-[var(--color-gold)]/70">CROSSFATE</span>
        <h1 className="font-display text-2xl font-bold text-[var(--color-muted)]">{t.title}</h1>
      </header>

      <div data-ux-key={uxKeyGL("02", "free_result")}>
        {/* result_body 직계 자식은 덩어리로 세므로 추적은 그 밖 이 래퍼 안에 둔다. */}
        <ResultViewTracker typeKey={reading.typeKey} />
        <ResultBody
          model={model}
          resultId={id}
          locale={locale}
          paidSlot={paidSlot}
          customSectionBodies={customSectionBodies}
          reactionMessages={getReactionMessages(locale)}
          luckDeepEntry={luckDeepEntry}
          guideCard={null}
          reportArea={null}
          salesOffNotice={null}
          afterSections={null}
        />
      </div>

      {groupStartBlock}

      <ShareBar path={`/result/${id}`} />

      {matchSlot ? (
        <StartSlot intent="match" heading={startMessages.slotHeading}>
          {matchInviteBlock}
        </StartSlot>
      ) : (
        matchInviteBlock
      )}

      {/* 결과를 만든 브라우저에만 보인다. 링크를 공유받은 사람은 지울 수 없다. */}
      {owner && <DeleteReading readingId={id} locale={locale} t={ui.deleteReading} />}
    </main>
  );
}

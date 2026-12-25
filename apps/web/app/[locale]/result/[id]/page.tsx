import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX, ReactNode } from "react";

import { computeAll } from "@crossfate/engines";
import { birthCellView, buildLuckReport, luckyItems, products, systemSummaries, typeNames } from "@crossfate/narrate";

import { getAdUnlockMessages } from "@/components/ad-unlock/messages";
import { RewardCard } from "@/components/ad-unlock/RewardCard";
import { LuckyPanel } from "@/components/FortunePanels";
import { DateToolEntryList } from "@/components/date-tools/DateToolEntryList";
import { DateToolEntryTracker } from "@/components/date-tools/DateToolEntryTracker";
import { DeleteReading } from "@/components/DeleteReading";
import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { GenderPick } from "@/components/GenderPick";
import { GENDER_PICK_ANCHOR } from "@/components/gender-pick-anchor";
import { getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { FreeOpenReport } from "@/components/paid-sale/FreeOpenReport";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { formatPriceLine, resolveSaleOffer, withOfferPrice, withOfferProduct } from "@/server/global-launch/sale-offer";
import { ReportArea } from "@/components/open-step/ReportArea";
import { BirthPlaceRow } from "@/components/place/BirthPlaceRow";
import { MethodLink } from "@/components/method/MethodLink";
import { getGuideCardMessages, PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { LuckReportView } from "@/components/PremiumReports";
import { ShareBar } from "@/components/ShareBar";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { StartSlot } from "@/components/start-intent/StartSlot";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { KeptDeepPanel } from "@/components/fortune-calendar/KeptDeepPanel";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { YearArea } from "@/components/fortune-calendar/YearArea";
import { keptPanelMessages } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessages, yearAreaMessages } from "@/components/fortune-calendar/messages";
import { getReactionMessages } from "@/components/reactions/messages";
import { CalculationBasisNotice } from "@/components/result/CalculationBasisNotice";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import { NextActions } from "@/components/result-layout/NextActions";
import { ResultBody } from "@/components/result-layout/ResultBody";
import { ResultHeader } from "@/components/result-layout/ResultHeader";
import { ResultPageFrame } from "@/components/result-layout/ResultPageFrame";
import { ResultServiceNameLine } from "@/components/result-layout/ResultServiceNameLine";
import { SourceNote } from "@/components/result-layout/SourceNote";
import { paidSlotStateOf, renderedPaidSlotShown, resultBodyLayout } from "@/components/result-layout/layout";
import { luckDeepCheckoutTarget } from "@/components/result-layout/luck-deep-checkout-target";
import { getResultLayoutMessages, getResultServiceName } from "@/components/result-layout/messages";
import { RESULT_LAYOUT_UX_KEY, RESULT_SERVICE_NAME_LINE_UX_KEY } from "@/components/result-layout/ux-key-2";
import { luckDeepEntryLabel, luckDeepEntryPriceLabel } from "@/components/result-layout/timing-messages";
import { friendBoardUxKey } from "@/components/invite/ux-key";
import { matchWithLabel, recipientCopy, recipientMatchNote, recipientTitle } from "@/components/recipient/copy";
import { RecipientResultEntry } from "@/components/recipient/RecipientResultEntry";
import { SendResultButton } from "@/components/recipient/SendResultButton";
import { Button } from "@/components/ui/Button";
import { dateToolCopy } from "@/content/date-tools";
import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { NewyearResultEntry } from "@/components/newyear/NewyearResultEntry";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { appLocaleOf, copyLocaleOf, localePath } from "@/i18n/config";
import { friendBoardCopy } from "@/i18n/friend-board";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { isEpicDictionaryLocale } from "@/i18n/result-screen";
import { pageContext } from "@/i18n/server";
import { genderPickView } from "@/lib/genderPick";
import { findUnlockedPurchase } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { isOwner } from "@/lib/ownership";
import { asAppLocale, parseStartIntent, resolveStartSlot, START_INTENT_PARAM } from "@/lib/start-intent";
import { getReading } from "@/lib/store";
import { toSlug } from "@/lib/typeSlug";
import { adOfferIncludes, withoutPriceSegments } from "@/server/ad-unlock/offer-copy";
import { loadMonetizationSlot } from "@/server/ad-unlock/page-state";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { legacyBodyOpen } from "@/server/open-step/legacy-body-gate";
import { getNow } from "@/server/fortune-calendar/now-source";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { parsePaidMarker, periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getResultYearView } from "@/server/fortune-calendar/result-year-view";
import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";
import { getKeptDeepPanels } from "@/server/groups/kept-view";
import { getResultGroupArea } from "@/server/groups/result-group-area";
import { getReportView } from "@/server/open-step/report-view";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { loadFreeOpenReport } from "@/server/paid-sale/free-open-report";
import { getReactionStore, type ReactionValue } from "@/server/reactions/reaction-store";
import { assembleResultBody, insertSectionAfter, paidSlotInputOf } from "@/server/result-view/assemble";
import { getCreatorCheck } from "@/server/result-view/creator-check";
import { REACTION_ITEMS_MIN } from "@/server/result-view/reaction-items";
import { REACTION_KEY_LOCALE } from "@/server/result-view/reaction-keys";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";
import { getResultSectionGroupMessages } from "@/server/result-view/section-groups";


type Params = {
  params: Promise<{ locale: string; id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/** 개인 결과는 검색에 잡히면 안 된다. 남의 결과가 색인되는 건 사고다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  // 제목과 설명만 적는다. `openGraph` 를 직접 적으면 `opengraph-image` 의 유형 그림이 카드에서 빠질 수 있다.
  return { title: ui.result.metaTitle, description: recipientCopy(locale).cardBody, robots: { index: false, follow: false } };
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
  // 반응 항목 키는 정본(`ko`) 읽기로 정한다(ADR-0049). 창작자이고 화면 언어가 `ko` 가 아닐 때만 한 번 더 읽는다.
  const canonicalReading =
    isCreator && locale !== REACTION_KEY_LOCALE
      ? await getResultReadingSource().reading(id, REACTION_KEY_LOCALE, now)
      : null;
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
  // 올해·그룹 자리는 문구를 마친 언어(`FORTUNE_CALENDAR_LOCALES`)에만 있다.
  const calendarLocale = isFortuneCalendarLocale(locale);
  const calendarCopy = calendarLocale ? fortuneScreens(locale) : undefined;
  const yearOpen = calendarLocale && isPhaseReleased("year");
  if (weekOpen) {
    await recordWeeklyView(
      { kind: "result", targetId: id, now, headers: await headers() },
      { store: getWeeklyViewStore() },
    );
  }

  // 문구가 있는 언어이고 올해 단계가 열렸을 때만 올해 자리를 만든다.
  const query = await searchParams;
  const stringOf = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
  let yearView: ResultYearView | null = null;
  if (yearOpen) {
    yearView = await getResultYearView(id, now, { year: stringOf(query?.year), paid: stringOf(query?.paid) }, undefined, locale);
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

  // 문구가 있는 언어이고 그룹 단계가 열렸을 때만 쿠키를 읽어 그룹 자리와 남은 판을 만든다.
  const groupOpen = calendarLocale && isPhaseReleased("group");
  let groupBlock: JSX.Element | null = null;
  let keptBlock: ReactNode = null;
  let keptTitle = "";
  if (groupOpen) {
    const cookieHeader = (await headers()).get("cookie");
    const groupArea = await getResultGroupArea(id, locale, cookieHeader);
    const keptPanels = await getKeptDeepPanels(id, cookieHeader, undefined, locale);
    const keptPaid = parsePaidMarker(stringOf(query?.paid));
    if (groupArea !== null) {
      const groupAreaView = <GroupArea resultId={id} locale={locale} links={groupArea.links} copy={calendarCopy} />;
      const groupSlot =
        resolveStartSlot({ intent: startIntent, hasGroupSlot: true, hasMatchInviteSlot: false }) === "group" &&
        startMessages !== null;
      // 그룹 자리는 다음 행동 덩어리의 끝에 둔다(ADR-0029 2.1). 그룹 카드로 들어왔으면 시작 자리로 감싸
      // 들어온 목적인 그룹 만들기 버튼을 바로 알아보게 한다(TC-epic-20261102-004).
      groupBlock = groupSlot ? (
        <StartSlot intent="group" heading={startMessages.slotHeading}>
          {groupAreaView}
        </StartSlot>
      ) : (
        groupAreaView
      );
    }
    const firstPanel = keptPanels[0];
    if (firstPanel) {
      keptTitle = keptPanelMessages(calendarCopy).title(firstPanel.year);
      keptBlock = (
        <>
          {keptPanels.map((panel) => {
            // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 서버에서 떼고 나머지만 넘긴다.
            const { pastItem: _unusedPastItem, ...deepMessages } = periodDeepMessages(calendarCopy, "group-deep", String(panel.year), false);
            return (
              <KeptDeepPanel
                key={panel.purchaseId}
                resultId={id}
                panel={panel}
                copy={calendarCopy}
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
  // 결제 미확인 갈래의 제목과 안내는 영어와 한국어만 있어 그 밖의 언어는 영어로 읽는다.
  const reportLocale = copyLocaleOf(locale);
  const reportView = await getReportView("luck-deep", id, undefined, reportLocale);
  // 요청마다 접속 나라로 판매 제안을 정한다. 판매 불가(EU·영국)면 안내 카드 대신 판매 안내 문장을 낸다.
  const saleContext = await getSaleContext(reportLocale);
  const offer = resolveSaleOffer(saleContext, "luck-deep");
  // 궁합 안내 줄의 가격도 같은 접속 나라의 궁합 판매 제안으로 적는다. 국내 가격표와 다른 가격(해외 2,900원)일 때만 바뀐다.
  const matchCtaNote = withOfferPrice(t.matchCtaNote, resolveSaleOffer(saleContext, "match-deep"), reportLocale);
  // 계약 내용 줄과 지우기 버튼은 결과를 만든 브라우저에만 보인다.
  const owner = await isOwner(id);
  const receipt = receiptForOwner(
    owner,
    purchase,
    products(locale)["luck-deep"],
    receiptBusiness(locale),
    locale,
  );
  // 결과를 만든 브라우저에 성별부터 받을지, 이 에픽 전에 연 리포트 본문을 그릴 수 있는지 정한다.
  const view = genderPickView({
    hasLuckReport: luckReport !== null,
    hasGender: stored.input.gender !== undefined,
    owner,
  });
  // 판정 순서는 무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로다(ADR-0069 2.8).
  // 무료 열기면 산 결과와 같은 리포트 자리로 두고 안내 카드·광고·구매 진입을 만들지 않는다.
  const freeOpen = isFreeOpen();
  // 열 해 흐름의 나이 구간은 태어난 해를 드러낸다. 날짜 별명의 월일과 띠를 더하면 생년월일이 정해지므로 받은 사람에게는 만들지 않는다.
  const freeReportHidden = freeOpen && !isCreator;
  const freeReport =
    freeOpen && !freeReportHidden ? await loadFreeOpenReport("luck-deep", id, now, appLocaleOf(locale)) : null;
  // 유료 안내 자리에 무엇을 그릴지는 조립의 판정 하나로 정한다. 산 결과 → 닫힌 언어 판 → 판매 열림 → 판매 불가 순서다.
  const slotInput = freeOpen
    ? { purchased: true, saleOpen: false, salesOffSlot: "notice" as const }
    : paidSlotInputOf({
        reportView,
        legacyBodyOpen: legacyBodyOpen(reportView, purchase),
        locale,
        reportLocale,
        offer,
      });
  // 결제 화면은 열 해 흐름의 첫 장이 없는 결과(성별 없이 만든 결과)를 결과 화면으로 되돌려 보낸다(`checkout-page.tsx`).
  // 그런 결과에 카드·진입을 그리면 눌러도 제자리로 돌아오는 막힌 길이라 구매 진입을 두지 않는다.
  const sellable = luckReport?.chapters[0] !== undefined;
  // 광고 열기 갈래는 구매 흔적이 없고 ko·en 화면이며 팔 수 있는 결과에서만 읽는다(ADR-0037). 그 밖에는 이 칸이 비어 결제 모드와 같다.
  const monetization =
    !freeOpen && reportView.kind === "unchanged" && !legacyBodyOpen(reportView, purchase) && locale === reportLocale && sellable
      ? await loadMonetizationSlot("luck-deep", id)
      : undefined;
  const adSlot = monetization !== undefined && monetization.kind !== "unchanged" ? monetization : null;
  // 안내 카드를 그리는 결과에는 luck-deep 진입을 둔다. 카드 버튼과 진입은 같은 결제 화면을 연다.
  const guideCardShown = !slotInput.purchased && slotInput.saleOpen && sellable;
  // 팔 수 없는(성별 없이 만든) 결과에 카드 대신 성별 고르기를 그리는 갈래다. 아래 `guideCard` 의 GenderPick 갈래와 같은 조건이다.
  // 이 렌더도 판매 자리를 그렸으므로 진입을 두고 성별 고르기 구획으로 보낸다(ADR-0027 2.3 「판매 자리가 있으면 진입이 있다」).
  const genderPickShown = !slotInput.purchased && slotInput.saleOpen && !sellable && view === "pick";
  const checkoutHref = luckDeepCheckoutTarget(reportLocale, id).href;
  const entryHref = guideCardShown ? checkoutHref : genderPickShown ? `#${GENDER_PICK_ANCHOR}` : null;
  // 진입은 판매가 열린 ko·en 에서만 그려지므로 금액 글의 언어는 판매 문맥과 같은 reportLocale 로 낸다.
  const entryLabel =
    entryHref !== null && offer.kind === "sell"
      ? luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, reportLocale))
      : null;

  let yearBlock: ReactNode = null;
  if (yearView !== null) {
    const paidYear = yearView.paid?.kind === "year" ? String(yearView.paid.year) : null;
    // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 서버에서 떼고 나머지만 넘긴다.
    const { pastItem, ...currentMessages } = periodDeepMessages(calendarCopy, "year-deep", String(yearView.year), true);
    const buyHref = periodCheckoutPath({ product: "year-deep", subjectId: id, locale });
    const resultPath = localePath(locale, `/result/${id}`);
    const items = yearView.pastYears.map((year) => ({
      periodKey: String(year),
      label: pastItem(String(year)),
      href: `${resultPath}?year=${year}`,
    }));
    const selected = yearView.selected;
    const { pastItem: _unusedPastItem, ...selectedMessages } = periodDeepMessages(
      calendarCopy,
      "year-deep",
      selected?.periodKey ?? String(yearView.year),
      false,
    );
    yearBlock = (
      <>
        <YearArea view={yearView} messages={yearAreaMessages(calendarCopy)} />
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

  // 올해 구획은 올해 단계가 열렸을 때만 `luck_flow` 뒤에 끼운다. 남은 판은 있을 때만 목록 끝에 붙인다.
  // 묶음 소제목은 화면 로캘 글이다. 판매 문맥 언어(reportLocale)와 달리 ko·en 밖 로캘도 그 로캘로 읽는다.
  const groupMessages = getResultSectionGroupMessages(locale);
  let model = assembleResultBody({
    reading,
    isCreator,
    saved: savedReactions,
    messages: getResultLayoutMessages(locale),
    // 자리를 빼는 갈래(닫힌 언어 판의 사지 않은 결과)만 `omit` 이다.
    paidSlotShown: slotInput.salesOffSlot === "notice",
    luckDeepEntryShown: entryHref !== null,
    luckDeepEntryHref: entryHref,
    luckDeepEntryLabel: entryLabel,
    ...slotInput,
    nickname: stored.nickname ?? null,
    titleFallback: t.title,
    // 유형 해설 페이지 주소는 그 로캘의 유형 이름으로 짓는다. 결과에 보이는 이름은 앞말이 붙어 해설 페이지가 못 찾는다.
    typeSlug: toSlug(typeNames(locale)[reading.typeKey]?.name ?? reading.typeBlock.name),
    groupMessages,
    monetization,
    canonicalReading: canonicalReading ?? undefined,
  });
  if (yearBlock !== null) {
    model = insertSectionAfter(model, "luck_flow", { id: "year_fortune", title: t.thisYear, kind: "custom" }, groupMessages);
  }
  if (keptBlock !== null) {
    model = insertSectionAfter(model, "", { id: "kept_deep", title: keptTitle, kind: "custom" }, groupMessages);
  }
  if (model.fortuneSummary.lines.length === 0) console.error("result-view: 운세 요약 줄이 없다", id);
  if (isCreator && model.reactions?.items.length === 0) console.warn(`result-view: 반응 항목이 ${REACTION_ITEMS_MIN}개보다 적다`, id);
  // 진입을 그리지 않는 결과는 요소를 만들지 않는다. 그릴 때만 구매 버튼과 같은 주소의 글자 링크를 넘긴다.
  const luckDeepEntry =
    model.luckDeepEntryShown && model.luckDeepEntryHref !== null && model.luckDeepEntryLabel !== null ? (
      <LuckDeepEntry href={model.luckDeepEntryHref} label={model.luckDeepEntryLabel} />
    ) : null;

  // 무료 열기와 광고 갈래에서는 궁합 안내 줄의 가격 조각을 뺀다. 가격을 보이면 사야 한다고 읽힌다.
  const matchNote = freeOpen || adSlot !== null ? withoutPriceSegments(matchCtaNote) : matchCtaNote;
  const nickname = stored.nickname;
  const birthCell = birthCellView(stored.input, locale);

  // 다음 행동: 궁합 주 버튼 → 결과 공유 → 그룹 자리. 궁합 카드로 들어왔으면 덩어리째 시작 자리로 감싼다.
  const nextActions = (
    <NextActions
      matchHref={localePath(locale, `/invite/${id}`)}
      // 받은 사람에게는 위쪽 조각과 같은 글이다. 만든 사람은 ko·en 이 이 에픽 새 문구, 그 밖 로캘은 그 로캘 ui.json 의 궁합 주 버튼 글이다.
      matchLabel={
        !isCreator
          ? matchWithLabel(locale, nickname)
          : isEpicDictionaryLocale(locale) ? resultDictionary[locale].resultNext.matchButton : t.matchCta
      }
      matchNote={isCreator ? matchNote : recipientMatchNote(locale, matchNote)}
      share={<ShareBar path={`/result/${id}`} surface="result" />}
      group={groupBlock}
    />
  );

  // 근거 보기 끝 출처 줄은 조립이 `cross_compare` 구획에 실은 것이다. 접힌 본문도 서버 렌더 HTML 에 담긴다.
  const crossCompare = model.sections.find((s) => s.id === "cross_compare");
  const sourceNotes = crossCompare?.kind === "custom" ? (crossCompare.sourceNotes ?? []) : [];

  // 접힌 구획 가운데 문장이 아니라 화면 조각으로 그리는 본문이다.
  const customSectionBodies: Record<string, JSX.Element> = {
    lucky_items: <LuckyPanel lucky={lucky} t={ui.fortune} />,
    cross_compare: (
      <div className="space-y-3 pb-4">
        <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{t.howBody}</p>
        {/* 네 기둥을 알면 생년월일과 태어난 시각이 정해진다. 접힌 본문도 응답에 실리므로 받은 사람에게는 만들지 않는다. */}
        {isCreator ? (
          <>
            <BirthPlaceRow input={stored.input} locale={locale} t={t} />
            {systemSummaries(readings, locale).map((s) => (
              <div key={s.system} className="flex items-baseline gap-3 border-t border-(--kr-seam-line) pt-3">
                <span className={`${KR_CAPTION} w-20 shrink-0 text-(--kr-text-muted)`}>{s.name}</span>
                <span className={`${KR_BODY} min-w-0`}>{s.summary}</span>
              </div>
            ))}
          </>
        ) : (
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{t.howOwnerOnly}</p>
        )}
        {sourceNotes.map((note) => <SourceNote key={note.system} note={note} locale={locale} />)}
        <MethodLink locale={locale} uxKey="ux.method.01.from_result" />
      </div>
    ),
  };
  if (yearBlock !== null) customSectionBodies.year_fortune = <>{yearBlock}</>;
  if (keptBlock !== null) customSectionBodies.kept_deep = <>{keptBlock}</>;

  // 유료 안내 자리 안에 들어갈 세 갈래다. 조립이 고른 `model.paidSlotContent` 하나만 만든다.
  const luckDeepProduct = products(locale)["luck-deep"];
  const guideButtonLabel = getGuideCardMessages(reportLocale).buttonLabel;
  // 판매가 열린 사지 않은 결과는 결제 화면으로 가는 안내 카드다. 이 화면에서는 결제를 시작하지 않는다.
  // 성별 없이 만든 결과(팔 수 없는 결과)는 카드를 그리지 않고 결과를 만든 브라우저에만 성별 고르기를 둔다. 남의 브라우저에는 아무것도 없다.
  const guideCard =
    model.paidSlotContent !== "guide_card" ? null : sellable ? (
      <PurchaseGuideCard
        screen="03"
        product="luck-deep"
        href={checkoutHref}
        name={luckDeepProduct.name}
        intro={luckDeepProduct.tagline}
        includes={luckDeepProduct.includes}
        priceLabel={(offer.kind === "sell" ? formatPriceLine(offer, reportLocale) : null) ?? luckDeepProduct.priceLabel}
        buttonLabel={guideButtonLabel}
      />
    ) : view === "pick" ? (
      <GenderPick
        readingId={id}
        // 해외 접속이면 결제 화면과 같은 해외 가격(2,900원)을 보인다. 국내 가격표 그대로 두면 1,000원을 보고 들어가 2,900원을 낸다.
        product={withOfferProduct(luckDeepProduct, offer, reportLocale)}
        t={ui.genderPick}
      />
    ) : null;
  // 산 결과는 리포트 자리다. 결제 확인 뒤 구매는 getReportView 가 그리고 이 에픽 전에 연 본문은 열 해 흐름을 그대로 보인다.
  // 무료 열기는 구매 여부와 상관없이 만든 브라우저에 같은 리포트를 모두 보인다. 계약 내용 줄도 두지 않는다(구매 여부 표시 없음).
  // 받은 사람에게는 자리째 없고 한 단이 된다.
  // 성별 없이 만든 결과를 만든 브라우저에는 가격 없는 성별 고르기를 그 아래 둔다. 고르면 열 해 흐름 리포트가 된다.
  // 성별 없이 만든 결과에 펼칠 풀이가 없으면 고장이 아니라 아직 없는 풀이다. 만든 사람에게는 성별 고르기를, 남에게는 아무것도 보이지 않는다.
  const freeReportMissing = freeReport !== null && freeReport.sections.length === 0 && stored.input.gender === undefined;
  const reportArea =
    model.paidSlotContent !== "report_area" || freeReportHidden || (freeReportMissing && view !== "pick") ? null : freeReport !== null ? (
      <PatchGrid columns={1}>
        {!freeReportMissing && (
          <FreeOpenReport
            locale={appLocaleOf(locale)}
            title={freeReport.title}
            sections={freeReport.sections}
            currentLabel={ui.fortune.now}
            reloadHref={localePath(locale, `/result/${id}`)}
          />
        )}
        {view === "pick" && <GenderPick readingId={id} product={luckDeepProduct} t={ui.genderPick} free />}
      </PatchGrid>
    ) : reportView.kind !== "unchanged" ? (
      <PatchGrid columns={1}>
        <ReportArea
          view={reportView}
          messages={getOpenStepMessages(locale)}
          unconfirmedMessages={getUnconfirmedMessages(reportLocale)}
          locale={reportLocale}
        />
        {receipt && (
          <Patch tone="kr-saemosi">
            <PurchaseReceipt fields={receipt} t={ui.receipt} />
          </Patch>
        )}
      </PatchGrid>
    ) : view === "paywall" && luckReport ? (
      <LuckReportView report={luckReport} settled={purchase?.settled ?? false} receipt={receipt} t={ui} />
    ) : null;
  // 광고 모드는 광고 열기 카드다. 「상세 풀이 보기」 는 결제 화면 주소로 가고 광고로 연 본문은 그 주소에서 그린다.
  const rewardCard =
    model.paidSlotContent !== "reward_card" || adSlot === null ? null : (
      <RewardCard
        slot={adSlot}
        product="luck-deep"
        subjectId={id}
        locale={reportLocale}
        productName={luckDeepProduct.name}
        intro={luckDeepProduct.tagline}
        includes={adOfferIncludes("luck-deep", luckDeepProduct.includes)}
        messages={getAdUnlockMessages(reportLocale)}
        detailHref={checkoutHref}
      />
    );
  // 판매 불가 나라(EU·영국 등)는 그 판의 판매 안내 문장이다. 결제 화면으로 가는 링크가 없다.
  const salesOffNotice =
    model.paidSlotContent !== "sales_off" ? null : (
      <OfferArea offer={offer} locale={reportLocale} messages={getSaleMessages(reportLocale)} checkoutHref={checkoutHref} />
    );

  // 폭 1024 이상에서 두 단인지 한 단인지는 유료 안내 자리와 구매 상태로 한 번만 정한다(UXDR-0043).
  // 자리 안에 그릴 것이 없으면(성별 없이 만든 결과를 다른 브라우저로 열 때) 자리 요소가 없어 오른쪽 칸이 비므로 한 단이다.
  const layout = resultBodyLayout(
    paidSlotStateOf({
      paidSlotShown: renderedPaidSlotShown({
        paidSlotShown: model.paidSlotShown,
        slotRendered: (guideCard ?? reportArea ?? rewardCard ?? salesOffNotice) !== null,
      }),
      viewKind: freeOpen ? "opened" : reportView.kind,
    }),
  );

  return (
    // 머리줄이 서비스 이름 줄이다. 이 페이지에서 서비스 이름을 보이는 요소는 이 줄 하나라 틀이 서랍에서 이름을 뺀다(ADR-0054 2.3).
    // 두 단 폭 규칙은 틀(ResultPageFrame)의 클래스에 있다.
    <PageFrame
      locale={locale}
      pathname={`/result/${id}`}
      title={<ResultServiceNameLine name={isEpicDictionaryLocale(locale) ? getResultServiceName(locale) : ui.meta.brand} uxKey={RESULT_SERVICE_NAME_LINE_UX_KEY} />}
    >
      <ResultPageFrame
        layout={layout}
        uxKey={RESULT_LAYOUT_UX_KEY}
        header={
          isCreator ? (
            <ResultHeader title={model.title} />
          ) : (
            <>
              <ResultHeader title={recipientTitle(locale, nickname, ui.og.resultAlt)} />
              <RecipientResultEntry
                locale={locale}
                resultId={id}
                nickname={nickname}
                typeName={model.typeBlock.name}
                typeImageSrc={model.typeBlock.imageSrc}
                birthCellName={birthCell?.name}
              />
            </>
          )
        }
        pageEnd={
          <>
            {/* 읽기 본문이 끝난 자리다. */}
            <CalculationBasisNotice locale={appLocaleOf(locale)} />
            {matchSlot ? (
              <StartSlot intent="match" heading={startMessages.slotHeading}>
                {nextActions}
              </StartSlot>
            ) : (
              nextActions
            )}

            {/* 날짜 화면 셋은 모든 언어에, 신년 화면은 번역을 마친 언어에 있다. */}
            {appLocale !== null && (
              <section aria-labelledby="next-entries-title" className="mt-10">
                <h2 id="next-entries-title" className={`${KR_BRAND} mb-4 break-keep`}>
                  {dateToolCopy(appLocale).page.nextTitle}
                </h2>
                {isNewyearLocale(appLocale) && <NewyearResultEntry locale={appLocale} />}
                <DateToolEntryList locale={appLocale} place="result" />
                <DateToolEntryTracker place="result" />
              </section>
            )}

            {/* 결과를 만든 브라우저에만 보인다. 링크를 공유받은 사람은 지울 수 없다. */}
            {owner && (
              <DeleteReading
                readingId={id}
                locale={locale}
                t={ui.deleteReading}
                summaryUxKey="ux.epic_20261104.03.delete_result"
              />
            )}
          </>
        }
      >
        <div data-ux-key={uxKeyGL("02", "free_result")}>
          {/* result_body 직계 자식은 덩어리로 세므로 추적은 그 밖 이 래퍼 안에 둔다. */}
          <ResultViewTracker typeKey={reading.typeKey} />
          <ResultBody
            model={model}
            resultId={id}
            locale={locale}
            customSectionBodies={customSectionBodies}
            reactionMessages={getReactionMessages(locale)}
            luckDeepEntry={luckDeepEntry}
            guideCard={guideCard}
            reportArea={reportArea}
            salesOffNotice={salesOffNotice}
            rewardCard={rewardCard}
            afterSections={null}
            layout={layout}
            birthCell={birthCell}
            typeAction={
              isCreator ? (
                <>
                  <SendResultButton resultId={id} label={recipientCopy(locale).send} />
                  <Button
                    variant="secondary"
                    href={localePath(locale, `/invite/${id}`)}
                    uxKey={friendBoardUxKey("03", "match_button")}
                    className="w-auto!"
                  >
                    {friendBoardCopy(locale).resultButton}
                  </Button>
                </>
              ) : null
            }
          />
        </div>
      </ResultPageFrame>
    </PageFrame>
  );
}

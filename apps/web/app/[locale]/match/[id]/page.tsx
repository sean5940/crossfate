import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import {
  birthCellSeasonView,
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
import { DeleteMatch, DeleteReading } from "@/components/DeleteReading";
import { AREA_CLASS } from "@/components/fortune-calendar/area-style";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { ScrollToHash } from "@/components/fortune-calendar/ScrollToHash";
import { WeekArea, WeekNotices } from "@/components/fortune-calendar/WeekArea";
import { YearMatchLine } from "@/components/fortune-calendar/YearMatchLine";
import { periodDeepMessages, weekAreaMessages, yearMatchTitle } from "@/components/fortune-calendar/messages";
import { getMatchPaidItemsLabels, getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { friendBoardUxKey } from "@/components/invite/ux-key";
import { LockedMatchBody, LockedMatchTypeCards, LockedScoreCard } from "@/components/match/LockedMatchBody";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { formatPriceLine, isLocaleClosedOffer, resolveSaleOffer } from "@/server/global-launch/sale-offer";
import { ReportArea } from "@/components/open-step/ReportArea";
import { MatchShareBox } from "@/components/ShareBar";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { getGuideCardMessages, PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { MatchReportView } from "@/components/PremiumReports";
import { KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { GuestLinkPatch } from "@/components/recipient/GuestLinkPatch";
import { MatchNextPatch, VisitorMatchButton } from "@/components/recipient/MatchNextPatch";
import { recipientUxKey } from "@/components/recipient/ux-key";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, patchClass, PatchGrid } from "@/components/ui/Patch";
import { appLocaleOf, copyLocaleOf, localePath } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { publicPath } from "@/i18n/public-path";
import { getResultScreenMessages, isEpicDictionaryLocale } from "@/i18n/result-screen";
import { fmt } from "@/i18n/format";
import { friendBoardCopy } from "@/i18n/friend-board";
import { pageContext } from "@/i18n/server";
import { finishAfterResponse } from "@/lib/after-response";
import { typeArtSrcForArt } from "@/lib/design/type-art-path";
import { cleanNickname } from "@/lib/nickname";
import { findUnlockedPurchase } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { getMatch, getReading } from "@/lib/store";
import { adOfferIncludes } from "@/server/ad-unlock/offer-copy";
import { loadMonetizationSlot } from "@/server/ad-unlock/page-state";
import { getMatchWeekView } from "@/server/fortune-calendar/match-week-view";
import { getNow } from "@/server/fortune-calendar/now-source";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { matchHasPurchase, matchOwnership } from "@/server/invite/match-owner";
import { isMyTest } from "@/server/invite/same-person";
import { matchPageMode } from "@/server/open-step/legacy-body-gate";
import { getReportView } from "@/server/open-step/report-view";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { loadFreeOpenReport } from "@/server/paid-sale/free-open-report";
import { FreeOpenReport } from "@/components/paid-sale/FreeOpenReport";

/** 이름이 길면 두 버튼이 같은 폭 안에서 줄을 바꾼다. */
const RESULT_LINK_CLASS = "min-w-0 flex-1 [overflow-wrap:anywhere]";

/** 고른 지난 주의 자리다. 지난 주를 고르면 화면이 새로 열리므로 이 자리로 바로 간다. */
const WEEK_PICKED_ID = "week-picked";

type Params = {
  params: Promise<{ locale: string; id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  // 제목과 설명만 적는다. `openGraph` 를 직접 적으면 `opengraph-image` 그림이 카드에서 빠질 수 있다.
  return { title: ui.match.metaTitle, description: ui.share.match.shareText, robots: { index: false, follow: false } };
}

/** 궁합과 두 사람의 결과, 이 브라우저가 만든 쪽을 함께 읽는다. 궁합이나 한쪽 결과가 없으면 null 이다. */
async function readMatch(id: string) {
  const match = await getMatch(id);
  if (!match) return null;
  const ownership = await matchOwnership(match);
  const [a, b, bought] = await Promise.all([
    getReading(match.a),
    getReading(match.b),
    ownership.boardId === null ? false : matchHasPurchase(id),
  ]);
  return a && b ? { ...ownership, match, a, b, bought } : null;
}

export default async function MatchPage({ params, searchParams }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.match;
  const { id } = await params;
  const query = await searchParams;
  const stringOf = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
  // 이번 주 단계가 열렸으면 기준 시각을 요청마다 한 번만 읽어 열람 기록과 이번 주 뷰가 같이 쓴다.
  const now = isPhaseReleased("week") ? getNow() : null;
  // 문구가 있는 언어(`FORTUNE_CALENDAR_LOCALES`)이고 이번 주 단계가 열렸을 때만 이번 주 자리를 만든다.
  const calendarCopy = isFortuneCalendarLocale(locale) ? fortuneScreens(locale) : undefined;
  // 결제 미확인 갈래의 제목과 안내는 영어와 한국어만 있어 그 밖의 언어는 영어로 읽는다.
  const reportLocale = copyLocaleOf(locale);
  // 판정 순서는 무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로다(ADR-0069 2.8).
  // 무료 열기면 잠금 갈래를 건너뛰고 점수·유료 항목·리포트를 모두 펼친다. 구매 여부와 상관없이 같은 화면이다.
  const freeOpen = isFreeOpen();

  // 서로의 답을 기다리지 않는 읽기는 한꺼번에 시작한다. 하나씩 기다리면 데이터베이스를 열 번 넘게 오가 화면이 2초 늦게 뜬다.
  const [found, purchase, reportView, weekView] = await Promise.all([
    readMatch(id),
    // 궁합은 점수부터 유료다(products.ts). 한 사람이 열면 같은 링크로 둘 다 본다.
    findUnlockedPurchase("match-deep", id),
    // 열기 전인지 연 뒤인지는 이 한 곳에서 정한다. 무료 열기는 그 구분 없이 펼치므로 읽지 않는다.
    freeOpen ? { kind: "unchanged" as const } : getReportView("match-deep", id, undefined, reportLocale),
    isFortuneCalendarLocale(locale) && now !== null
      ? getMatchWeekView(id, now, { week: stringOf(query?.week), paid: stringOf(query?.paid) }, undefined, locale)
      : null,
  ]);
  if (!found) notFound();
  const { match, a, b, ownsA, ownsB, boardId, bought } = found;

  // 열람 기록은 로캘과 상관없이 남긴다. 실패해도 던지지 않는다.
  if (now !== null) {
    await finishAfterResponse(
      recordWeeklyView({ kind: "match", targetId: id, now, headers: await headers() }, { store: getWeeklyViewStore() }),
    );
  }

  const fallback = fallbackNames(locale);
  const nicknameA = cleanNickname(a.nickname);
  const nicknameB = cleanNickname(b.nickname);
  const nameA = nicknameA ?? fallback.first;
  const nameB = nicknameB ?? fallback.second;

  const readingsA = computeAll(a.input, FIXED_READING_REFERENCE_TIME);
  const readingsB = computeAll(b.input, FIXED_READING_REFERENCE_TIME);
  const crossA = crossRead(readingsA);
  const crossB = crossRead(readingsB);
  const reading = matchRead(crossA, crossB);

  const profileA = buildProfile(crossA, nicknameA, locale);
  const profileB = buildProfile(crossB, nicknameB, locale);
  const profile = buildMatchProfile(reading, { name: nameA, profile: profileA }, { name: nameB, profile: profileB }, locale);
  const faceOf = ({ typeArt, typeName }: typeof profileA) => ({ art: typeArt, alt: fmt(ui.art.imageAlt, { name: typeName }) });

  // 개인 결과의 자기 칸 이름은 태어난 달과 날이 풀린다. 이 화면은 그대로 남에게 보내는 화면이라 계절과 띠로 지은 이름만 보인다.
  const seasonCells = [birthCellSeasonView(a.input, locale), birthCellSeasonView(b.input, locale)] as const;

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

  // 무료 열기에서는 점수가 첫 화면에 들어오게 한 줄 운세까지만 맨 앞에 두고 나머지는 리포트 뒤로 보낸다.
  let weekBlock: ReactNode = null;
  let weekMoreBlock: ReactNode = null;
  if (weekView !== null) {
    const matchPath = publicPath(locale, `/match/${id}`);
    const buyHref = periodCheckoutPath({ product: "week-deep", subjectId: id, locale });
    const paidWeek = weekView.paid?.kind === "week" ? weekView.paid.week : null;
    // pastItem 은 함수라 클라이언트 컴포넌트로 넘기지 못한다. 목록 라벨은 여기서 만든다.
    const { pastItem, ...currentMessages } = periodDeepMessages(calendarCopy, "week-deep", weekView.current.periodKey, true);
    const items = weekView.pastWeeks.map((key) => ({ periodKey: key, label: pastItem(key), href: `${matchPath}?week=${key}${freeOpen ? `#${WEEK_PICKED_ID}` : ""}` }));
    const selected = weekView.selected;
    const { pastItem: _unusedPastItem, ...selectedMessages } = periodDeepMessages(
      calendarCopy,
      "week-deep",
      selected?.periodKey ?? weekView.current.periodKey,
      false,
    );
    const weekMessages = weekAreaMessages(calendarCopy);
    const periods = (
      <>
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
          <>
            {/* 영역을 감싸면 그 안의 첫 영역이 되어 솔기 선을 잃는다. 그래서 바로 앞에 자리 표지만 둔다. */}
            <div id={WEEK_PICKED_ID}>
              <ScrollToHash id={WEEK_PICKED_ID} />
            </div>
            <PeriodDeepArea
              key={selected.periodKey}
              view={selected}
              messages={selectedMessages}
              buyHref={buyHref}
              showPaidNotice={paidWeek === selected.periodKey}
            />
          </>
        )}
      </>
    );
    weekBlock = (
      <PatchGrid columns={1} className="mb-4">
        <Patch tone="kr-saemosi" weave>
          <WeekArea view={weekView} messages={weekMessages} notices={!freeOpen} />
          {!freeOpen && periods}
        </Patch>
      </PatchGrid>
    );
    if (freeOpen) {
      weekMoreBlock = (
        <Patch tone="kr-saemosi" weave>
          <section className={`${AREA_CLASS} *:first:mt-0!`}>
            <WeekNotices view={weekView} messages={weekMessages} />
          </section>
          {periods}
        </Patch>
      );
    }
  }

  // 그해 궁합 문장은 6축 점수가 그려지는(또는 들어올) 구획 바로 앞 형제다. 결제와 상관없이 단계가 열리면 늘 그린다.
  const yearMatchBlock =
    weekView !== null ? (
      <YearMatchLine
        year={weekView.yearMatch.year}
        line={weekView.yearMatch.line}
        title={yearMatchTitle(calendarCopy, weekView.yearMatch.year)}
      />
    ) : null;

  const header = (
    <h1 className={`${KR_HEADLINE} mb-2 break-keep [overflow-wrap:anywhere]`}>
      {nameA} <span className="text-(--kr-text-muted)">x</span> {nameB}
    </h1>
  );

  // 보내는 주소는 지금 궁합 화면 주소다. origin 은 상자가 마운트 뒤에 붙인다.
  const sharePath = publicPath(locale, `/match/${id}`);

  // 두 결과 가운데 이 브라우저가 만든 쪽. 초대받아 생일을 넣은 사람은 보통 b 다.
  // 그 사람은 자기 결과 화면을 거치지 않고 여기로 오므로 여기서도 지울 수 있게 한다.
  // 계약 내용 줄도 둘 중 한 쪽이라도 만든 브라우저에만 보인다. 링크만 받은 사람에게는 가린다.
  const ownId = ownsB ? match.b : ownsA ? match.a : null;
  const deletable = boardId !== null && !bought;
  const receipt = receiptForOwner(
    ownId !== null,
    purchase,
    products(locale)["match-deep"],
    receiptBusiness(locale),
    locale,
  );

  // 결과 화면의 유형 별명에서 태어난 달과 날이 풀린다. 그래서 그 결과를 만든 브라우저에만 링크를 둔다.
  const ownResults = [
    ...(ownsA ? [{ id: match.a, name: nameA }] : []),
    ...(ownsB ? [{ id: match.b, name: nameB }] : []),
  ];
  const boardCopy = friendBoardCopy(locale);
  const ownArea = (
    <>
      {ownResults.length > 0 && (
        <div className="mt-8 flex gap-2">
          {ownResults.map((result) => (
            <Button key={result.id} variant="secondary" href={localePath(locale, `/result/${result.id}`)} className={RESULT_LINK_CLASS}>
              {fmt(t.resultLink, { name: honor(result.name, locale) })}
            </Button>
          ))}
        </div>
      )}
      {deletable && (
        <DeleteMatch
          matchId={id}
          locale={locale}
          t={{ ...ui.deleteReading, ...boardCopy.deleteMatch }}
          summaryUxKey={friendBoardUxKey("02", "delete_match")}
        />
      )}
      {/* 바로 위 칸과 헷갈리지 않게 누구의 결과인지 적는다. */}
      {ownId && <DeleteReading readingId={ownId} locale={locale} t={{ ...ui.deleteReading, ...boardCopy.deleteMine }} />}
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
    // 광고 모드는 안내 카드 자리에 광고 열기 카드를 둔다. 「상세 풀이 보기」 는 결제 화면 주소로 간다.
    const paidSlot = adSlot !== null ? (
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
    ) : guideCardShown ? (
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
    ) : salesOffShown ? (
      <OfferArea offer={offer} locale={reportLocale} messages={getSaleMessages(reportLocale)} checkoutHref={checkoutHref} />
    ) : (
      <></>
    );

    return (
      <PageFrame locale={locale} pathname={`/match/${id}`}>
        <div className="max-w-2xl pt-4">
          {weekBlock}
          <div data-ux-key={uxKeyGL("03", "free_match")}>
            {header}
            <LockedMatchBody
              typeCards={
                <LockedMatchTypeCards
                  heading={matchMessages.typeCardsHeading}
                  note={(seasonCells[0] ?? seasonCells[1])?.basis}
                  people={[
                    { name: nameA, typeName: profileA.typeName, seasonName: seasonCells[0]?.name, imageSrc: typeArtSrcForArt(profileA.typeArt) },
                    { name: nameB, typeName: profileB.typeName, seasonName: seasonCells[1]?.name, imageSrc: typeArtSrcForArt(profileB.typeArt) },
                  ]}
                />
              }
              lockedScore={<LockedScoreCard points={t.points} note={lockedScoreNote} />}
              yearLine={yearMatchBlock}
              paidSlot={paidSlot}
              shareBox={<MatchShareBox state="locked" url={sharePath} title={matchMessages.shareTitle} surface="match" />}
              tail={
                <>
                  <PatchGrid columns={1} className="mt-8">
                    <MatchNextPatch locale={locale} boardId={boardId} />
                  </PatchGrid>
                  {ownArea}
                </>
              }
            />
          </div>
        </div>
      </PageFrame>
    );
  }

  // paid 가 참인 구획(강점 카드·부딪힘 카드)과 아래 조언은 궁합 유료 항목이다.
  // 열어보기 단계를 지나는 구매는 이 항목을 ReportArea 가 연 뒤에만 그린다.
  const legacy = mode === "legacy" || mode === "free_open";
  // 무료 열기에서는 점수 바로 뒤가 다음 사람을 부르는 자리다. 초대받은 사람은 자기 링크를 보내고 링크만 받은 사람은 자기 궁합을 보러 간다.
  // 두 경우 모두 공유 상자를 끝으로 내린다. 산 궁합은 공유 상자가 다시 여는 유일한 길이라 자리를 바꾸지 않는다.
  const visitorFirst = freeOpen && boardId === null;
  // 카카오톡 안에서 자기 링크를 시험한 사람은 초대한 사람이기도 하다. 만든 사람과 같은 차례로 보인다.
  const testedMyself = ownsB && isMyTest(b, a, new Set([match.b]));
  const nextFirst = !freeOpen || ownsA || testedMyself ? null : ownsB ? (
    <GuestLinkPatch
      locale={locale}
      myId={match.b}
      matchId={id}
      inviterName={nicknameA === undefined ? null : honor(nicknameA, locale)}
    />
  ) : (
    <MatchNextPatch locale={locale} boardId={null} variant="primary" />
  );
  const shareBox = (
    <MatchShareBox
      state="unlocked"
      url={sharePath}
      title={ui.share.match.title}
      note={ui.share.match.note}
      surface="match"
      quiet={nextFirst !== null}
    />
  );
  const freeReport = freeOpen ? await loadFreeOpenReport("match-deep", id, now ?? getNow(), appLocaleOf(locale)) : null;
  const sections = [
    { items: profile.strengths, title: t.strengthsTitle, intro: t.strengthsIntro, paid: true },
    { items: profile.frictions, title: t.frictionsTitle, intro: t.frictionsIntro, paid: true },
    { items: profile.ordinary, title: t.ordinaryTitle, intro: t.ordinaryIntro, paid: false },
  ];

  return (
    <PageFrame locale={locale} pathname={`/match/${id}`}>
      <div className="max-w-2xl pt-4">
        {weekBlock}
        <div data-ux-key={uxKeyGL("03", "free_match")}>
          {header}
          <PatchGrid columns={1}>
            {/* 점수 숫자와 게이지는 궁합 유료 항목이라 무료 기간 기록만 그린다. 제목·등급·총평은 늘 보인다. */}
            <MatchHero
              profile={profile}
              t={t}
              scoreVisible={legacy}
              faces={[faceOf(profileA), faceOf(profileB)]}
            />
            {nextFirst}
            <PeopleStrip profile={profile} cells={seasonCells} />
            {/* 산 궁합을 다시 여는 길은 이 주소뿐이다. 맨 아래에 두면 놓치므로 상단 소개 바로 밑에 둔다. */}
            {nextFirst === null && shareBox}

            {sections.map(
              (s) =>
                (legacy || !s.paid) &&
                s.items.length > 0 && <MatchSection key={s.title} title={s.title} intro={s.intro} items={s.items} t={ui} />,
            )}

            {/* 태어난 시각을 넣으면 점수가 달라질 수 있다. 누가 비웠는지는 말하지 않는다. */}
            {legacy && (a.input.time === undefined || b.input.time === undefined) && (
              <p data-ui="patch" className={`${patchClass("kr-saemosi")} ${KR_CAPTION} break-keep text-(--kr-text-muted)`}>
                {t.timeNote}
              </p>
            )}

            {legacy && <AdvicePanel items={profile.advice} t={t} />}

            {profile.neutral.length > 0 && (
              <MatchSection title={t.neutralTitle} intro={t.neutralIntro} items={profile.neutral} t={ui} />
            )}
          </PatchGrid>
        </div>

        <PatchGrid columns={1} className="mt-8">
          {/* 그해 궁합 문장 바로 다음 형제는 6축 점수가 그려지는 리포트 구획이어야 해서 무료 궁합 컨테이너 밖에 둔다. */}
          {yearMatchBlock}

          {/* 열기 전·연 뒤 구매는 리포트를 ReportArea 로 그린다. 기존 MatchReportView 는 무료 기간 기록만 남는다. */}
          {/* 이름표는 열기 전에도 넘긴다. 방금 연 구매가 같은 화면에서 궁합 유료 항목을 그리려면 미리 받아야 한다. */}
          {/* 무료 열기는 계약 내용 줄 없이 같은 리포트를 모두 보인다(구매 여부 표시 없음). */}
          {freeReport !== null ? (
            <FreeOpenReport
              locale={appLocaleOf(locale)}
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
              {receipt && (
                <Patch tone="kr-saemosi">
                  <PurchaseReceipt fields={receipt} t={ui.receipt} />
                </Patch>
              )}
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
          {weekMoreBlock}
          {nextFirst === null ? <MatchNextPatch locale={locale} boardId={boardId} /> : shareBox}
        </PatchGrid>

        {ownArea}
        {visitorFirst && (
          <VisitorMatchButton
            locale={locale}
            variant="secondary"
            uxKey={recipientUxKey("02", "visitor_button_end")}
            className="mt-6"
          />
        )}
      </div>
    </PageFrame>
  );
}

/** 두 사람 사이의 축을 한 갈래씩 묶은 조각이다. */
function MatchSection({
  title,
  intro,
  items,
  t,
}: {
  title: string;
  intro: string;
  items: readonly ComponentProps<typeof MatchCard>["item"][];
  t: ComponentProps<typeof MatchCard>["t"];
}) {
  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")}>
      <h2 className={`${KR_BRAND} break-keep`}>{title}</h2>
      <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{intro}</p>
      {items.map((n) => (
        <MatchCard key={n.item.def.id} item={n} t={t} />
      ))}
    </section>
  );
}

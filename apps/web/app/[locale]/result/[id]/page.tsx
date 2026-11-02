import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import {
  buildLuckReport,
  buildProfile,
  lifeChapters,
  luckChapters,
  luckyItems,
  products,
  systemSummaries,
  thisYearLine,
} from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";

import { DomainSectionView } from "@/components/DomainSection";
import {
  LifeFlow,
  LuckFlow,
  LuckyPanel,
  ProfileHero,
  SeenVsReal,
  StatBoard,
} from "@/components/FortunePanels";
import { DeleteReading } from "@/components/DeleteReading";
import { GenderPick } from "@/components/GenderPick";
import { shouldOmitPaidOffer } from "@/server/paid-sale/paid-sale-gate";
import { getOpenStepMessages } from "@/components/open-step/messages";
import { getUnconfirmedMessages } from "@/components/global-launch/unconfirmed-messages";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { offerCheckoutHref } from "@/components/global-launch/offer-href";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { isOffListPrice, resolveSaleOffer, withOfferPrice, withOfferProduct } from "@/server/global-launch/sale-offer";
import { ReportArea } from "@/components/open-step/ReportArea";
import { Paywall } from "@/components/Paywall";
import { BirthPlaceRow } from "@/components/place/BirthPlaceRow";
import { LuckChapterCard } from "@/components/premium/LuckChapterCard";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { LuckReportView } from "@/components/PremiumReports";
import { ShareBar } from "@/components/ShareBar";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { KeptDeepPanel } from "@/components/fortune-calendar/KeptDeepPanel";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { YearArea } from "@/components/fortune-calendar/YearArea";
import { GROUP_AREA_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo, YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { resultUxKey } from "@/components/result-layout/ux-key";
import { localePath, type AppLocale } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { genderPickView } from "@/lib/genderPick";
import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
import { receiptBusiness, receiptForOwner } from "@/lib/receipt";
import { isOwner } from "@/lib/ownership";
import { getReading } from "@/lib/store";
import { hasTypeArt } from "@/lib/typeArt";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";
import { legacyBodyOpen } from "@/server/open-step/legacy-body-gate";
import { getNow } from "@/server/fortune-calendar/now-source";
import { isKoreanLocale, parsePaidMarker, periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getResultYearView } from "@/server/fortune-calendar/result-year-view";
import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";
import { getKeptDeepPanels } from "@/server/groups/kept-view";
import { getResultGroupArea } from "@/server/groups/result-group-area";
import { getReportView } from "@/server/open-step/report-view";
import { getReactionStore, type ReactionValue } from "@/server/reactions/reaction-store";
import { getCreatorCheck } from "@/server/result-view/creator-check";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";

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
  const baseReading = await getResultReadingSource().reading(id, locale);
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

  // 기준 시각은 요청마다 한 번만 읽어 열람 기록과 올해 뷰가 같이 쓴다.
  // 열람 기록은 이번 주 단계가 열렸을 때 로캘과 상관없이 남기고 실패해도 던지지 않는다.
  const weekOpen = isPhaseReleased("week");
  const yearOpen = isKoreanLocale(locale) && isPhaseReleased("year");
  const now = weekOpen || yearOpen ? getNow() : null;
  if (weekOpen && now !== null) {
    await recordWeeklyView(
      { kind: "result", targetId: id, now, headers: await headers() },
      { store: getWeeklyViewStore() },
    );
  }

  // 한국어이고 올해 단계가 열렸을 때만 올해 자리를 만든다.
  const query = await searchParams;
  const stringOf = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
  let yearView: ResultYearView | null = null;
  if (yearOpen && now !== null) {
    yearView = await getResultYearView(id, now, { year: stringOf(query?.year), paid: stringOf(query?.paid) });
  }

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
  let keptBlock: ReactNode = null;
  let keptTitle = "";
  if (groupOpen) {
    const cookieHeader = (await headers()).get("cookie");
    const groupArea = await getResultGroupArea(id, locale, cookieHeader);
    const keptPanels = await getKeptDeepPanels(id, cookieHeader);
    const keptPaid = parsePaidMarker(stringOf(query?.paid));
    if (groupArea !== null) groupBlock = <GroupArea resultId={id} locale={locale} links={groupArea.links} />;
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

  const readings = computeAll(stored.input);
  const cross = crossRead(readings);
  const profile = buildProfile(cross, stored.nickname, locale);
  const lucky = luckyItems(readings, locale);
  const chapters = lifeChapters(readings, locale);
  const luck = luckChapters(readings, locale);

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
  // 영어 판매는 해외 판매 스위치가 켜졌을 때만 연다. 판매가 닫힌 언어 판이어도 산 결과에는 유료 안내 자리를 둔다(UXDR-0020).
  const omitPaidOffer = shouldOmitPaidOffer(locale, purchased, saleContext.globalLaunch);
  const offerUnavailable = offer.kind === "unavailable";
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
  const unknownAccessOffer = saleContext.globalLaunch && saleContext.access === "unknown";
  const showOffer =
    reportUnopened && !(domesticOffer && (omitPaidOffer || legacyOfferShown || !unknownAccessOffer));

  // 성격, 애정, 직업, 재물 순으로 놓고 시기는 인생 흐름 뒤에 붙인다.
  const ordered = ["A", "C", "D", "B"]
    .map((d) => profile.sections.find((s) => s.domain === d))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const timing = profile.sections.find((s) => s.domain === "E");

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

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>
      <h1 className="mt-3 mb-7 font-display text-2xl font-bold text-[var(--color-muted)]">
        {t.title}
      </h1>

      <div data-ux-key={uxKeyGL("02", "free_result")}>
      <ProfileHero
        profile={profile}
        lucky={lucky}
        artAvailable={hasTypeArt(profile.typeArt)}
        t={ui.fortune}
      />

      {!stored.input.time && (
        <p className="mt-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
          {t.noTime}
        </p>
      )}

      <StatBoard profile={profile} t={ui.fortune} />
      <SeenVsReal profile={profile} t={ui.fortune} />

      {ordered.map((section) => (
        <DomainSectionView key={section.domain} section={section} t={ui.verdict} />
      ))}

      <LifeFlow chapters={chapters} t={ui.fortune} />
      <LuckFlow chapters={luck} t={ui.fortune} />

      {yearBlock ?? (
        <section className="mt-10 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
            {t.thisYear}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">
            {thisYearLine(readings, locale)}
          </p>
        </section>
      )}

      {timing && <DomainSectionView section={timing} t={ui.verdict} />}

      {profile.cautions.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">{t.cautionsTitle}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {t.cautionsIntro}
          </p>
          <ul className="mt-4 space-y-2.5">
            {profile.cautions.map((c) => (
              <li
                key={c.title}
                className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
              >
                <p className="text-[14px] font-semibold text-[var(--color-gold-soft)]">
                  {c.title}
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <LuckyPanel lucky={lucky} t={ui.fortune} />
      </div>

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
          checkoutHref={offerCheckoutHref({
            locale,
            product: "luck-deep",
            subjectId: id,
            paywallRendered: paywallShown,
          })}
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

      {groupBlock}
      {keptBlock}

      {/* 계산 근거는 맨 뒤에 접어둔다. 신뢰를 위한 것이지 읽을거리가 아니다. */}
      <details className="mt-12">
        <summary className="cursor-pointer list-none rounded-full border border-[var(--color-line)] px-4 py-2.5 text-center text-[13px] font-semibold text-[var(--color-muted)]">
          {t.howSummary}
        </summary>
        <div className="mt-4 space-y-2">
          <p className="text-[13px] leading-relaxed text-[var(--color-muted)]">
            {t.howBody}
          </p>
          <BirthPlaceRow input={stored.input} locale={locale} t={t} />
          {systemSummaries(readings, locale).map((s) => (
            <div
              key={s.system}
              className="flex items-baseline gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2.5"
            >
              <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">
                {s.name}
              </span>
              <span className="text-[13px]">{s.summary}</span>
            </div>
          ))}
        </div>
      </details>

      <ShareBar path={`/result/${id}`} />

      <div className="mt-8">
        <Link
          href={localePath(locale, `/invite/${id}`)}
          className="flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
        >
          {t.matchCta}
        </Link>
        <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
          {matchCtaNote}
        </p>
      </div>

      {/* 결과를 만든 브라우저에만 보인다. 링크를 공유받은 사람은 지울 수 없다. */}
      {owner && <DeleteReading readingId={id} locale={locale} t={ui.deleteReading} />}
    </main>
  );
}

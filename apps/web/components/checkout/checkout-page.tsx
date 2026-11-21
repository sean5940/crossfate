/**
 * luck-deep·match-deep 결제 화면 본문을 만든다. 결과·궁합 결제 route 두 곳과 시험 진입점(`checkoutPageElement`)이 함께 부른다.
 * 서버에서만 돈다. 부수 효과는 읽기뿐이고 시각은 호출자가 `now` 로 넘긴다(함수 안에서 시계를 읽지 않는다).
 *
 * 갈래(impl 판정 7). 위에서부터 차례로 본다:
 * - 결과·궁합이 없으면 404 이고 성별 없이 만든 결과는 그 결과 화면으로 보낸다.
 * - 이미 산 대상(열기 전·연 뒤·결제 확인 없는 무료 기간 기록. 개발용 결제가 이 기록을 남긴다)은 그 결과·궁합 화면으로 보낸다. 판매가 닫힌 언어나 EU·영국 접속이어도 같다.
 * - 구매 흔적이 없는데 광고 열기 갈래(광고 모드이거나 광고로 연 브라우저)면 판매 판정 없이 광고 열기 화면이나 상세 본문을 그린다(ADR-0037 2.2).
 * - 사지 않았으면 판매 스위치가 꺼진 언어는 404 이고 EU·영국 같은 판매 불가 접속은 결제 불가 안내 한 구획만 그린다.
 * 궁합 미리보기 축 계산처럼 무거운 계산은 이 판정을 모두 지난 뒤에 한다.
 */
import { notFound, redirect } from "next/navigation";
import type { JSX } from "react";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildLuckReport, buildMatchProfile, buildMatchReport, buildProfile, fallbackNames, products } from "@crossfate/narrate";

import { unlockReport } from "@/app/actions";
import { CheckoutUnavailable } from "@/components/global-launch/CheckoutUnavailable";
import { getSaleMessages } from "@/components/global-launch/sale-messages";
import { CHECKOUT_FOLD_MESSAGES_KO, getCheckoutFoldMessages } from "@/components/open-step/checkout-messages";
import { getCheckoutLegalMessages } from "@/components/open-step/legal-editions";
import { CheckoutForm, saleLegalHref } from "@/components/premium/CheckoutForm";
import { LuckChapterCard } from "@/components/premium/LuckChapterCard";
import { MatchAxisCard } from "@/components/premium/MatchAxisCard";
import type { AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { isOwner } from "@/lib/ownership";
import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
import { getMatch, getReading, type StoredMatch, type StoredReading } from "@/lib/store";
import { loadMonetizationSlot } from "@/server/ad-unlock/page-state";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { formatPriceLine, isLocaleClosedOffer, resolveSaleOffer, type SaleOffer } from "@/server/global-launch/sale-offer";
import { legacyBodyOpen } from "@/server/open-step/legacy-body-gate";
import { getReportView, type ReportView } from "@/server/open-step/report-view";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { adCheckoutContent } from "./ad-checkout";
import { CheckoutScreen } from "./CheckoutScreen";
import { MINOR_CANCEL_NOTICE_KO } from "./minor-notice";
import { getCheckoutScreenMessages } from "./screen-messages";

export interface CheckoutPageInput {
  product: PremiumProduct;
  id: string;
  locale: AppLocale;
  now: Date;
  /** 시험용이다. 넘기면 판매 제안 없이 대기·실패 표시를 처음부터 띄우는 폼을 그린다. 운영 route 는 넘기지 않는다. */
  phase?: "idle" | "pending" | "failed";
}

/** 미리보기에 넣을 리포트 한 부분과 결제자 이름 칸의 처음 값이다. */
interface CheckoutSubject {
  excerpt: JSX.Element;
  payerName: string;
}

/** 결제 주소를 연 사람이 갈 곳이다. `sell` 일 때만 결제 화면을 그린다. */
export type CheckoutRoute =
  | { kind: "purchased" }
  | { kind: "not_found" }
  | { kind: "unavailable" }
  | { kind: "sell"; offer: Extract<SaleOffer, { kind: "sell" }> };

/**
 * 이미 산 대상인지를 판매 불가 판정보다 먼저 본다. 판매가 닫힌 언어 판이나 EU·영국 접속이어도 산 사람은
 * 자기 리포트로 가야 한다. 결과 화면도 판매가 닫힌 언어 판에서 산 결과에는 유료 안내 자리를 둔다(UXDR-0020).
 *
 * `purchase` 는 환불되지 않은 구매 행이다(`findUnlockedPurchase`). 개발용 결제가 남기는 무료 기간 기록(`settled` 거짓)은
 * 리포트 갈래가 `unchanged` 로 남지만 결과·궁합 화면이 같은 판정(`legacyBodyOpen`)으로 본문을 연다.
 * 그 기록도 산 것으로 보고 화면으로 보낸다. 안 그러면 결제하기 뒤에 결제 화면이 다시 그려져 그 자리에 갇힌다.
 */
export function checkoutRoute(
  viewKind: ReportView["kind"],
  offer: SaleOffer,
  purchase: { settled: boolean } | null,
): CheckoutRoute {
  if (viewKind === "pre_open" || viewKind === "opened") return { kind: "purchased" };
  if (viewKind === "unchanged" && legacyBodyOpen({ kind: "unchanged" }, purchase)) return { kind: "purchased" };
  if (isLocaleClosedOffer(offer)) return { kind: "not_found" };
  if (offer.kind === "unavailable") return { kind: "unavailable" };
  return { kind: "sell", offer };
}

/**
 * 결과를 읽는다. 없으면 404 이고 성별 없이 만든 결과면 결과 화면으로 보낸다.
 * 성별이 없는지는 열 해 흐름 리포트가 나오는지로 알 수 있어 이 단계에서 리포트까지 계산한다.
 * 미리보기는 돌려준 함수를 부를 때 만든다.
 */
async function readLuckSubject(id: string, locale: AppLocale): Promise<() => Promise<CheckoutSubject>> {
  const stored = await getReading(id);
  if (!stored) notFound();
  const chapter = buildLuckReport(computeAll(stored.input, FIXED_READING_REFERENCE_TIME), locale)?.chapters[0];
  // 성별 없이 만든 결과는 열 해 흐름 리포트가 없다. 결과 화면이 성별부터 받는다.
  if (chapter === undefined) redirect(publicPath(locale, `/result/${id}`));
  return async () => ({
    excerpt: <LuckChapterCard chapter={chapter} t={getMessages(locale).ui} plain />,
    payerName: defaultPayerName(stored.nickname, await isOwner(id)),
  });
}

/**
 * 궁합과 두 결과를 읽는다. 하나라도 없으면 404 다. 미리보기 축 계산은 돌려준 함수를 부를 때 한다.
 * 그 계산은 궁합 화면(`match/[id]/page.tsx`)이 미리보기 축을 고르는 계산과 같다.
 */
async function readMatchSubject(id: string, locale: AppLocale): Promise<() => Promise<CheckoutSubject>> {
  const match = await getMatch(id);
  if (!match) notFound();
  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) notFound();
  return () => matchSubject(match, a, b, locale);
}

async function matchSubject(match: StoredMatch, a: StoredReading, b: StoredReading, locale: AppLocale): Promise<CheckoutSubject> {
  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;
  const readingsA = computeAll(a.input, FIXED_READING_REFERENCE_TIME);
  const readingsB = computeAll(b.input, FIXED_READING_REFERENCE_TIME);
  const crossA = crossRead(readingsA);
  const crossB = crossRead(readingsB);
  const profile = buildMatchProfile(
    matchRead(crossA, crossB),
    { name: nameA, profile: buildProfile(crossA, a.nickname, locale) },
    { name: nameB, profile: buildProfile(crossB, b.nickname, locale) },
    locale,
  );
  const axis = buildMatchReport(
    [...profile.strengths, ...profile.ordinary, ...profile.frictions, ...profile.neutral],
    crossA,
    crossB,
    readingsA,
    readingsB,
    nameA,
    nameB,
    locale,
  ).axes[0];
  if (axis === undefined) notFound();

  const ownId = (await isOwner(match.b)) ? match.b : (await isOwner(match.a)) ? match.a : null;
  return {
    excerpt: <MatchAxisCard axis={axis} t={getMessages(locale).ui} plain />,
    payerName: defaultPayerName(ownId === match.a ? a.nickname : b.nickname, ownId !== null),
  };
}

export async function checkoutPageContent({ product, id, locale, now, phase }: CheckoutPageInput): Promise<JSX.Element> {
  const loadSubject = product === "luck-deep" ? await readLuckSubject(id, locale) : await readMatchSubject(id, locale);
  const ui = getMessages(locale).ui;

  const reportView = await getReportView(product, id, undefined, locale);
  const purchase = await findUnlockedPurchase(product, id);
  // 광고 열기 갈래는 판매 판정보다 먼저 본다(ADR-0037 2.2). 구매 흔적이 있는 대상은 지금 갈래 그대로다.
  if (reportView.kind === "unchanged" && !legacyBodyOpen(reportView, purchase)) {
    const slot = await loadMonetizationSlot(product, id);
    if (slot.kind !== "unchanged") return adCheckoutContent({ slot, product, id, locale, loadSubject });
  }
  const route = checkoutRoute(reportView.kind, resolveSaleOffer(await getSaleContext(locale), product), purchase);
  if (route.kind === "purchased") {
    redirect(publicPath(locale, product === "luck-deep" ? `/result/${id}` : `/match/${id}`));
  }
  if (route.kind === "not_found") notFound();
  if (route.kind === "unavailable") {
    return (
      <CheckoutUnavailable
        product={product}
        messages={getSaleMessages(locale)}
        termsHref={saleLegalHref(locale, "terms")}
        refundHref={saleLegalHref(locale, "refund")}
        termsLabel={ui.paywall.termsLink}
        refundLabel={ui.paywall.refundLink}
      />
    );
  }

  const subject = await loadSubject();
  const productInfo = products(locale)[product];
  const screenMessages = getCheckoutScreenMessages(locale);
  // 접힘 안 청약철회 칸에는 판 표의 청약철회 안내 전체를 둔다(TC-017 기대값). 제한 사실 문장은 접힘 밖에도 따로 보인다.
  const foldMessages =
    locale === "ko"
      ? {
          ...CHECKOUT_FOLD_MESSAGES_KO,
          foldClose: screenMessages.foldClose,
          deliveryMethodHeading: screenMessages.foldDeliveryHeading,
          keepFullWithdrawalNotice: true,
        }
      : getCheckoutFoldMessages(locale);
  const adapter = paymentAdapter();
  const devNotice = adapter.notice ? ui.purchase[adapter.notice] : "";

  return (
    <CheckoutScreen
      product={product}
      productName={productInfo.name}
      priceLabel={formatPriceLine(route.offer, locale) ?? productInfo.priceLabel}
      minorNotice={locale === "ko" ? MINOR_CANCEL_NOTICE_KO : ui.paywall.minorsNote}
      intro={productInfo.tagline}
      preview={{ title: screenMessages.previewTitle, desc: screenMessages.previewDesc, excerpt: subject.excerpt }}
    >
      {/* 개발용 결제는 결제한 척하지 않는다. 결과 화면 결제 구획과 같은 문장·같은 조건으로 폼 위에 밝힌다. */}
      {!adapter.live && devNotice && (
        <p className="mb-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
          {devNotice}
        </p>
      )}
      <CheckoutForm
        product={productInfo}
        targetId={id}
        action={unlockReport}
        live={adapter.live}
        payerName={subject.payerName}
        sale={phase === undefined ? route.offer : undefined}
        initialPhase={phase}
        screen={{ messages: getCheckoutLegalMessages(locale, product, now), foldMessages }}
      />
    </CheckoutScreen>
  );
}

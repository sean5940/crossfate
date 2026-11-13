/**
 * luck-deep·match-deep 결제 화면 본문을 만든다. 결과·궁합 결제 route 두 곳과 시험 진입점(`checkoutPageElement`)이 함께 부른다.
 * 서버에서만 돈다. 부수 효과는 읽기뿐이고 시각은 호출자가 `now` 로 넘긴다(함수 안에서 시계를 읽지 않는다).
 *
 * 갈래(impl 판정 7):
 * - 결과·궁합이 없으면 404, 판매 스위치가 꺼진 언어도 404 다.
 * - EU·영국 같은 판매 불가 접속은 결제 불가 안내 한 구획만 그린다.
 * - 이미 산 대상(열기 전·연 뒤)과 성별 없이 만든 결과는 그 결과·궁합 화면으로 보낸다.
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
import { paymentAdapter } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";
import { getSaleContext } from "@/server/global-launch/access-country-source";
import { formatPriceLine, isLocaleClosedOffer, resolveSaleOffer } from "@/server/global-launch/sale-offer";
import { getReportView } from "@/server/open-step/report-view";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { CheckoutScreen } from "./CheckoutScreen";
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

async function luckSubject(id: string, locale: AppLocale): Promise<CheckoutSubject> {
  const stored = await getReading(id);
  if (!stored) notFound();
  const ui = getMessages(locale).ui;
  const chapter = buildLuckReport(computeAll(stored.input, FIXED_READING_REFERENCE_TIME), locale)?.chapters[0];
  // 성별 없이 만든 결과는 열 해 흐름 리포트가 없다. 결과 화면이 성별부터 받는다.
  if (chapter === undefined) redirect(publicPath(locale, `/result/${id}`));
  return {
    excerpt: <LuckChapterCard chapter={chapter} t={ui} plain />,
    payerName: defaultPayerName(stored.nickname, await isOwner(id)),
  };
}

/** 궁합 화면(`match/[id]/page.tsx`)이 미리보기 축을 고르는 계산과 같다. */
async function matchSubject(id: string, locale: AppLocale): Promise<CheckoutSubject> {
  const match = await getMatch(id);
  if (!match) notFound();
  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) notFound();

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
  const subject = product === "luck-deep" ? await luckSubject(id, locale) : await matchSubject(id, locale);
  const ui = getMessages(locale).ui;

  const offer = resolveSaleOffer(await getSaleContext(locale), product);
  if (isLocaleClosedOffer(offer)) notFound();
  if (offer.kind === "unavailable") {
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

  const reportView = await getReportView(product, id, undefined, locale);
  if (reportView.kind === "pre_open" || reportView.kind === "opened") {
    redirect(publicPath(locale, product === "luck-deep" ? `/result/${id}` : `/match/${id}`));
  }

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
      priceLabel={formatPriceLine(offer, locale) ?? productInfo.priceLabel}
      minorNotice={ui.paywall.minorsNote}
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
        sale={phase === undefined ? offer : undefined}
        initialPhase={phase}
        screen={{ messages: getCheckoutLegalMessages(locale, product, now), foldMessages }}
      />
    </CheckoutScreen>
  );
}

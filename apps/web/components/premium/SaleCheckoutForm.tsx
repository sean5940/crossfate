"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ChangeEvent, useEffect, useRef, useState } from "react";

import { confirmPayment, type FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { publicPath } from "@/i18n/public-path";
import type { CheckoutProduct } from "@/lib/analytics/events";
import { formatPriceLine, isOffListPrice, overseasChargeNotice, type SaleOffer } from "@/server/global-launch/sale-offer";

import { TrackOnMount } from "../analytics/TrackOnMount";
import { LoadingScreen } from "../LoadingScreen";
import {
  getCheckoutFoldMessages,
  getCheckoutSectionHeadings,
  getOpenStepCheckoutMessages,
} from "../open-step/checkout-messages";
import { CheckoutPayFlow } from "../global-launch/CheckoutPayFlow";
import { getCheckoutPaymentMessages } from "../global-launch/checkout-payment-messages";
import { checkoutStartOutcomeOf, type CheckoutStartOutcome } from "../global-launch/checkout-start-outcome";
import { getPaymentWindowOpener, type PaymentWindowOpener } from "../global-launch/payment-window";
import { getSaleMessages } from "../global-launch/sale-messages";
import { uxKeyGL } from "../global-launch/ux-key";
import type { CheckoutFormScreen } from "./CheckoutForm";
import { saleLegalHref, toAppLocale, withDomesticDefaults, withOverseasCustomer, type PayFlowDeps } from "./sale-checkout";
import { useSaleBuyerFields, type BuyerFieldsMode } from "./useSaleBuyerFields";

export interface SaleCheckoutFormProps {
  /** 기간 상품(week-deep)은 `ProductId` 가 아니라서 id 를 문자열로 받는다. */
  product: { id: string; priceLabel: string };
  targetId: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  live: boolean;
  payerName?: string;
  sale: Extract<SaleOffer, { kind: "sell" }>;
  payFlowDeps?: PayFlowDeps;
  /** 결제 진입 `<form>` 에 달 data-ux-key 다. 없으면 속성이 없다. */
  entryUxKey?: string;
  /** 결제 화면 안에 놓일 때 넘긴다. 규칙은 `CheckoutForm` 의 같은 prop 과 같다. */
  screen?: CheckoutFormScreen;
}

/**
 * 구매자 칸 갈래를 정한다.
 * - 엑심베이 채널: 이름·이메일(`eximbay`). 지금 판매 제안은 이 갈래를 내지 않는다.
 * - 국내 채널(KG이니시스)에서 해외 원화 가격으로 팔거나 영어 화면이면: 이름·해외 번호도 받는 휴대폰·이메일(`overseas`).
 * - 그 밖의 국내 채널: 이름·국내 휴대폰·이메일(`domestic`).
 */
function buyerModeOf(sale: Extract<SaleOffer, { kind: "sell" }>, locale: "ko" | "en"): BuyerFieldsMode {
  if (sale.channel === "eximbay") return "eximbay";
  return isOffListPrice(sale) || locale === "en" ? "overseas" : "domestic";
}

/**
 * 판매 제안이 있는 결제 구획이다. 가격 줄에 Key 를 달고 열어보기 다섯 요소를 `CheckoutPayFlow` 로 그린다.
 * 서버 액션 폼 제출 대신 누름마다 결제 시작 → 결제창 → 결제 확인을 클라이언트에서 잇는다.
 * 구매자 정보 칸 갈래는 `buyerModeOf` 가 정한다.
 */
export function SaleCheckoutForm({
  product,
  targetId,
  action,
  live,
  payerName = "",
  sale,
  payFlowDeps,
  entryUxKey,
  screen,
}: SaleCheckoutFormProps) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  const appLocale = toAppLocale(locale);
  const payFailedBack = useSearchParams().get("pay") === "failed";
  const [agreed, setAgreed] = useState(false);
  const [starting, setStarting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  // 개발용 결제(live 거짓)는 칸이 없다.
  const buyer = useSaleBuyerFields(live ? buyerModeOf(sale, appLocale) : "off", payerName);
  const confirmErrorRef = useRef<HTMLParagraphElement>(null);

  // 결제 확인 실패 안내가 화면 밖이면 보이는 곳으로 옮긴다.
  useEffect(() => {
    if (confirmError) confirmErrorRef.current?.scrollIntoView?.({ block: "center" });
  }, [confirmError]);

  async function baseStart(): Promise<CheckoutStartOutcome> {
    if (payFlowDeps) return payFlowDeps.start();
    const formData = new FormData();
    formData.set("locale", locale);
    formData.set("productId", product.id);
    formData.set("targetId", targetId);
    formData.set("consent", "on");
    // 서버가 접속 나라로 다시 판정한다. 손님이 본 통화와 금액을 함께 보내 서버 판정과 다르면 결제창을 열지 않는다.
    formData.set("offerCurrency", sale.currency);
    formData.set("offerAmount", String(sale.amount));
    const state = await action({}, formData);
    // 본 가격과 서버가 정한 가격이 다르면 화면을 다시 불러 새 가격을 보인다. 결제는 손님이 다시 누를 때 시작한다.
    if (state.rejectCode === "offer_changed") {
      window.location.reload();
      return new Promise<CheckoutStartOutcome>(() => {});
    }
    // 개발용 어댑터는 결제창 없이 구매를 기록하고 화면 갱신(revalidatePath)만 남긴다. 실패가 아니므로
    // 갱신된 화면이 이 구획을 갈아 끼울 때까지 진행 중 상태를 풀지 않는다.
    if (!state.checkout && !state.error) return new Promise<CheckoutStartOutcome>(() => {});
    return checkoutStartOutcomeOf(state);
  }

  async function start(): Promise<CheckoutStartOutcome> {
    setStarting(true);
    try {
      return await baseStart();
    } finally {
      setStarting(false);
    }
  }

  const baseOpener = payFlowDeps?.opener ?? getPaymentWindowOpener();
  const opener: PaymentWindowOpener =
    sale.channel === "domestic"
      ? withDomesticDefaults(baseOpener, { locale, productId: product.id, targetId, customer: buyer.customer })
      : withOverseasCustomer(baseOpener, buyer.customer);

  // 구매자 정보가 틀렸으면 결제를 시작하지 않는다.
  function beforeStart(): boolean {
    if (!buyer.validate()) return false;
    // 궁합은 열리면 화면 전체가 바뀌어 점수가 맨 위에 온다. 보내는 순간 맨 위로 올린다.
    if (product.id === "match-deep") window.scrollTo({ top: 0 });
    return true;
  }

  async function onPaid(result: { paymentId: string }): Promise<void> {
    setConfirmError(null);
    setConfirming(true);
    try {
      const confirmed = await confirmPayment({
        paymentId: result.paymentId,
        productId: product.id,
        targetId,
        locale,
      });
      if (confirmed.error) setConfirmError(confirmed.error);
      // 옮겨 가는 동안 계산 중 화면을 그대로 둔다.
      if (confirmed.redirectTo) {
        window.location.assign(confirmed.redirectTo);
        return;
      }
    } catch (error) {
      console.warn("[portone]", error);
      setConfirmError(t.payFailedNote);
    }
    setConfirming(false);
  }

  const priceText = formatPriceLine(sale, appLocale) ?? product.priceLabel;
  // 해외 원화 판매는 결제 버튼 바로 위에 원화 청구와 카드사 환산을 밝힌다. 국내 판매는 null 이라 그리지 않는다.
  const chargeNotice = overseasChargeNotice(sale, appLocale);
  // 시험이 결제 시작을 대신 꽂을 때는 덮개를 그리지 않는다. 덮개의 진행 표시가 흐름의 진행 표시와 섞이지 않게 한다.
  const showCover = !payFlowDeps && (starting || confirming);
  // 지표 대상 상품(luck-deep·match-deep)만 이벤트를 보낸다. 기간 상품은 대상이 아니다.
  const trackedProduct: CheckoutProduct | undefined =
    product.id === "luck-deep" || product.id === "match-deep" ? product.id : undefined;

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate data-ux-key={entryUxKey}>
      {trackedProduct && !screen && <TrackOnMount event="checkout_view" params={{ product: trackedProduct }} />}
      {showCover && <LoadingScreen variant={product.id === "match-deep" ? "match" : "luck"} />}

      {/* 자식 수를 그대로 두려고 두 줄을 따로 감싼다. 하나로 묶으면 뒤 요소의 useId 값이 바뀐다. */}
      {!screen && (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <span className="text-[13px] whitespace-nowrap text-[var(--color-muted)]">{t.amount}</span>
          <span
            data-ux-key={uxKeyGL("04", "price")}
            className="font-display text-2xl font-bold break-keep text-[var(--color-gold)] sm:text-right"
          >
            {priceText}
          </span>
        </div>
      )}

      {!screen && <p className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]">{t.minorsNote}</p>}

      <CheckoutPayFlow
        checkoutMessages={screen?.messages ?? getOpenStepCheckoutMessages(locale)}
        headings={getCheckoutSectionHeadings(appLocale)}
        foldMessages={screen?.foldMessages ?? getCheckoutFoldMessages(locale)}
        refundPolicyHref={publicPath(appLocale, "/legal/refund")}
        consentInputProps={{
          name: "consent",
          checked: agreed,
          onChange: (e: ChangeEvent<HTMLInputElement>) => setAgreed(e.target.checked),
        }}
        messages={getCheckoutPaymentMessages(appLocale)}
        unavailableMessage={getSaleMessages(appLocale).unavailableNotice}
        start={start}
        opener={opener}
        onPaid={(result) => void onPaid(result)}
        betweenConsentAndPay={
          <>
            {buyer.fields}
            {chargeNotice && (
              <p
                data-ux-key={uxKeyGL("04", "charge_notice")}
                className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]"
              >
                {chargeNotice}
              </p>
            )}
          </>
        }
        beforeStart={beforeStart}
        payFailedBack={payFailedBack}
        trackedProduct={trackedProduct}
      />

      {confirmError && (
        <p
          ref={confirmErrorRef}
          role="alert"
          className="mt-4 rounded-xl border-2 border-[var(--color-split)]/70 bg-[var(--color-split)]/15 px-4 py-3.5 text-[14px] leading-relaxed font-semibold text-[var(--color-split)]"
        >
          {confirmError}
        </p>
      )}

      <p className="mt-3 flex justify-center gap-4 text-[11px]">
        <Link
          href={saleLegalHref(appLocale, "terms")}
          data-ux-key={uxKeyGL("04", "terms_link")}
          className="text-[var(--color-muted)] underline underline-offset-4"
        >
          {t.termsLink}
        </Link>
        {!screen && (
          <Link
            href={saleLegalHref(appLocale, "refund")}
            data-ux-key={uxKeyGL("04", "refund_link")}
            className="text-[var(--color-muted)] underline underline-offset-4"
          >
            {t.refundLink}
          </Link>
        )}
      </p>
    </form>
  );
}

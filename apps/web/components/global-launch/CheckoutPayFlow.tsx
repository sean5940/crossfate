"use client";
// 열어보기 다섯 요소에 결제 시작·결제창·진행 중 표시·실패 안내·거절 뒤 결제 불가 안내를 잇는다. 시그니처는 ADR-0012 6절 그대로.
import { useEffect, useReducer, useRef, useState, type InputHTMLAttributes, type JSX, type ReactNode } from "react";

import {
  CHECKOUT_FOLD_MESSAGES_KO,
  type CheckoutFoldMessages,
  type CheckoutSectionHeadings,
  type OpenStepCheckoutMessages,
} from "@/components/open-step/checkout-messages";
import { CheckoutOpenStepBlock } from "@/components/open-step/CheckoutOpenStepBlock";
import { openCheckoutWithTracking } from "@/lib/analytics/client";
import type { CheckoutProduct } from "@/lib/analytics/events";

import { checkoutPayReducer } from "./checkout-pay-state";
import type { CheckoutPaymentMessages } from "./checkout-payment-messages";
import type { CheckoutStartOutcome } from "./checkout-start-outcome";
import { getPaymentWindowOpener, type PaymentWindowOpener, type PaymentWindowResult } from "./payment-window";
import { SaleUnavailableNotice } from "./SaleUnavailableNotice";
import { uxKeyGL } from "./ux-key";

export interface CheckoutPayFlowProps {
  checkoutMessages: OpenStepCheckoutMessages;
  consentInputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
  messages: CheckoutPaymentMessages;
  unavailableMessage: string;
  start: () => Promise<CheckoutStartOutcome>;
  opener?: PaymentWindowOpener;
  onPaid: (result: { paymentId: string }) => void;
  /** 체크 칸과 결제 버튼 사이에 그릴 칸(구매자 정보 칸). */
  betweenConsentAndPay?: ReactNode;
  /** 누름을 받아 줄지 정한다. false 면 결제를 시작하지 않는다. */
  beforeStart?: () => boolean;
  /** 모바일 결제창에서 실패로 돌아온 화면이면 처음부터 실패 안내를 보인다. */
  payFailedBack?: boolean;
  /** 제공 방법·청약철회 고지 위 머리말. */
  headings?: CheckoutSectionHeadings;
  /** 결제 전 안내 접힘 문구. 넘기지 않으면 한국어 사전 값(`CHECKOUT_FOLD_MESSAGES_KO`)을 쓴다. */
  foldMessages?: CheckoutFoldMessages;
  /** 환불 정책 링크 주소. 넘기지 않으면 빈 문자열이다. */
  refundPolicyHref?: string;
  /** 넘기면 결제창을 열기 직전에 purchase_button_click 을 보내고 최대 300ms 기다린 뒤 연다. */
  trackedProduct?: CheckoutProduct;
}

export function CheckoutPayFlow({
  checkoutMessages,
  consentInputProps,
  messages,
  unavailableMessage,
  start,
  opener,
  onPaid,
  betweenConsentAndPay,
  beforeStart,
  payFailedBack,
  headings,
  foldMessages,
  refundPolicyHref,
  trackedProduct,
}: CheckoutPayFlowProps): JSX.Element {
  const [state, dispatch] = useReducer(checkoutPayReducer, { phase: "idle" });
  const [ownChecked, setOwnChecked] = useState(false);
  // 같은 틱에 두 번 눌려도 리듀서 상태가 바뀌기 전이라 막히지 않으므로 참조로 한 번 더 막는다.
  const runningRef = useRef(false);

  const errorRef = useRef<HTMLParagraphElement>(null);

  const checked = consentInputProps?.checked ?? ownChecked;
  const busy = state.phase === "starting" || state.phase === "window_open" || state.phase === "paid";
  const showError = state.phase === "failed" || (payFailedBack === true && state.phase === "idle");

  // 실패 안내나 모바일 결제창 복귀 안내가 화면 밖이면 보이는 곳으로 옮긴다.
  useEffect(() => {
    if (showError) errorRef.current?.scrollIntoView?.({ block: "center" });
  }, [showError]);

  if (state.phase === "unavailable") {
    return (
      <CheckoutOpenStepBlock
        messages={checkoutMessages}
        foldMessages={foldMessages ?? CHECKOUT_FOLD_MESSAGES_KO}
        refundPolicyHref={refundPolicyHref ?? ""}
        headings={headings}
        paySlot={<SaleUnavailableNotice screen="04" message={unavailableMessage} />}
      />
    );
  }

  async function run(): Promise<void> {
    let outcome: CheckoutStartOutcome;
    try {
      outcome = await start();
    } catch {
      outcome = { kind: "rejected", code: "unknown" };
    }
    if (outcome.kind === "rejected") {
      dispatch({ type: "start_rejected", code: outcome.code });
      runningRef.current = false;
      return;
    }
    dispatch({ type: "started" });
    let result: PaymentWindowResult;
    try {
      const payment = opener ?? getPaymentWindowOpener();
      if (trackedProduct) {
        // 결제창은 지표 전송이 끝나거나 300ms 가 지난 뒤 한 번만 열린다.
        result = await new Promise<PaymentWindowResult>((resolve, reject) => {
          openCheckoutWithTracking(trackedProduct, () => {
            try {
              resolve(payment.open(outcome.checkout));
            } catch (error) {
              reject(error);
            }
          });
        });
      } else {
        result = await payment.open(outcome.checkout);
      }
    } catch {
      result = { kind: "failed" as const, code: "unknown" };
    }
    if (result.kind === "paid") {
      dispatch({ type: "window_paid" });
      onPaid({ paymentId: result.paymentId });
      return;
    }
    dispatch({ type: result.kind === "cancelled" ? "window_cancelled" : "window_failed" });
    runningRef.current = false;
  }

  return (
    <CheckoutOpenStepBlock
      messages={checkoutMessages}
      foldMessages={foldMessages ?? CHECKOUT_FOLD_MESSAGES_KO}
      refundPolicyHref={refundPolicyHref ?? ""}
      headings={headings}
      consentInputProps={{
        ...consentInputProps,
        checked,
        onChange: (event) => {
          setOwnChecked(event.target.checked);
          consentInputProps?.onChange?.(event);
        },
      }}
      payButtonProps={{
        disabled: busy || !checked,
        "aria-busy": busy ? true : undefined,
        onClick: (event) => {
          event.preventDefault();
          if (runningRef.current) return;
          if (beforeStart && !beforeStart()) return;
          runningRef.current = true;
          dispatch({ type: "press" });
          void run();
        },
      }}
      payButtonAddon={
        state.phase === "starting" || state.phase === "window_open" ? (
          <span role="status" data-ux-key={uxKeyGL("04", "pay_progress")} className="ml-2 text-base font-normal">
            {messages.progress}
          </span>
        ) : null
      }
      afterPayButton={
        showError ? (
          <p
            ref={errorRef}
            role="alert"
            data-ux-key={uxKeyGL("04", "pay_error")}
            className="mt-3 rounded-xl border-2 border-[var(--color-split)]/70 bg-[var(--color-split)]/15 px-4 py-3.5 text-[14px] leading-relaxed font-semibold text-[var(--color-split)]"
          >
            {messages.error}
          </p>
        ) : null
      }
    >
      {betweenConsentAndPay}
    </CheckoutOpenStepBlock>
  );
}

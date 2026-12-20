/**
 * 세 상품 결제 화면 블록이다 (ADR-0006 6절 `PeriodCheckoutBlock`).
 * 상품 정보(이름·대상 줄·금액 줄·담긴 것 설명)에 상품 제공 방법·청약철회 안내·열기 고지·결제 확인 칸·결제 버튼을 이어 그린다.
 *
 * 훅이 없는 표시 컴포넌트다. 체크 칸과 결제 버튼에 붙일 속성은 `consentInputProps`·`payButtonProps` 로 받는다.
 * `input type="hidden"` 과 `data-ux-key` 밖의 `data-*` 를 내지 않는다.
 * `children` 은 체크 칸 문구와 결제 버튼 사이에 그릴 칸(구매자 정보 칸·결제 실패 알림)이다.
 */

import type React from "react";

import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import type { PeriodCheckoutMessages } from "./messages";
import { checkoutScreenOf, fcKeyAttr, openNoticeElement } from "./ux-key";

export interface PeriodCheckoutBlockProps {
  product: PeriodProduct;
  messages: PeriodCheckoutMessages;
  /** 담긴 것 설명 바로 뒤에 그릴 미성년자 안내 글이다. 없으면 그리지 않는다. */
  minorNotice?: string | null;
  consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;
  payButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">;
  children?: React.ReactNode;
}

export function PeriodCheckoutBlock({
  product,
  messages,
  minorNotice,
  consentInputProps,
  payButtonProps,
  children,
}: PeriodCheckoutBlockProps) {
  // 무료 열기 동안은 결제 구획을 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  const screen = checkoutScreenOf(product);
  return (
    <>
      <h2
        {...fcKeyAttr(screen, "product_name")}
        className="mt-4 font-display text-2xl font-bold leading-snug break-keep text-[var(--color-gold-soft)]"
      >
        {messages.productName}
      </h2>
      <p {...fcKeyAttr(screen, "target")} className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]">
        {messages.target}
      </p>
      <p
        {...fcKeyAttr(screen, "price")}
        className="mt-2 font-display text-2xl font-bold break-keep text-[var(--color-gold)]"
      >
        {messages.price}
      </p>
      <p {...fcKeyAttr(screen, "product_description")} className="mt-3 text-[14px] leading-relaxed">
        {messages.description}
      </p>
      {minorNotice && (
        <p
          data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice}
          className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]"
        >
          {minorNotice}
        </p>
      )}

      <h3 className="mt-5 text-[13px] font-semibold">{messages.deliveryMethodHeading}</h3>
      <p
        {...fcKeyAttr(screen, "delivery_method")}
        className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]"
      >
        {messages.deliveryMethod}
      </p>

      <h3 className="mt-4 text-[13px] font-semibold">{messages.withdrawalHeading}</h3>
      <div {...fcKeyAttr(screen, "withdrawal_notice")} className={`mt-2 ${NOTICE_BOX_CLASS}`}>
        {messages.withdrawalNotice}
      </div>

      <div {...fcKeyAttr(screen, openNoticeElement(product))} className={`mt-3 ${NOTICE_BOX_CLASS}`}>
        {messages.openNotice}
      </div>

      <label
        {...fcKeyAttr(screen, "consent_label")}
        className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-base leading-relaxed [&>input]:mt-1 [&>input]:accent-[var(--color-gold)]"
      >
        <input type="checkbox" {...consentInputProps} {...fcKeyAttr(screen, "consent_checkbox")} />
        <span>{messages.consentLabel}</span>
      </label>

      {children}

      <button
        type="submit"
        {...payButtonProps}
        {...fcKeyAttr(screen, "pay_button")}
        className="mt-4 flex h-16 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-xl font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
      >
        {messages.payButton}
      </button>
    </>
  );
}

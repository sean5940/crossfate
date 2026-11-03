/**
 * 결제 화면에 들어가는 열어보기 요소 다섯을 그리는 컴포넌트다 (ADR-0004 6절 `CheckoutOpenStepBlock`).
 * 다섯은 제공 방법·청약철회 고지·누구나 열기 고지·동의 체크 칸·결제 버튼이다.
 *
 * 문구는 `messages` 로 받고 체크 칸과 결제 버튼에 붙일 속성은 `consentInputProps`·`payButtonProps` 로 받는다.
 * 체크 칸에는 `type` 과 `data-ux-key` 말고 아무 속성도 더하지 않는다. 체크 시각을 기록하는 경로가 받는 값이 그대로 가야 해서다.
 * 체크 칸 모양은 `label` 의 자손 선택자로 준다.
 *
 * `children` 은 체크 칸 문구와 결제 버튼 사이에 그릴 다섯 요소 밖의 칸(구매자 정보 칸·결제 실패 알림)이다.
 * 넘기지 않으면 다섯 요소만 이어서 그린다.
 */

import type { ButtonHTMLAttributes, InputHTMLAttributes, JSX, ReactNode } from "react";

import type { CheckoutFoldMessages, CheckoutSectionHeadings, OpenStepCheckoutMessages } from "./checkout-messages";
import { NOTICE_BOX_CLASS } from "./notice-style";
import { UX_KEY_ATTR } from "./ux-key";

export interface CheckoutOpenStepBlockProps {
  messages: OpenStepCheckoutMessages;
  foldMessages: CheckoutFoldMessages;
  refundPolicyHref: string;
  consentInputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
  payButtonProps?: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;
  children?: ReactNode;
  /** 결제 버튼 안, 버튼 글 뒤에 붙는다. */
  payButtonAddon?: ReactNode;
  /** 결제 버튼 바로 뒤 형제로 붙는다. */
  afterPayButton?: ReactNode;
  /** 있으면 동의 체크 칸과 결제 버튼 대신 이것을 그리고 `payButtonAddon`·`afterPayButton` 은 무시한다. */
  paySlot?: ReactNode;
  /** 제공 방법·청약철회 고지 위 머리말. 비어 있는 문자열은 그리지 않는다(ADR-0012 6절, impl D6). */
  headings?: CheckoutSectionHeadings;
}

const UX_KEY_PREFIX = "ux.open_to_unlock.04";

export function CheckoutOpenStepBlock({
  messages,
  consentInputProps,
  payButtonProps,
  children,
  payButtonAddon,
  afterPayButton,
  paySlot,
  headings,
}: CheckoutOpenStepBlockProps): JSX.Element {
  return (
    <>
      {headings?.deliveryHeading ? (
        <h3 className="mt-4 text-sm font-semibold">{headings.deliveryHeading}</h3>
      ) : null}
      <p
        {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.delivery_method` }}
        className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]"
      >
        {messages.deliveryMethod}
      </p>

      {headings?.withdrawalHeading ? (
        <h3 className="mt-3 text-sm font-semibold">{headings.withdrawalHeading}</h3>
      ) : null}
      <div {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.withdrawal_notice` }} className={`mt-3 ${NOTICE_BOX_CLASS}`}>
        {messages.withdrawalNotice}
      </div>

      <div {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.anyone_opens_notice` }} className={`mt-3 ${NOTICE_BOX_CLASS}`}>
        {messages.anyoneOpensNotice}
      </div>

      {paySlot !== undefined ? (
        paySlot
      ) : (
        <>
          <label
            {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.consent_label` }}
            className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-base leading-relaxed [&>input]:mt-1 [&>input]:accent-[var(--color-gold)]"
          >
            <input type="checkbox" {...consentInputProps} {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.consent_checkbox` }} />
            <span>{messages.consentLabel}</span>
          </label>

          {children}

          <button
            type="submit"
            {...payButtonProps}
            {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.pay_button` }}
            className="mt-4 flex h-16 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-xl font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {messages.payButton}
            {payButtonAddon}
          </button>
          {afterPayButton}
        </>
      )}
    </>
  );
}

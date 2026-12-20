/**
 * 결제 화면에 들어가는 열어보기 요소 다섯을 그리는 컴포넌트다 (ADR-0004 6절 `CheckoutOpenStepBlock`).
 * 다섯은 제공 방법·청약철회 고지·누구나 열기 고지·동의 체크 칸·결제 버튼이다.
 *
 * 문구는 `messages` 로 받고 체크 칸과 결제 버튼에 붙일 속성은 `consentInputProps`·`payButtonProps` 로 받는다.
 * 체크 칸에는 `type` 과 `data-ux-key` 말고 아무 속성도 더하지 않는다. 체크 시각을 기록하는 경로가 받는 값이 그대로 가야 해서다.
 * 체크 칸 모양은 `label` 의 자손 선택자로 준다.
 *
 * 문서 순서는 접힌 결제 전 안내 → 환불 정책 링크 → `children` → 제한 사실 문장 → 동의 체크 칸 → 결제 버튼이다.
 * 제한 사실 문장·동의 체크 칸·결제 버튼은 서로 바로 이웃이라 그 사이에 다른 요소를 끼우지 않는다.
 * 제공 방법·청약철회 앞 문장·누구나 열기 고지는 접힘 안에 두고 청약철회 둘째 문장(제한 사실)만 접힘 밖에 둔다.
 * 접힘 안 세 문단은 면·테두리 없이 16px 보통 굵기 본문으로 쓴다. 안내 띠 칸 모양은 제한 사실 문장만 쓴다.
 *
 * `children`(또는 `buyerFields`)은 다섯 요소 밖의 칸(구매자 정보 칸)이고 `paySlot` 이 있으면 그리지 않는다.
 * 넘기지 않으면 다섯 요소만 이어서 그린다.
 */

import type { ButtonHTMLAttributes, InputHTMLAttributes, JSX, ReactNode } from "react";

import { isFreeOpen } from "@/server/paid-sale/free-open";

import { CheckoutNoticeFold } from "./CheckoutNoticeFold";
import { CHECKOUT_FOLD_MESSAGES_KO, splitWithdrawalNotice } from "./checkout-messages";
import type { CheckoutFoldMessages, CheckoutSectionHeadings, OpenStepCheckoutMessages } from "./checkout-messages";
import { NOTICE_BOX_CLASS } from "./notice-style";
import { UX_KEY_ATTR, uxKeyCheckoutFold } from "./ux-key";

export interface CheckoutOpenStepBlockProps {
  messages: OpenStepCheckoutMessages;
  /** 넘기지 않으면 한국어 접힘 문구를 쓴다. open-to-unlock 블록 시험이 이 값 없이 블록만 그린다. */
  foldMessages?: CheckoutFoldMessages;
  /** 넘기지 않으면 한국어 환불 정책 주소를 쓴다. */
  refundPolicyHref?: string;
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
  /** 구매자 칸 (ADR-0029 6절). `children` 과 같은 위치에 그리고 둘 다 넘기면 이것을 그린다. */
  buyerFields?: ReactNode;
  /** 결제 진행·실패 표시 (ADR-0029 6절). `afterPayButton` 과 같은 위치에 그리고 둘 다 넘기면 이것을 그린다. */
  statusSlot?: ReactNode;
}

const UX_KEY_PREFIX = "ux.open_to_unlock.04";

/** 접힘 안 세 문단의 글자 모양이다. 면·테두리를 두지 않는다. */
const FOLD_BODY_CLASS = "mt-2 text-base font-normal leading-relaxed text-[var(--color-text)]";

/** 한국어 환불 정책 공개 주소다. 한국어는 언어 접두어가 없다(`publicPath("ko", "/legal/refund")`). */
const DEFAULT_REFUND_POLICY_HREF = "/legal/refund";

export function CheckoutOpenStepBlock({
  messages,
  foldMessages = CHECKOUT_FOLD_MESSAGES_KO,
  refundPolicyHref = DEFAULT_REFUND_POLICY_HREF,
  consentInputProps,
  payButtonProps,
  children,
  payButtonAddon,
  afterPayButton,
  paySlot,
  headings,
  buyerFields,
  statusSlot,
}: CheckoutOpenStepBlockProps): JSX.Element | null {
  // 무료 열기 동안은 결제 구획을 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  const { beforeOpen, restriction } = splitWithdrawalNotice(messages.withdrawalNotice);
  const foldedWithdrawalNotice = foldMessages.keepFullWithdrawalNotice ? messages.withdrawalNotice : beforeOpen;

  return (
    <>
      <CheckoutNoticeFold messages={foldMessages}>
        <h3 className="mt-4 text-sm font-semibold">{headings?.deliveryHeading || foldMessages.deliveryMethodHeading}</h3>
        <p
          {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.delivery_method` }}
          className={FOLD_BODY_CLASS}
        >
          {messages.deliveryMethod}
        </p>

        <h3 className="mt-3 text-sm font-semibold">{headings?.withdrawalHeading || foldMessages.withdrawalHeading}</h3>
        <div {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.withdrawal_notice` }} className={FOLD_BODY_CLASS}>
          {foldedWithdrawalNotice}
        </div>

        <h3 className="mt-3 text-sm font-semibold">{foldMessages.anyoneOpensHeading}</h3>
        <div {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.anyone_opens_notice` }} className={FOLD_BODY_CLASS}>
          {messages.anyoneOpensNotice}
        </div>
      </CheckoutNoticeFold>

      <a
        {...{ [UX_KEY_ATTR]: uxKeyCheckoutFold("refund_link") }}
        href={refundPolicyHref}
        className="mt-3 inline-block text-sm text-[var(--color-muted)] underline underline-offset-2"
      >
        {foldMessages.refundLink}
      </a>

      {paySlot === undefined ? (buyerFields ?? children) : null}

      <p
        {...{ [UX_KEY_ATTR]: uxKeyCheckoutFold("restriction_sentence") }}
        className={`mt-3 ${NOTICE_BOX_CLASS}`}
      >
        {restriction}
      </p>

      {paySlot !== undefined ? (
        paySlot
      ) : (
        <>
          <label
            {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.consent_label` }}
            className="mt-3 flex min-h-11 cursor-pointer items-start gap-2 py-2 text-base leading-relaxed [&>input]:mt-1 [&>input]:accent-[var(--color-gold)]"
          >
            <input type="checkbox" {...consentInputProps} {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.consent_checkbox` }} />
            <span>{messages.consentLabel}</span>
          </label>

          <button
            type="submit"
            {...payButtonProps}
            {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.pay_button` }}
            className="mt-4 flex h-16 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-xl font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {messages.payButton}
            {payButtonAddon}
          </button>
          {statusSlot ?? afterPayButton}
        </>
      )}
    </>
  );
}

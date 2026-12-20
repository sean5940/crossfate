"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useActionState,
  type ChangeEvent,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";

import { confirmPayment, type FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import {
  formatCheckoutPhone,
  isCheckoutEmail,
  isCheckoutName,
  isCheckoutPhone,
  normalizeCheckoutPhone,
} from "@/lib/checkoutCustomer";

import type { PeriodCheckoutMessages } from "@/components/fortune-calendar/messages";
import { PeriodCheckoutBlock } from "@/components/fortune-calendar/PeriodCheckoutBlock";
import { loadPortOne } from "@/components/payment/portone-loader";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { CheckoutOpenStepBlock } from "../open-step/CheckoutOpenStepBlock";
import {
  getCheckoutFoldMessages,
  getOpenStepCheckoutMessages,
  type CheckoutFoldMessages,
  type OpenStepCheckoutMessages,
} from "../open-step/checkout-messages";
import { LoadingScreen } from "../LoadingScreen";
import { checkoutBusyMessage } from "./checkout-busy";

import type { SaleOffer } from "@/server/global-launch/sale-offer";
import { PayerField } from "./PayerField";
import { SaleCheckoutForm } from "./SaleCheckoutForm";
import { saleLegalHref, toAppLocale, type PayFlowDeps } from "./sale-checkout";
import { uxKeyGL } from "../global-launch/ux-key";

// 기존 import 경로(Paywall·시험 진입점)가 그대로 닿도록 다시 내보낸다.
export { saleLegalHref, toAppLocale, type PayFlowDeps } from "./sale-checkout";

interface Props {
  /** 기간 상품(week-deep)은 `ProductId` 가 아니라서 id 를 문자열로 받는다. */
  product: { id: string; priceLabel: string };
  targetId: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  live: boolean;
  /** 결제자 이름 칸의 처음 값. 고칠 수 있다. */
  payerName?: string;
  /** 시험용이다. 처음부터 대기나 실패 표시를 띄운다. 운영 화면은 넘기지 않으며 비우면 표시가 달라지지 않는다. */
  initialPhase?: "idle" | "pending" | "failed";
  /** 이번 주·올해·그룹 상세 결제 화면이다. 있으면 숨은 입력·금액 행·열어보기 블록이 기간 상품 쪽으로 바뀐다. */
  period?: {
    product: PeriodProduct;
    messages: PeriodCheckoutMessages;
    /** 블록 안 담긴 것 설명 뒤에 그릴 미성년자 안내다. 있으면 폼 맨 위 안내 줄을 그리지 않아 문장이 한 번만 나온다. */
    minorNotice?: string | null;
  };
  /** 판매 제안이다. 있고 팔 수 있으면 가격 줄·공용 결제 흐름 갈래를 탄다. 없으면 이 에픽 전 결제 화면 그대로다. */
  sale?: SaleOffer;
  /** 시험용이다. 판매 제안 갈래의 결제 시작과 결제창을 대신한다. */
  payFlowDeps?: PayFlowDeps;
  /** 결제 진입 `<form>` 에 달 data-ux-key 다. 결과 페이지의 사기 전 결제 자리만 넘기며 없으면 속성이 없다. */
  entryUxKey?: string;
  /**
   * 결제 화면(`CheckoutScreen`) 안에 놓일 때 넘긴다. 법 고지·접힘 문구를 이 값으로 쓰고, 화면이 이미 그린
   * 금액 줄·미성년자 안내·`checkout_view`·환불 정책 링크를 폼에서 그리지 않는다. 없으면 지금 마크업 그대로다.
   */
  screen?: CheckoutFormScreen;
}

export interface CheckoutFormScreen {
  messages: OpenStepCheckoutMessages;
  foldMessages: CheckoutFoldMessages;
}

export function CheckoutForm(props: Props) {
  const { sale, payFlowDeps, ...legacy } = props;
  if (sale?.kind === "sell" && !legacy.period && legacy.initialPhase === undefined) {
    return <SaleCheckoutForm {...legacy} sale={sale} payFlowDeps={payFlowDeps} />;
  }
  return <LegacyCheckoutForm {...legacy} />;
}

/**
 * 결제 버튼과 그 앞의 확인.
 *
 * 디지털 콘텐츠의 청약철회를 막으려면 철회 제한을 알리고 시험 사용(미리보기)을
 * 제공해야 한다(전자상거래법 제17조 제6항). 안내를 버튼 앞에 두고 미리 체크하지
 * 않은 확인 칸을 체크해야 버튼이 켜진다. 서버도 한 번 더 확인한다.
 */
function LegacyCheckoutForm({
  product,
  targetId,
  action,
  live,
  payerName = "",
  initialPhase,
  period,
  entryUxKey,
  screen,
}: Omit<Props, "sale" | "payFlowDeps">) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  // 기간 상품은 숨은 입력 대신 제출 직전에 세 값을 FormData 에 더한다.
  const submit = period
    ? (prev: FormState, formData: FormData) => {
        formData.set("locale", locale);
        formData.set("productId", product.id);
        formData.set("targetId", targetId);
        return action(prev, formData);
      }
    : action;
  const [state, formAction, actionPending] = useActionState<FormState, FormData>(submit, {});
  const pending = actionPending || initialPhase === "pending";
  const [agreed, setAgreed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);

  // 모바일 결제창을 거쳐 돌아온 주소에 ?pay=failed 가 붙으면 결제가 끝나지 않은 것이다.
  const payFailedBack = useSearchParams().get("pay") === "failed" || initialPhase === "failed";
  // 결제창이 열린 뒤 끝난 결제 아이디. 현재 결제 아이디와 다르면 결제창이 열려 있거나 열리는 중이다.
  const [doneId, setDoneId] = useState<string | null>(null);
  // 결제창을 닫고 서버가 결제를 확인하는 중인 결제 아이디.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const startedRef = useRef<string | null>(null);

  // 결제대행사(이니시스)가 결제창을 열 때 요구하는 구매자 이름·휴대폰 번호·이메일이다.
  // 우리 서버로 보내지 않도록 name 을 주지 않고 결제창 호출에만 쓴다.
  const [fullName, setFullName] = useState(payerName);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nameInvalid, setNameInvalid] = useState(false);
  const [phoneInvalid, setPhoneInvalid] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const checkout = state.checkout;
  const windowOpen = checkout !== undefined && doneId !== checkout.paymentId;
  const confirming = checkout !== undefined && confirmingId === checkout.paymentId;

  // 구매자 정보가 틀렸으면 보내지 않는다. 틀린 칸마다 안내를 보이고 첫 틀린 칸에
  // 포커스를 두며, 입력한 값은 그대로 둔다.
  // 궁합은 열리면 화면 전체가 바뀌어 점수와 공유 칸이 맨 위에 온다. 스크롤이
  // 결제 칸 자리에 남으면 본문 한가운데서 시작하므로 보내는 순간 맨 위로 올린다.
  // 계산 중 화면이 덮고 있어 올라가는 모습은 보이지 않는다.
  function onSubmit(e: SyntheticEvent<HTMLFormElement>) {
    if (live) {
      const badName = !isCheckoutName(fullName);
      const badPhone = !isCheckoutPhone(phone);
      const badEmail = !isCheckoutEmail(email);
      if (badName || badPhone || badEmail) {
        e.preventDefault();
        setNameInvalid(badName);
        setPhoneInvalid(badPhone);
        setEmailInvalid(badEmail);
        (badName ? nameRef : badPhone ? phoneRef : emailRef).current?.focus();
        return;
      }
    }
    if (product.id === "match-deep") window.scrollTo({ top: 0 });
  }

  // 열지 못하면 폼이 그대로 남는다. 오류 문구가 보이게 폼으로 돌아온다.
  useEffect(() => {
    if (state.error) formRef.current?.scrollIntoView({ block: "center" });
  }, [state]);

  // 서버가 준 결제 값으로 결제창을 연다. 결제 아이디마다 한 번만 연다.
  // 결제창 스크립트는 브라우저 전용이라 이때 처음 불러온다(개발용 경로에는 싣지 않는다. npm 패키지는 번들에 싣지 않는다).
  useEffect(() => {
    if (!checkout || startedRef.current === checkout.paymentId) return;
    startedRef.current = checkout.paymentId;
    const { paymentId } = checkout;
    const failMessage = t.payFailedNote;
    const customer = {
      fullName: fullName.trim(),
      phoneNumber: normalizeCheckoutPhone(phone),
      email: email.trim(),
    };

    async function run(c: NonNullable<FormState["checkout"]>) {
      try {
        setPayError(null);
        const PortOne = await loadPortOne();
        const response = await PortOne.requestPayment({
          storeId: c.storeId,
          channelKey: c.channelKey,
          paymentId: c.paymentId,
          orderName: c.orderName,
          totalAmount: c.totalAmount,
          currency: "KRW",
          payMethod: "CARD",
          customer,
          customData: c.customData === "" ? undefined : JSON.parse(c.customData),
          redirectUrl: `${location.origin}/api/payment/return/${locale}/${product.id}/${encodeURIComponent(targetId)}`,
        });
        // 응답이 없으면 모바일 결제창으로 이동한 것이다. 복귀 라우트가 이어받는다.
        if (!response) return;
        // 결제창 실패·취소는 기록하지 않고 안내만 보인다. PG 문구는 화면에 쓰지 않고
        // 개발 확인용으로 콘솔에만 남긴다.
        if (response.code !== undefined) {
          console.warn("[portone]", response.code, response.message);
          setPayError(failMessage);
          setDoneId(paymentId);
          return;
        }
        setConfirmingId(paymentId);
        const result = await confirmPayment({
          paymentId: response.paymentId,
          productId: product.id,
          targetId,
          locale,
        });
        if (result.error) setPayError(result.error);
        // 기간 상품 결제 화면은 따로 떨어진 주소라 산 기간의 상세 자리로 옮겨 간다. 옮겨 가는 동안 계산 중 화면을 그대로 둔다.
        if (result.redirectTo) {
          window.location.assign(result.redirectTo);
          return;
        }
      } catch (error) {
        console.warn("[portone]", error);
        setPayError(failMessage);
      }
      setDoneId(paymentId);
    }
    void run(checkout);
  }, [checkout, fullName, phone, email, locale, product.id, targetId, t.payFailedNote]);

  const busy = pending || windowOpen;
  const busyMessage = checkoutBusyMessage({ pending, windowOpen }, t);
  const alertMessage = payError ?? state.error ?? (payFailedBack && !busy ? t.payFailedNote : null);

  // 결제창이 닫혔거나 모바일 결제창에서 돌아왔을 때 안내가 화면 밖이면 보이는 곳으로 옮긴다.
  useEffect(() => {
    if (payError || payFailedBack) alertRef.current?.scrollIntoView?.({ block: "center" });
  }, [payError, payFailedBack]);

  const consentInputProps = {
    name: "consent",
    checked: agreed,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setAgreed(e.target.checked),
  };
  const payButtonProps = { disabled: busy || !agreed };

  // 구매자 정보 칸이다. 열어보기 블록에서는 children 으로 제한 사실 문장 앞에 놓인다.
  const buyerFields = (
    <>
        {live && (
          <div className="mt-3 space-y-3">
            <PayerField
              id="payer-name"
              inputRef={nameRef}
              label={t.nameLabel}
              error={t.nameInvalid}
              invalid={nameInvalid}
              type="text"
              autoComplete="name"
              value={fullName}
              onValueChange={(v) => {
                setFullName(v);
                if (nameInvalid && isCheckoutName(v)) setNameInvalid(false);
              }}
              onBlur={() => setNameInvalid(fullName !== "" && !isCheckoutName(fullName))}
            />
            <PayerField
              id="payer-phone"
              inputRef={phoneRef}
              label={t.phoneLabel}
              error={t.phoneInvalid}
              invalid={phoneInvalid}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onValueChange={(v) => {
                setPhone(v);
                if (phoneInvalid && isCheckoutPhone(v)) setPhoneInvalid(false);
              }}
              onBlur={() => {
                setPhone(formatCheckoutPhone(phone));
                setPhoneInvalid(phone !== "" && !isCheckoutPhone(phone));
              }}
            />
            <PayerField
              id="payer-email"
              inputRef={emailRef}
              label={t.emailLabel}
              error={t.emailInvalid}
              invalid={emailInvalid}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onValueChange={(v) => {
                setEmail(v);
                if (emailInvalid && isCheckoutEmail(v)) setEmailInvalid(false);
              }}
              onBlur={() => setEmailInvalid(email !== "" && !isCheckoutEmail(email))}
            />
            <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">{t.customerHelp}</p>
          </div>
        )}
    </>
  );

  // 결제 실패 안내다. 열어보기 블록에서는 결제 버튼 뒤(afterPayButton)에 놓이고 기간 상품 화면은 구매자 칸 뒤에 둔다.
  const alertNote = alertMessage && (
    <p
      ref={alertRef}
      role="alert"
      {...(period ? {} : { "data-ux-key": uxKeyGL("04", "pay_error") })}
      className="mt-4 rounded-xl border-2 border-[var(--color-split)]/70 bg-[var(--color-split)]/15 px-4 py-3.5 text-[14px] leading-relaxed font-semibold text-[var(--color-split)]"
    >
      {alertMessage}
    </p>
  );

  // 기간 상품 결제 화면은 체크 칸과 결제 버튼 사이에 두 칸을 함께 넣는다.
  const betweenConsentAndPay = (
    <>
      {buyerFields}
      {alertNote}
    </>
  );

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate data-ux-key={entryUxKey}>
      {/* 여는 순간 서버가 상세 풀이를 계산한다. 버튼 글자만 바뀌면 눌렸는지
          알기 어려워 계산 중 화면을 덮는다. */}
      {(pending || confirming) && (
        <LoadingScreen variant={product.id === "match-deep" ? "match" : "luck"} />
      )}

      {!period && (
        <>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="targetId" value={targetId} />

          {!screen && (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-[13px] whitespace-nowrap text-[var(--color-muted)]">{t.amount}</span>
              <span className="font-display text-2xl font-bold break-keep text-[var(--color-gold)] sm:text-right">
                {product.priceLabel}
              </span>
            </div>
          )}
        </>
      )}

      {!screen && !period?.minorNotice && (
        <p
          data-ux-key={period ? undefined : AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice}
          className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]"
        >
          {t.minorsNote}
        </p>
      )}

      {period ? (
        <PeriodCheckoutBlock
          product={period.product}
          messages={period.messages}
          minorNotice={period.minorNotice}
          consentInputProps={consentInputProps}
          payButtonProps={payButtonProps}
        >
          {betweenConsentAndPay}
        </PeriodCheckoutBlock>
      ) : (
        <CheckoutOpenStepBlock
          messages={screen?.messages ?? getOpenStepCheckoutMessages(locale)}
          foldMessages={screen?.foldMessages ?? getCheckoutFoldMessages(locale)}
          refundPolicyHref={publicPath(toAppLocale(locale), "/legal/refund")}
          consentInputProps={consentInputProps}
          payButtonProps={payButtonProps}
          payButtonAddon={
            busyMessage && (
              <span role="status" data-ux-key={uxKeyGL("04", "pay_progress")} className="ml-2 text-[14px] font-normal">
                {busyMessage}
              </span>
            )
          }
          afterPayButton={alertNote}
        >
          {buyerFields}
        </CheckoutOpenStepBlock>
      )}

      {/* 기간 상품 화면은 결제 버튼 글이 고정이라 진행 표시를 버튼 아래에 따로 보인다. 열어보기 블록은 버튼 안에 보인다. */}
      {period && busyMessage && (
        <p role="status" className="mt-3 text-center text-[14px] text-[var(--color-muted)]">
          {busyMessage}
        </p>
      )}

      <p className="mt-3 flex justify-center gap-4 text-[11px]">
        <Link href={localePath(locale, "/legal/terms")} className="text-[var(--color-muted)] underline underline-offset-4">
          {t.termsLink}
        </Link>
        {!screen && (
          <Link href={localePath(locale, "/legal/refund")} className="text-[var(--color-muted)] underline underline-offset-4">
            {t.refundLink}
          </Link>
        )}
      </p>
    </form>
  );
}

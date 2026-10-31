import { useRef, useState } from "react";

import { useI18n } from "@/i18n/client";
import {
  formatCheckoutPhone,
  isCheckoutEmail,
  isCheckoutName,
  isCheckoutPhone,
  normalizeCheckoutPhone,
} from "@/lib/checkoutCustomer";

import { getOverseasCustomerHelp } from "./overseas-buyer-messages";
import { PayerField } from "./PayerField";

/**
 * 구매자 칸을 어떻게 그릴지다.
 * - `domestic`: 국내 판매(KG이니시스). 이름·휴대폰·이메일 세 칸이다. 이니시스는 셋이 없으면 결제창을 400 으로 거절한다.
 * - `overseas`: 해외 판매(엑심베이). 이름·이메일 두 칸이다. 포트원 엑심베이 연동 문서가 구매자 성명과 이메일을 필수로 두고
 *   전화번호(`phoneNumber`)는 선택으로 둔다. 비우면 결제창 준비 요청이 `customer.name`·`customer.email` REQUIRED 로 400 이 난다.
 *   한국 휴대폰 꼴만 받는 전화 칸은 해외 손님이 채울 수 없어 그리지 않는다.
 * - `off`: 칸도 값도 없다(개발용 결제 등).
 */
export type BuyerFieldsMode = "domestic" | "overseas" | "off";

export interface SaleBuyerCustomer {
  fullName: string;
  email: string;
  /** 국내 판매만 싣는다. */
  phoneNumber?: string;
}

/**
 * 판매 결제 구획의 구매자 정보 칸이다.
 * validate 는 틀린 칸마다 안내를 보이고 첫 틀린 칸에 포커스를 둔다. 입력한 값은 그대로 둔다.
 */
export function useSaleBuyerFields(mode: BuyerFieldsMode, payerName: string) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  const [fullName, setFullName] = useState(payerName);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nameInvalid, setNameInvalid] = useState(false);
  const [phoneInvalid, setPhoneInvalid] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const withPhone = mode === "domestic";

  function validate(): boolean {
    if (mode === "off") return true;
    const badName = !isCheckoutName(fullName);
    const badPhone = withPhone && !isCheckoutPhone(phone);
    const badEmail = !isCheckoutEmail(email);
    if (badName || badPhone || badEmail) {
      setNameInvalid(badName);
      setPhoneInvalid(badPhone);
      setEmailInvalid(badEmail);
      (badName ? nameRef : badPhone ? phoneRef : emailRef).current?.focus();
      return false;
    }
    return true;
  }

  let customer: SaleBuyerCustomer | undefined;
  if (mode === "domestic") {
    customer = { fullName: fullName.trim(), phoneNumber: normalizeCheckoutPhone(phone), email: email.trim() };
  } else if (mode === "overseas") {
    customer = { fullName: fullName.trim(), email: email.trim() };
  }

  const fields =
    mode === "off" ? null : (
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
        {withPhone && (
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
        )}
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
        <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
          {withPhone ? t.customerHelp : getOverseasCustomerHelp(locale)}
        </p>
      </div>
    );

  return { fields, customer, validate };
}

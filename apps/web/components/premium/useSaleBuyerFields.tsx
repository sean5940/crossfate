import { useRef, useState } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { useI18n } from "@/i18n/client";
import {
  formatCheckoutPhone,
  isCheckoutEmail,
  isCheckoutName,
  isCheckoutPhone,
  isInternationalPhone,
  normalizeCheckoutPhone,
  normalizeInternationalPhone,
} from "@/lib/checkoutCustomer";

import { getOverseasCustomerHelp, getOverseasPhoneMessages } from "./overseas-buyer-messages";
import { PayerField } from "./PayerField";

/**
 * 구매자 칸을 어떻게 그릴지다.
 * - `domestic`: 국내 판매(KG이니시스). 이름·휴대폰·이메일 세 칸이다. 이니시스는 PC 결제에서 셋이 없으면 결제창을 400 으로 거절한다.
 *   휴대폰은 국내 번호(010…)만 받는다.
 * - `overseas`: 해외 판매(KG이니시스 해외카드, 원화). 이니시스라 세 칸이 모두 필요하다. 포트원 이니시스 V2 연동 문서가
 *   PC 결제에서 `customer.fullName`·`phoneNumber`·`email` 을 필수로 둔다. 휴대폰은 국가 번호를 붙인 해외 번호도 받는다.
 * - `eximbay`: 해외 판매(엑심베이). 이름·이메일 두 칸이다. 포트원 엑심베이 연동 문서가 구매자 성명과 이메일을 필수로 두고
 *   전화번호는 선택으로 둔다. 지금 판매 제안은 엑심베이 갈래를 내지 않지만 돌아갈 때를 위해 남긴다.
 * - `off`: 칸도 값도 없다(개발용 결제 등).
 */
export type BuyerFieldsMode = "domestic" | "overseas" | "eximbay" | "off";

export interface SaleBuyerCustomer {
  fullName: string;
  email: string;
  /** 엑심베이 판매만 싣지 않는다. */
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

  const withPhone = mode === "domestic" || mode === "overseas";
  // 해외 판매는 국가 번호를 붙인 해외 번호도 받는다. 국내 판매는 국내 휴대폰 번호만 받는다.
  const international = mode === "overseas";
  const isPhone = international ? isInternationalPhone : isCheckoutPhone;
  const phoneMessages = international
    ? getOverseasPhoneMessages(locale)
    : { label: t.phoneLabel, invalid: t.phoneInvalid };

  function validate(): boolean {
    if (mode === "off") return true;
    const badName = !isCheckoutName(fullName);
    const badPhone = withPhone && !isPhone(phone);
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
    customer = { fullName: fullName.trim(), phoneNumber: normalizeInternationalPhone(phone), email: email.trim() };
  } else if (mode === "eximbay") {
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
            label={phoneMessages.label}
            error={phoneMessages.invalid}
            invalid={phoneInvalid}
            type="tel"
            // 해외 번호는 `+` 를 쳐야 해서 숫자 자판을 강제하지 않는다.
            inputMode={international ? "tel" : "numeric"}
            autoComplete="tel"
            value={phone}
            onValueChange={(v) => {
              setPhone(v);
              if (phoneInvalid && isPhone(v)) setPhoneInvalid(false);
            }}
            onBlur={() => {
              setPhone(formatCheckoutPhone(phone));
              setPhoneInvalid(phone !== "" && !isPhone(phone));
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
        <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>
          {withPhone ? t.customerHelp : getOverseasCustomerHelp(locale)}
        </p>
      </div>
    );

  return { fields, customer, validate };
}

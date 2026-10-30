import { useRef, useState } from "react";

import { useI18n } from "@/i18n/client";
import {
  formatCheckoutPhone,
  isCheckoutEmail,
  isCheckoutName,
  isCheckoutPhone,
  normalizeCheckoutPhone,
} from "@/lib/checkoutCustomer";

import { PayerField } from "./PayerField";

/**
 * 판매 결제 구획의 구매자 정보 칸 세 개다. enabled 가 거짓이면 칸도 값도 없다.
 * validate 는 틀린 칸마다 안내를 보이고 첫 틀린 칸에 포커스를 둔다. 입력한 값은 그대로 둔다.
 */
export function useSaleBuyerFields(enabled: boolean, payerName: string) {
  const { t: messages } = useI18n();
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

  function validate(): boolean {
    if (!enabled) return true;
    const badName = !isCheckoutName(fullName);
    const badPhone = !isCheckoutPhone(phone);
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

  const customer = enabled
    ? { fullName: fullName.trim(), phoneNumber: normalizeCheckoutPhone(phone), email: email.trim() }
    : undefined;

  const fields = enabled ? (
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
  ) : null;

  return { fields, customer, validate };
}

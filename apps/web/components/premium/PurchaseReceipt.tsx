"use client";

import { ContractDeliveryMethod } from "@/components/open-step/ContractDeliveryMethod";
import { getOpenStepContractMessages } from "@/components/open-step/checkout-messages";
import { useI18n } from "@/i18n/client";
import type { ReceiptField } from "@/lib/receipt";
import type { UiMessages } from "@/i18n/messages";

import { card } from "../ui";

type Labels = UiMessages["receipt"];

/**
 * 결제 직후와 다시 열 때 같은 줄을 보이는 계약 내용 구획.
 *
 * 줄은 서버에서 만든 문자열이라 서버와 브라우저가 같은 값을 낸다.
 * 인쇄할 때는 이 구획(data-print-area)만 나온다(globals.css).
 */
export function PurchaseReceipt({
  fields,
  t,
}: {
  fields: ReceiptField[];
  t: Labels;
}) {
  const { locale } = useI18n();
  return (
    <div
      data-print-area
      className={`mt-10 ${card} p-5`}
    >
      <h3 className="font-display text-lg font-bold">{t.title}</h3>
      <dl className="mt-3 space-y-2.5">
        {fields.map((f) => (
          <div key={f.key} className="flex gap-3">
            {f.key === "delivery" ? (
              <ContractDeliveryMethod
                messages={{ ...getOpenStepContractMessages(locale), deliveryMethod: f.value }}
                labelAs="dt"
                valueAs="dd"
              />
            ) : (
              <>
                <dt
                  data-ux-key={f.key === "withdrawal" ? "ux.epic_20261104.05.withdrawal_label" : undefined}
                  className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]"
                >
                  {t[f.key as keyof Labels]}
                </dt>
                <dd
                  data-ux-key={f.key === "withdrawal" ? "ux.epic_20261104.05.withdrawal_text" : undefined}
                  className="min-w-0 break-keep [overflow-wrap:anywhere] text-[14px] leading-relaxed"
                >
                  {f.value}
                </dd>
              </>
            )}
          </div>
        ))}
      </dl>
      <button
        type="button"
        data-print-hide
        onClick={() => window.print()}
        className="mt-4 rounded-full border border-[var(--color-line)] px-4 py-2 text-[13px] text-[var(--color-muted)] hover:text-[var(--color-gold)]"
      >
        {t.print}
      </button>
    </div>
  );
}

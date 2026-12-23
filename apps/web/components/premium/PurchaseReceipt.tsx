"use client";

import { KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { ContractDeliveryMethod } from "@/components/open-step/ContractDeliveryMethod";
import { getOpenStepContractMessages } from "@/components/open-step/checkout-messages";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n/client";
import type { ReceiptField } from "@/lib/receipt";
import type { UiMessages } from "@/i18n/messages";

type Labels = UiMessages["receipt"];

/**
 * 결제 직후와 다시 열 때 같은 줄을 보이는 계약 내용 구획.
 *
 * 줄은 서버에서 만든 문자열이라 서버와 브라우저가 같은 값을 낸다.
 * 인쇄할 때는 이 구획(data-print-area)만 나온다(globals.css).
 * 상자는 그리지 않는다. 부르는 쪽의 조각 안에 놓인다.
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
    <div data-print-area>
      <h3 className={KR_BRAND}>{t.title}</h3>
      <dl className="mt-3 space-y-2">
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
                  className={`${KR_CAPTION} w-20 shrink-0 text-(--kr-text-muted)`}
                >
                  {t[f.key as keyof Labels]}
                </dt>
                <dd
                  data-ux-key={f.key === "withdrawal" ? "ux.epic_20261104.05.withdrawal_text" : undefined}
                  className={`${KR_LABEL} min-w-0 break-keep [overflow-wrap:anywhere] font-normal!`}
                >
                  {f.value}
                </dd>
              </>
            )}
          </div>
        ))}
      </dl>
      <Button variant="secondary" data-print-hide="" onClick={() => window.print()} className="mt-4">
        {t.print}
      </Button>
    </div>
  );
}

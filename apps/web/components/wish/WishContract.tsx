/** 쓴 사람에게만 보이는 계약 내용이다. 시각은 어느 기기에서나 한국 시각으로 적는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import type wishCopy from "@/content/wish/copy.ko.json";
import { fillBell } from "@/lib/bell/fill";
import { needsEarlyTerms } from "@/lib/wish/product";
import type { WishSheet } from "@/server/wish/view";

type Receipt = NonNullable<Extract<WishSheet, { mine: true }>["receipt"]>;

/** 방침과 약관에 적은 문의 창구다. */
const CONTACT = "contact@crossfate.app";

function kst(iso: string): { date: string; time: string } {
  const at = new Date(Date.parse(iso) + 9 * 3_600_000);
  return { date: `${at.getUTCFullYear()}년 ${at.getUTCMonth() + 1}월 ${at.getUTCDate()}일`, time: at.toISOString().slice(11, 16) };
}

export function WishContract({
  receipt,
  company,
  pay,
  copy,
}: {
  receipt: Receipt;
  company: string;
  pay: { product: string; price: string };
  copy: (typeof wishCopy)["sheet"]["contract"];
}): JSX.Element {
  const paid = kst(receipt.paidAt);
  const rows = [
    [copy.company, company],
    [copy.product, pay.product],
    [copy.amount, pay.price],
    [copy.paidAt, `${paid.date} ${paid.time}`],
    [copy.paymentId, receipt.paymentId],
    [copy.period, copy.periodValue],
    [copy.refund, fillBell(copy.refundValue, { date: kst(receipt.refundUntil).date })],
    ...(needsEarlyTerms(new Date(receipt.paidAt)) ? [[copy.early, copy.earlyValue]] : []),
  ];
  return (
    <details>
      <summary className={`${KR_LABEL} mx-auto flex min-h-12 w-fit cursor-pointer items-center px-4 underline underline-offset-4`}>{copy.open}</summary>
      <dl className={`${KR_LABEL} grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-(--kr-seam-line) pt-3`}>
        {rows.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-(--kr-text-muted)">{name}</dt>
            <dd className="break-all">{value}</dd>
          </div>
        ))}
        <dt className="text-(--kr-text-muted)">{copy.contact}</dt>
        <dd>
          <a href={`mailto:${CONTACT}`} className="break-all underline underline-offset-4">
            {CONTACT}
          </a>
        </dd>
      </dl>
    </details>
  );
}

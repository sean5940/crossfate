import type { LuckReport, MatchReport } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";
import type { ReceiptField } from "@/lib/receipt";

import { LuckChapterCard } from "./premium/LuckChapterCard";
import { MatchAxisCard } from "./premium/MatchAxisCard";
import { PurchaseReceipt } from "./premium/PurchaseReceipt";

type T = UiMessages;

/** 결제하지 않은 사람에게도 보이는 표시. 무엇을 산 것인지 알려준다. */
function PaidBadge({ settled, t }: { settled: boolean; t: T["premium"] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-[var(--color-gold)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-gold)]">
        {t.badge}
      </span>
      {!settled && (
        <span className="text-[11px] text-[var(--color-muted)]">{t.unsettled}</span>
      )}
    </div>
  );
}

/** 인생 흐름 상세. */
export function LuckReportView({
  report,
  settled,
  receipt,
  t,
}: {
  report: LuckReport;
  settled: boolean;
  receipt: ReceiptField[] | null;
  t: T;
}) {
  const p = t.premium;

  return (
    <section className="mt-12">
      <PaidBadge settled={settled} t={p} />
      <h2 className="mt-3 font-display text-2xl font-bold">{p.luckTitle}</h2>

      {report.now && (
        <p className="mt-4 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 px-5 py-4 text-[15px] leading-relaxed">
          {report.now}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {report.chapters.map((c) => (
          <LuckChapterCard key={c.fromAge} chapter={c} t={t} />
        ))}
      </div>

      {report.turningPoints.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-xl font-bold">{p.turningTitle}</h3>
          <ul className="mt-4 space-y-2.5">
            {report.turningPoints.map((tp) => (
              <li
                key={tp.age}
                className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
              >
                <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                  {fmt(p.turningAge, { age: tp.age })}
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed">{tp.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {receipt && <PurchaseReceipt fields={receipt} t={t.receipt} />}
    </section>
  );
}

/** 궁합 상세. */
export function MatchReportView({
  report,
  settled,
  receipt,
  t,
}: {
  report: MatchReport;
  settled: boolean;
  receipt: ReceiptField[] | null;
  t: T;
}) {
  const p = t.premium;

  return (
    <section className="mt-12">
      <PaidBadge settled={settled} t={p} />
      <h2 className="mt-3 font-display text-2xl font-bold">{p.matchTitle}</h2>

      {report.timing && (
        <div className="mt-5 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
          <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
            {p.timing}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">{report.timing}</p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {report.axes.map((a) => (
          <MatchAxisCard key={a.label} axis={a} t={t} />
        ))}
      </div>

      {report.shared && (
        <div className="mt-8 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <h3 className="font-display text-lg font-bold">{p.sharedTitle}</h3>
          <dl className="mt-3 space-y-2">
            <div className="flex gap-3">
              <dt className="w-12 shrink-0 text-[12px] text-[var(--color-muted)]">{p.color}</dt>
              <dd className="text-[14px]">{report.shared.color}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-12 shrink-0 text-[12px] text-[var(--color-muted)]">{p.direction}</dt>
              <dd className="text-[14px]">{report.shared.direction}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {report.shared.note}
          </p>
        </div>
      )}

      {receipt && <PurchaseReceipt fields={receipt} t={t.receipt} />}
    </section>
  );
}

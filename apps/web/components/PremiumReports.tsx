import type { LuckReport, MatchReport } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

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
  t,
}: {
  report: LuckReport;
  settled: boolean;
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
          <article
            key={c.fromAge}
            className={`rounded-2xl border p-5 ${
              c.current
                ? "border-[var(--color-gold)]/40 bg-[var(--color-gold)]/8"
                : "border-[var(--color-line)] bg-[var(--color-card)]"
            }`}
          >
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[16px] font-bold tabular-nums text-[var(--color-gold-soft)]">
                {fmt(t.fortune.ageRange, { from: c.fromAge, to: c.toAge })}
              </span>
              {c.current && (
                <span className="rounded-full bg-[var(--color-gold)]/20 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-gold)]">
                  {t.fortune.now}
                </span>
              )}
            </div>

            <p className="mt-3 text-[15px] leading-relaxed">{c.overview}</p>

            <dl className="mt-4 space-y-2.5">
              {[
                { label: p.wealth, value: c.wealth },
                { label: p.relation, value: c.relation },
                { label: p.work, value: c.work },
              ].map((row) => (
                <div key={row.label} className="flex gap-3">
                  <dt className="w-8 shrink-0 text-[12px] font-semibold text-[var(--color-gold)]/80">
                    {row.label}
                  </dt>
                  <dd className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--color-ink-soft)] px-4 py-3">
                <p className="text-[11px] font-semibold text-[var(--color-consensus)]">
                  {p.todo}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed">{c.todo}</p>
              </div>
              <div className="rounded-xl bg-[var(--color-ink-soft)] px-4 py-3">
                <p className="text-[11px] font-semibold text-[var(--color-split)]">
                  {p.avoid}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed">{c.avoid}</p>
              </div>
            </div>
          </article>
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
    </section>
  );
}

/** 궁합 상세. */
export function MatchReportView({
  report,
  settled,
  t,
}: {
  report: MatchReport;
  settled: boolean;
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
          <article
            key={a.label}
            className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg font-bold">{a.label}</h3>
              <span className="shrink-0 text-[11px] text-[var(--color-gold)]/70">
                {a.kind}
              </span>
            </div>

            {/* 두 사람이 각각 어디에 서 있는지부터 보여준다. */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {a.stance.map((s) => (
                <div
                  key={s.name}
                  className="rounded-xl bg-[var(--color-ink-soft)] px-3.5 py-2.5"
                >
                  <p className="text-[11px] text-[var(--color-muted)]">{s.name}</p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[var(--color-gold-soft)]">
                    {s.side}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3.5 text-[14px] leading-relaxed">{a.daily}</p>

            <div className="mt-3 rounded-xl border border-[var(--color-line)] px-4 py-3">
              <p className="text-[11px] font-semibold tracking-wider text-[var(--color-muted)]">
                {p.words}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed">{a.words}</p>
            </div>
          </article>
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
    </section>
  );
}

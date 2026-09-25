import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";
import type { AxisNarrative } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

/** 판정 종류마다 배지 색. 이름은 문구 사전 verdict 아래에 있다. */
const KIND = {
  split: { badge: "bg-[var(--color-split)]/15 text-[var(--color-split)]", dot: "var(--color-split)" },
  majority: { badge: "bg-[var(--color-majority)]/15 text-[var(--color-majority)]", dot: "var(--color-majority)" },
  consensus: { badge: "bg-[var(--color-consensus)]/15 text-[var(--color-consensus)]", dot: "var(--color-consensus)" },
  none: { badge: "bg-white/5 text-[var(--color-muted)]", dot: "var(--color-muted)" },
} as const;

function toPercent(score: number): number {
  return ((score + 2) / 4) * 100;
}

/**
 * 축 하나를 읽을거리로 보여준다.
 *
 * 문장이 먼저고 숫자는 접어둔다. 십신이나 타크사 궁 이름은 근거로는 쓸모가
 * 있지만 첫 화면에 있으면 읽는 사람이 막힌다.
 */
export function NarrativeCard({
  item,
  t,
}: {
  item: AxisNarrative;
  t: UiMessages["verdict"];
}) {
  const { verdict, about, direction, splitNote, systemLines } = item;
  const style = KIND[verdict.kind];

  return (
    <article className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">{verdict.axis.label}</h3>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
            {about}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.badge}`}>
            {t[verdict.kind]}
          </span>
          {/* 어느 체계가 침묵하는지는 접어두면 안 된다. 신뢰를 만드는 정보다. */}
          {verdict.axis.participants.length < 4 && (
            <span className="whitespace-nowrap text-[10px] text-[var(--color-muted)]">
              {fmt(t.fewSystems, { count: verdict.axis.participants.length })}
            </span>
          )}
        </div>
      </header>

      {/* 결론을 먼저 말한다. */}
      {direction && (
        <div className="mt-4">
          <p className="text-[16px] font-semibold leading-relaxed text-[var(--color-gold-soft)]">
            {direction.headline}
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {direction.points.map((p) => (
              <li key={p} className="flex gap-2 text-[14px] leading-relaxed text-[var(--color-text)]">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]/60" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {splitNote && (
        <div className="mt-4">
          <p className="text-[16px] font-semibold leading-relaxed text-[var(--color-split)]">
            {t.splitHeadline}
          </p>
          <p className="mt-2 text-[14px] leading-relaxed">{splitNote}</p>
        </div>
      )}

      {verdict.kind === "none" && (
        <p className="mt-4 text-[14px] leading-relaxed text-[var(--color-muted)]">
          {t.noneBody}
        </p>
      )}

      {/* 누가 어느 쪽을 보는지. 여기까지가 읽을거리다. */}
      {systemLines.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-[var(--color-line)] pt-3">
          {systemLines.map((line) => (
            <li key={line} className="text-[12px] leading-relaxed text-[var(--color-muted)]">
              {line}
            </li>
          ))}
        </ul>
      )}

      {/* 숫자와 전통 용어는 접어둔다. 궁금한 사람만 연다. */}
      <details className="mt-3 group">
        <summary className="cursor-pointer list-none text-[11px] text-[var(--color-muted)] underline underline-offset-4">
          {t.howSummary}
        </summary>
        <div className="mt-3 space-y-2">
          <div className="flex justify-between text-[10px] text-[var(--color-muted)]">
            <span>{verdict.axis.negative}</span>
            <span>{verdict.axis.positive}</span>
          </div>
          {verdict.scores.map((s) => (
            <div key={s.system}>
              <div className="flex items-center gap-2">
                <span className="w-[70px] shrink-0 text-[11px] text-[var(--color-muted)]">
                  {SYSTEM_LABELS[s.system as SystemId]}
                </span>
                <div className="axis-bar relative h-1 flex-1 rounded-full">
                  <span
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--color-card)]"
                    style={{ left: `${toPercent(s.score)}%`, background: style.dot }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right text-[11px] tabular-nums text-[var(--color-muted)]">
                  {s.score > 0 ? `+${s.score}` : s.score}
                </span>
              </div>
              <p className="mt-0.5 pl-[78px] text-[10px] text-[var(--color-muted)]/60">
                {s.basis}
              </p>
            </div>
          ))}
        </div>
      </details>
    </article>
  );
}

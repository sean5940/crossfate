import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";
import type { MatchVerdict } from "@crossfate/match";

const KIND_LABEL: Record<string, string> = {
  convergent: "같아야 좋은 축",
  complementary: "달라야 좋은 축",
  contextual: "판정하지 않는 축",
};

const VERDICT_STYLE: Record<string, { label: string; badge: string; dot: string }> = {
  split: {
    label: "갈림",
    badge: "bg-[var(--color-split)]/15 text-[var(--color-split)]",
    dot: "var(--color-split)",
  },
  majority: {
    label: "다수",
    badge: "bg-[var(--color-majority)]/15 text-[var(--color-majority)]",
    dot: "var(--color-majority)",
  },
  consensus: {
    label: "일치",
    badge: "bg-[var(--color-consensus)]/15 text-[var(--color-consensus)]",
    dot: "var(--color-consensus)",
  },
  none: {
    label: "유보",
    badge: "bg-white/5 text-[var(--color-muted)]",
    dot: "var(--color-muted)",
  },
};

function toPercent(score: number): number {
  return ((score + 2) / 4) * 100;
}

export function MatchCard({ item }: { item: MatchVerdict }) {
  const { def, verdict, scored } = item;
  const style = VERDICT_STYLE[verdict.kind]!;

  return (
    <article className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">{def.label}</h3>
          <p className="mt-1 text-[11px] text-[var(--color-gold)]/70">
            {KIND_LABEL[def.kind]}
          </p>
        </div>
        {scored && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.badge}`}
          >
            {style.label}
          </span>
        )}
      </header>

      <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {def.blurb}
      </p>

      {scored && (
        <>
          <div className="mt-4 flex justify-between text-[11px] text-[var(--color-muted)]">
            <span>{verdict.axis.negative}</span>
            <span>{verdict.axis.positive}</span>
          </div>
          <ul className="mt-2 space-y-2.5">
            {verdict.scores.map((s) => (
              <li key={s.system}>
                <div className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">
                    {SYSTEM_LABELS[s.system as SystemId]}
                  </span>
                  <div className="axis-bar relative h-1.5 flex-1 rounded-full">
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--color-card)]"
                      style={{ left: `${toPercent(s.score)}%`, background: style.dot }}
                    />
                  </div>
                  <span className="w-7 shrink-0 text-right text-[12px] tabular-nums text-[var(--color-muted)]">
                    {s.score > 0 ? `+${s.score}` : s.score}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]/70">
                  {s.basis}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

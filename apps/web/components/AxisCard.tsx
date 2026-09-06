import type { AxisVerdict } from "@crossfate/axes";
import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";

const KIND_STYLE: Record<
  AxisVerdict["kind"],
  { label: string; color: string; badge: string }
> = {
  split: {
    label: "갈림",
    color: "var(--color-split)",
    badge: "bg-[var(--color-split)]/15 text-[var(--color-split)]",
  },
  majority: {
    label: "다수",
    color: "var(--color-majority)",
    badge: "bg-[var(--color-majority)]/15 text-[var(--color-majority)]",
  },
  consensus: {
    label: "일치",
    color: "var(--color-consensus)",
    badge: "bg-[var(--color-consensus)]/15 text-[var(--color-consensus)]",
  },
  none: {
    label: "유보",
    color: "var(--color-muted)",
    badge: "bg-white/5 text-[var(--color-muted)]",
  },
};

/** -2에서 2 사이 점수를 0에서 100 사이 위치로 옮긴다. */
function toPercent(score: number): number {
  return ((score + 2) / 4) * 100;
}

function headlineFor(v: AxisVerdict): string {
  const n = v.scores.length;
  switch (v.kind) {
    case "none":
      return "판단을 유보합니다";
    case "consensus":
      return `${n}개 체계가 같은 말을 합니다`;
    case "majority":
      return `${v.dissenters.map((s) => SYSTEM_LABELS[s]).join(", ")}만 다르게 봅니다`;
    case "split":
      return "여기서 갈립니다";
  }
}

export function AxisCard({ verdict }: { verdict: AxisVerdict }) {
  const style = KIND_STYLE[verdict.kind];
  const { axis } = verdict;

  return (
    <article className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--color-text)]">
            {axis.label}
          </h3>
          <p className="mt-1 text-[13px] text-[var(--color-muted)]">
            {headlineFor(verdict)}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.badge}`}
        >
          {style.label}
        </span>
      </header>

      {/* 스펙트럼 양 끝을 먼저 밝히고 각 체계가 어디에 섰는지 보여준다. */}
      <div className="mt-4 flex justify-between text-[11px] text-[var(--color-muted)]">
        <span>{axis.negative}</span>
        <span>{axis.positive}</span>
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
                  style={{
                    left: `${toPercent(s.score)}%`,
                    background: style.color,
                  }}
                />
              </div>
              <span className="w-7 shrink-0 text-right text-[12px] tabular-nums text-[var(--color-muted)]">
                {s.score > 0 ? `+${s.score}` : s.score}
              </span>
            </div>
            <p className="mt-1 pl-23 text-[11px] leading-relaxed text-[var(--color-muted)]/70">
              {s.basis}
            </p>
          </li>
        ))}
      </ul>

      {/* 발언권이 빠진 체계를 숨기지 않는다. 이걸 밝히는 게 신뢰를 만든다. */}
      {axis.participants.length < 4 && (
        <p className="mt-3 text-[11px] text-[var(--color-muted)]">
          이 축은 {axis.participants.length}개 체계만 말합니다.
        </p>
      )}
    </article>
  );
}

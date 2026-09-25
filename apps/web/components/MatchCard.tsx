import { SYSTEM_LABELS, type SystemId } from "@crossfate/engines";
import type { MatchNarrative } from "@crossfate/narrate";

// "판정", "축"은 내부 용어라 겉에 쓰지 않는다.
const KIND_LABEL: Record<string, string> = {
  convergent: "같을수록 좋은 것",
  complementary: "다를수록 좋은 것",
  contextual: "정답이 없는 것",
};

/*
 * 배지는 두 사람이 잘 맞는지가 아니라 네 체계가 서로 동의하는지를 뜻한다.
 * "일치" 라고만 쓰면 옆의 문장과 충돌해서 읽는 사람이 헷갈린다.
 */
const VERDICT_STYLE: Record<string, { label: string; badge: string; dot: string }> = {
  split: { label: "체계 갈림", badge: "bg-[var(--color-split)]/15 text-[var(--color-split)]", dot: "var(--color-split)" },
  majority: { label: "대체로 합의", badge: "bg-[var(--color-majority)]/15 text-[var(--color-majority)]", dot: "var(--color-majority)" },
  consensus: { label: "체계 합의", badge: "bg-[var(--color-consensus)]/15 text-[var(--color-consensus)]", dot: "var(--color-consensus)" },
  none: { label: "판단 유보", badge: "bg-white/5 text-[var(--color-muted)]", dot: "var(--color-muted)" },
};

function toPercent(score: number): number {
  return ((score + 2) / 4) * 100;
}

export function MatchCard({ item }: { item: MatchNarrative }) {
  const { def, verdict, scored } = item.item;
  const style = VERDICT_STYLE[verdict.kind]!;

  return (
    <article className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          {/* 축 이름("기질 결합") 대신 생활어 제목을 쓴다. */}
          <h3 className="font-display text-lg font-bold">{item.title}</h3>
          <p className="mt-1 text-[11px] text-[var(--color-gold)]/70">
            {KIND_LABEL[def.kind]}
          </p>
        </div>
      </header>

      {/* 결론, 이유, 할 일 순서로 읽히게 둔다. */}
      <p className="mt-4 text-[16px] font-semibold leading-relaxed text-[var(--color-gold-soft)]">
        {item.headline}
      </p>
      <p className="mt-2 text-[14px] leading-relaxed">{item.body}</p>

      <div className="mt-3 rounded-xl bg-[var(--color-ink-soft)] px-4 py-3">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-muted)]">
          이렇게 해보세요
        </p>
        <p className="mt-1 text-[14px] leading-relaxed">{item.advice}</p>
      </div>

      {/* 어느 체계가 뭐라고 했는지는 근거라서 접힘 안에 둔다. */}
      {scored && (
        <details className="mt-4">
          <summary className="cursor-pointer list-none text-[11px] text-[var(--color-muted)] underline underline-offset-4">
            어떻게 이런 판단이 나왔나요
          </summary>
          <div className="mt-3 space-y-2">
            {item.systemLines.length > 0 && (
              <ul className="space-y-1 pb-2">
                {item.systemLines.map((line) => (
                  <li
                    key={line}
                    className="text-[12px] leading-relaxed text-[var(--color-muted)]"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            )}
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
      )}
    </article>
  );
}

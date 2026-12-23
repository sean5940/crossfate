import type { MatchNarrative } from "@crossfate/narrate";

import type { UiMessages } from "@/i18n/messages";

import { ROW_CLASS, ROW_TITLE_CLASS } from "./fortune-calendar/area-style";
import { KR_BODY, KR_CAPTION, KR_LABEL } from "./newyear/kr-ui";

/*
 * 근거 막대의 점 색. 판정 종류(네 체계가 서로 동의하는지)를 색으로만 보여
 * 준다. 두 사람이 잘 맞는지와 헷갈리지 않게 배지 글자는 달지 않는다.
 */
const VERDICT_STYLE: Record<string, { badge: string; dot: string }> = {
  split: { badge: "bg-[var(--color-split)]/15 text-[var(--color-split)]", dot: "var(--color-split)" },
  majority: { badge: "bg-[var(--color-majority)]/15 text-[var(--color-majority)]", dot: "var(--color-majority)" },
  consensus: { badge: "bg-[var(--color-consensus)]/15 text-[var(--color-consensus)]", dot: "var(--color-consensus)" },
  none: { badge: "bg-[var(--color-ink-soft)] text-[var(--color-muted)]", dot: "var(--color-muted)" },
};

function toPercent(score: number): number {
  return ((score + 2) / 4) * 100;
}

export function MatchCard({ item, t }: { item: MatchNarrative; t: UiMessages }) {
  const { def, verdict, scored } = item.item;
  const style = VERDICT_STYLE[verdict.kind]!;
  const kind = t.match.kind[def.kind as keyof typeof t.match.kind];

  return (
    <article className={ROW_CLASS}>
      <header className="flex items-start justify-between gap-3">
        <div>
          {/* 축 이름("기질 결합") 대신 생활어 제목을 쓴다. */}
          <h3 className={ROW_TITLE_CLASS}>{item.title}</h3>
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>
            {kind}
          </p>
        </div>
      </header>

      {/* 결론, 이유, 할 일 순서로 읽히게 둔다. */}
      <p className={`${KR_BODY} mt-3 font-bold`}>
        {item.headline}
      </p>
      <p className={`${KR_BODY} mt-2`}>{item.body}</p>

      <div className="mt-3">
        <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>
          {t.match.tryThis}
        </p>
        <p className={`${KR_BODY} mt-1`}>{item.advice}</p>
      </div>

      {/* 어느 체계가 뭐라고 했는지는 근거라서 접힘 안에 둔다. */}
      {scored && (
        <details className="mt-2">
          <summary className={`${KR_LABEL} flex min-h-12 cursor-pointer list-none items-center text-(--kr-text-muted) underline underline-offset-4`}>
            {t.verdict.howSummary}
          </summary>
          <div className="mt-1 space-y-2">
            {item.systemLines.length > 0 && (
              <ul className="space-y-1 pb-2">
                {item.systemLines.map((line) => (
                  <li key={line} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
                    {line}
                  </li>
                ))}
              </ul>
            )}
            <div className={`${KR_CAPTION} flex justify-between text-(--kr-text-muted)`}>
              <span>{item.poles.negative}</span>
              <span>{item.poles.positive}</span>
            </div>
            {item.evidence.map((s) => (
              <div key={s.system}>
                <div className="flex items-center gap-2">
                  <span className={`${KR_CAPTION} w-[70px] shrink-0 text-(--kr-text-muted)`}>
                    {s.name}
                  </span>
                  <div className="axis-bar relative h-1 flex-1 rounded-full">
                    <span
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--color-card)]"
                      style={{ left: `${toPercent(s.score)}%`, background: style.dot }}
                    />
                  </div>
                  <span className={`${KR_CAPTION} w-6 shrink-0 text-right tabular-nums text-(--kr-text-muted)`}>
                    {s.score > 0 ? `+${s.score}` : s.score}
                  </span>
                </div>
                <p className={`${KR_CAPTION} mt-0.5 pl-[78px] break-keep text-(--kr-text-muted)`}>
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

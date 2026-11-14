import type { MatchReport } from "@crossfate/narrate";

import type { UiMessages } from "@/i18n/messages";

import { card } from "../ui";

/**
 * 궁합 상세의 축 하나.
 *
 * 리포트 본문과 결제 화면의 미리보기가 같은 카드를 쓴다.
 *
 * `plain` 이면 결제 화면 미리보기 카드 안에 넣는 모양이다. 바깥 카드, 두 사람 칸의 바탕, 말 한마디 칸의 테두리를 모두 빼고
 * 글자 굵기·색·간격만 남긴다. 미리보기 카드가 이미 상자라서 그 안에 상자를 다시 두지 않는다(UXDR-0023).
 */
export function MatchAxisCard({
  axis: a,
  t,
  plain = false,
}: {
  axis: MatchReport["axes"][number];
  t: UiMessages;
  plain?: boolean;
}) {
  const p = t.premium;

  return (
    <article className={plain ? undefined : `${card} p-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-bold">{a.label}</h3>
        {/* 투명도를 주면 바탕과의 대비가 3:1 로 떨어진다(S5 대비 점검). 글자 색은 그대로 진하게 둔다. */}
        <span className="shrink-0 text-[11px] text-[var(--color-gold)]">{a.kind}</span>
      </div>

      {/* 두 사람이 각각 어디에 서 있는지부터 보여준다. */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {a.stance.map((s) => (
          <div key={s.name} className={plain ? undefined : "rounded-xl bg-[var(--color-ink-soft)] px-3.5 py-2.5"}>
            <p className="text-[11px] text-[var(--color-muted)]">{s.name}</p>
            <p className="mt-0.5 text-[14px] font-semibold text-[var(--color-gold-soft)]">
              {s.side}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3.5 text-[14px] leading-relaxed">{a.daily}</p>

      <div className={plain ? "mt-3" : "mt-3 rounded-xl border border-[var(--color-line)] px-4 py-3"}>
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-muted)]">
          {p.words}
        </p>
        <p className="mt-1 text-[14px] leading-relaxed">{a.words}</p>
      </div>
    </article>
  );
}

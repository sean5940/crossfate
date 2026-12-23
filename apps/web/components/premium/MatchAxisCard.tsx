import type { MatchReport } from "@crossfate/narrate";

import { ROW_CLASS, ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_CAPTION } from "@/components/newyear/kr-ui";
import type { UiMessages } from "@/i18n/messages";

const MUTED_CAPTION = `${KR_CAPTION} text-(--kr-text-muted)`;

/**
 * 궁합 상세의 축 하나.
 *
 * 리포트 본문과 결제 화면의 미리보기가 같은 카드를 쓴다.
 *
 * 부르는 쪽이 이미 조각이라 상자를 그리지 않는다. `plain` 이면 결제 화면 미리보기에 하나만 놓는 모양이라
 * 앞 축과 나누는 솔기 선도 뺀다(UXDR-0023).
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
    <article className={plain ? undefined : ROW_CLASS}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={`${ROW_TITLE_CLASS} min-w-0`}>{a.label}</h3>
        <span className={`${MUTED_CAPTION} shrink-0`}>{a.kind}</span>
      </div>

      {/* 두 사람이 각각 어디에 서 있는지부터 보여준다. */}
      <div className="mt-3 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3">
        {a.stance.map((s) => (
          <div key={s.name} className="min-w-0 [overflow-wrap:anywhere]">
            <p className={MUTED_CAPTION}>{s.name}</p>
            <p className={`${KR_BODY} font-bold`}>{s.side}</p>
          </div>
        ))}
      </div>

      <p className={`${KR_BODY} mt-3`}>{a.daily}</p>

      <div className="mt-3">
        <p className={`${MUTED_CAPTION} font-bold`}>{p.words}</p>
        <p className={`${KR_BODY} mt-1`}>{a.words}</p>
      </div>
    </article>
  );
}

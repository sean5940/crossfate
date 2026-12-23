import type { LuckReport } from "@crossfate/narrate";

import { ROW_CLASS, ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_CAPTION } from "@/components/newyear/kr-ui";
import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

const ROW_LABEL = `${KR_CAPTION} font-bold text-(--kr-text-muted)`;

/**
 * 인생 흐름 상세의 열 해 구간 하나.
 *
 * 리포트 본문과 결제 화면의 미리보기가 같은 카드를 쓴다. 미리보기가 실제
 * 리포트의 일부여야 청약철회 제한의 요건(시험 사용 제공)을 채운다.
 *
 * 부르는 쪽이 이미 조각이라 상자를 그리지 않는다. `plain` 이면 결제 화면 미리보기에 하나만 놓는 모양이라
 * 앞 구간과 나누는 솔기 선도 뺀다(UXDR-0023).
 */
export function LuckChapterCard({
  chapter: c,
  t,
  plain = false,
}: {
  chapter: LuckReport["chapters"][number];
  t: UiMessages;
  plain?: boolean;
}) {
  const p = t.premium;

  return (
    <article className={plain ? undefined : ROW_CLASS}>
      <div className="flex items-baseline gap-2">
        <span className={`${ROW_TITLE_CLASS} tabular-nums`}>
          {fmt(t.fortune.ageRange, { from: c.fromAge, to: c.toAge })}
        </span>
        {c.current && <span className={`${KR_CAPTION} font-bold`}>{t.fortune.now}</span>}
      </div>

      <p className={`${KR_BODY} mt-2`}>{c.overview}</p>

      <dl className="mt-4 space-y-2">
        {[
          { label: p.relation, value: c.relation },
          { label: p.work, value: c.work },
          { label: p.wealth, value: c.wealth },
        ].map((row) => (
          <div key={row.label} className="flex gap-3">
            <dt className={`${ROW_LABEL} min-w-8 shrink-0 pt-[3px]`}>{row.label}</dt>
            <dd className={`${KR_BODY} min-w-0`}>{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p className={ROW_LABEL}>{p.todo}</p>
          <p className={`${KR_BODY} mt-1`}>{c.todo}</p>
        </div>
        <div className="min-w-0">
          <p className={ROW_LABEL}>{p.avoid}</p>
          <p className={`${KR_BODY} mt-1`}>{c.avoid}</p>
        </div>
      </div>
    </article>
  );
}

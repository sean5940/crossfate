import type { LuckReport } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

/**
 * 인생 흐름 상세의 열 해 구간 하나.
 *
 * 리포트 본문과 결제 화면의 미리보기가 같은 카드를 쓴다. 미리보기가 실제
 * 리포트의 일부여야 청약철회 제한의 요건(시험 사용 제공)을 채운다.
 *
 * `plain` 이면 결제 화면 미리보기 카드 안에 넣는 모양이다. 바깥 테두리·바탕과 안쪽 칸의 바탕, 현재 칩 바탕을 모두 빼고
 * 글자 굵기·색·간격만 남긴다. 미리보기 카드가 이미 상자라서 그 안에 상자를 다시 두지 않는다(UXDR-0023).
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
  const cellClass = plain ? undefined : "rounded-xl bg-[var(--color-ink-soft)] px-4 py-3";

  return (
    <article
      className={
        plain
          ? undefined
          : `rounded-2xl border p-5 ${
              c.current
                ? "border-[var(--color-gold)]/40 bg-[var(--color-gold)]/8"
                : "border-[var(--color-line)] bg-[var(--color-card)]"
            }`
      }
    >
      <div className="flex items-baseline gap-2">
        <span className="font-display text-[16px] font-bold tabular-nums text-[var(--color-gold-soft)]">
          {fmt(t.fortune.ageRange, { from: c.fromAge, to: c.toAge })}
        </span>
        {c.current && (
          <span
            className={
              plain
                ? "text-[11px] font-semibold text-[var(--color-gold)]"
                : "rounded-full bg-[var(--color-gold)]/20 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-gold)]"
            }
          >
            {t.fortune.now}
          </span>
        )}
      </div>

      <p className="mt-3 text-[15px] leading-relaxed">{c.overview}</p>

      <dl className="mt-4 space-y-2.5">
        {[
          { label: p.relation, value: c.relation },
          { label: p.work, value: c.work },
          { label: p.wealth, value: c.wealth },
        ].map((row) => (
          <div key={row.label} className="flex gap-3">
            {/* 글자에 색 투명도를 걸지 않는다. gold 80%·text 85% 는 card 와 강조 카드 면 위에서 대비가 떨어진다(ADR-0029 2.4). */}
            <dt className="w-8 shrink-0 text-[12px] font-semibold text-[var(--color-gold-soft)]">
              {row.label}
            </dt>
            <dd className="text-[14px] leading-relaxed text-[var(--color-text)]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className={cellClass}>
          <p className="text-[11px] font-semibold text-[var(--color-consensus)]">{p.todo}</p>
          <p className="mt-1 text-[13px] leading-relaxed">{c.todo}</p>
        </div>
        <div className={cellClass}>
          <p className="text-[11px] font-semibold text-[var(--color-split)]">{p.avoid}</p>
          <p className="mt-1 text-[13px] leading-relaxed">{c.avoid}</p>
        </div>
      </div>
    </article>
  );
}

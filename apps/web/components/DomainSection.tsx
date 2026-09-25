import type { DomainSection as Section } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

import { NarrativeCard } from "./NarrativeCard";

/**
 * 영역 하나를 한 덩어리로 보여준다.
 *
 * 결론 한 줄, 문단 하나, 짚어줄 점 몇 개가 사람들이 운세에서 기대하는
 * 형태다. 축을 하나씩 늘어놓는 것은 뒤로 접어둔다.
 */
export function DomainSectionView({
  section,
  t,
}: {
  section: Section;
  t: UiMessages["verdict"];
}) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold text-[var(--color-gold-soft)]">
        {section.title}
      </h2>

      <p className="mt-4 text-[17px] font-semibold leading-relaxed">
        {section.headline}
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text)]/90">
        {section.copy}
      </p>

      <ul className="mt-5 space-y-2.5">
        {section.points.map((p) => (
          <li
            key={p}
            className="flex gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3"
          >
            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
            <span className="text-[14px] leading-relaxed">{p}</span>
          </li>
        ))}
      </ul>

      {section.nuance && (
        <p className="mt-4 rounded-xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 px-4 py-3.5 text-[14px] leading-relaxed">
          {section.nuance}
        </p>
      )}

      {/* 세부 판단은 궁금한 사람만 연다. */}
      <details className="mt-5">
        <summary className="cursor-pointer list-none rounded-full border border-[var(--color-line)] px-4 py-2.5 text-center text-[13px] font-semibold text-[var(--color-muted)]">
          {fmt(t.domainMore, { title: section.title })}
        </summary>
        <div className="mt-4 space-y-3">
          {section.details.map((item) => (
            <NarrativeCard key={item.verdict.axis.id} item={item} t={t} />
          ))}
        </div>
      </details>
    </section>
  );
}

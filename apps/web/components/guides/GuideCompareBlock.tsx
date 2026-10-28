// 체계 비교 구획. 접지 않고 처음부터 다 보인다(UXDR-0011). 서버 컴포넌트다.
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";
import type { GuideCompareRow } from "@/server/guides/guide-types";

export function GuideCompareBlock(props: { copy: GuideUiCopy; rows: readonly GuideCompareRow[] }) {
  const { copy, rows } = props;
  return (
    <section
      data-ux-key="ux.seo_geo_aeo.01.compare_block"
      className="mt-8 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
    >
      <h2
        data-ux-key="ux.seo_geo_aeo.01.compare_heading"
        className="font-display text-xl font-bold break-keep wrap-break-word"
      >
        {copy.compareHeading}
      </h2>
      <div className="mt-4 space-y-4">
        {rows.map((row) => (
          <dl key={row.system} className="border-t border-[var(--color-line)] pt-4 first:border-t-0 first:pt-0">
            <dt className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">{row.system}</dt>
            <dd className="mt-1.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">
              <span className="text-[var(--color-muted)]">{copy.compareBasedOn}</span> {row.basedOn}
            </dd>
            <dd className="mt-1 text-[14px] leading-relaxed text-[var(--color-text)]/85">
              <span className="text-[var(--color-muted)]">{copy.compareLooksAt}</span> {row.looksAt}
            </dd>
          </dl>
        ))}
      </div>
    </section>
  );
}

// 체계 비교 구획. 접지 않고 처음부터 다 보인다(UXDR-0011). 서버 컴포넌트다.
import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";
import type { GuideCompareRow } from "@/server/guides/guide-types";

export function GuideCompareBlock(props: { copy: GuideUiCopy; rows: readonly GuideCompareRow[] }) {
  const { copy, rows } = props;
  return (
    <section data-ux-key="ux.seo_geo_aeo.01.compare_block" className="mt-8">
      <h2
        data-ux-key="ux.seo_geo_aeo.01.compare_heading"
        className={`${KR_BRAND} break-keep wrap-break-word`}
      >
        {copy.compareHeading}
      </h2>
      {/* 글 조각 안이라 상자를 또 두르지 않고 선으로만 나눈다. */}
      <div className="mt-3">
        {rows.map((row) => (
          <dl key={row.system} className="border-t border-(--kr-seam-line) py-4 last:pb-0">
            <dt className="text-[16px] leading-[26px] font-bold">{row.system}</dt>
            <dd className={`mt-1 ${KR_LABEL}`}>
              <span className="text-(--kr-text-muted)">{copy.compareBasedOn}</span> {row.basedOn}
            </dd>
            <dd className={`mt-1 ${KR_LABEL}`}>
              <span className="text-(--kr-text-muted)">{copy.compareLooksAt}</span> {row.looksAt}
            </dd>
          </dl>
        ))}
      </div>
    </section>
  );
}

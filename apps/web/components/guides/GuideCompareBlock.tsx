// 체계 비교 구획. 접지 않고 처음부터 다 보인다(UXDR-0011). 서버 컴포넌트다.
import { KR_BODY, KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";
import type { GuideCompareRow } from "@/server/guides/guide-types";

/** 해설 글 본문과 비교 페이지가 함께 쓴다. `lead` 는 제목 아래 한 줄이다. */
export function GuideCompareBlock(props: { copy: GuideUiCopy; rows: readonly GuideCompareRow[]; lead?: string; className?: string }) {
  const { copy, rows, lead, className = "mt-8" } = props;
  return (
    <section data-ux-key="ux.seo_geo_aeo.01.compare_block" className={className}>
      <h2
        data-ux-key="ux.seo_geo_aeo.01.compare_heading"
        className={`${KR_BRAND} break-keep wrap-break-word`}
      >
        {copy.compareHeading}
      </h2>
      {lead && <p className={`mt-2 ${KR_BODY}`}>{lead}</p>}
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

import { calculationBasisNotice, type CalculationBasisItem } from "@crossfate/narrate";
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { SEAM_EDGE_CLASS } from "@/components/result-layout/seam-edge";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";

const TITLE_ID = "calculation-basis-title";

/**
 * 결과를 어떤 기준으로 계산했는지 밝히는 글. 개인 결과의 읽기 본문 아래, 공유 줄 위에 한 번 놓는다.
 * 사람마다 달라지는 값은 싣지 않는다. 글은 모두 calculationBasisNotice 가 준다.
 */
export function CalculationBasisNotice({ locale }: { locale: AppLocale }): JSX.Element {
  const notice = calculationBasisNotice(locale);
  return (
    <section
      data-calc-basis
      aria-labelledby={TITLE_ID}
      data-ui="patch"
      className={`${patchClass("kr-saemosi")} ${SEAM_EDGE_CLASS} mt-8 break-keep wrap-break-word`}
    >
      <h2 id={TITLE_ID} className={KR_BRAND}>
        {notice.title}
      </h2>
      <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{notice.intro}</p>
      <dl className="mt-4 divide-y divide-(--kr-seam-line) tabular-nums">
        {notice.items.map((item) => (
          <div key={item.id} className="grid gap-1 py-3 lg:grid-cols-[200px_minmax(0,1fr)] lg:items-baseline lg:gap-6">
            <dt className="min-w-0 text-[15px]/[22px] font-bold">{item.label}</dt>
            <dd data-basis-item={item.id} className="min-w-0 text-base/[26px]">
              <BasisText item={item} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** 출처 이름이 글 안에 있으면 그 낱말만 새 탭 링크로 감싼다. 글자는 바꾸지 않는다. */
function BasisText({ item: { text, link } }: { item: CalculationBasisItem }) {
  const at = link ? text.indexOf(link.text) : -1;
  if (!link || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <a href={link.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
        {link.text}
      </a>
      {text.slice(at + link.text.length)}
    </>
  );
}

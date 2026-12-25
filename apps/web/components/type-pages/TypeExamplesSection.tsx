// 이 유형이 나오는 생년월일 예시 절. 예시가 없는 유형은 빈 절이나 「예시 없음」 문구 없이 절을 통째로 그리지 않는다.
import type { JSX } from "react";

import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { formatTypeExampleLine, type TypeExample } from "@/server/type-pages/type-profiles";
import { typePageUxKey } from "@/server/type-pages/ux-key";

export function TypeExamplesSection(props: { examples: readonly TypeExample[]; locale: TypePageLocale }): JSX.Element | null {
  const { examples, locale } = props;
  if (examples.length === 0) return null;
  return (
    <section data-ux-key={typePageUxKey("example_section")} data-ui="patch" className={patchClass("kr-saemosi")}>
      <h2 data-ux-key={typePageUxKey("example_heading")} className={`${KR_BRAND} break-keep`}>
        {TYPE_PAGE_PACKS[locale].ui.exampleHeading}
      </h2>
      <p className={`mt-3 ${KR_LABEL} text-(--kr-text-muted) break-keep`}>{TYPE_PAGE_PACKS[locale].ui.exampleLead}</p>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {examples.map((example) => {
          const line = formatTypeExampleLine(example, locale);
          return (
            <li key={line} data-ux-key={typePageUxKey("example_item")} className="border-b border-(--kr-seam-line) py-3 text-[16px] font-bold">
              {line}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// 유형 페이지의 네 체계 절. 체계마다 위아래 실선 사이에 체계 이름·값 이름·풀이를 한 묶음으로 쌓는다.
import type { JSX } from "react";

import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { typeSystemValueLine, type TypeSystemRow } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { typePageUxKey } from "@/server/type-pages/ux-key";

export function TypeSystemsSection(props: { rows: readonly TypeSystemRow[]; locale: TypePageLocale }): JSX.Element {
  const { rows, locale } = props;
  return (
    <section data-ux-key={typePageUxKey("systems_section")} data-ui="patch" className={patchClass("kr-saemosi")}>
      <h2 data-ux-key={typePageUxKey("systems_heading")} className={`${KR_BRAND} break-keep`}>
        {TYPE_PAGE_PACKS[locale].ui.systemsHeading}
      </h2>
      <p className={`mt-3 ${KR_LABEL} text-(--kr-text-muted) break-keep`}>{TYPE_PAGE_PACKS[locale].ui.systemsLead}</p>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {rows.map((row) => (
          <li key={row.system} data-ux-key={typePageUxKey("system_item")} className="border-b border-(--kr-seam-line) py-5">
            <h3 data-ux-key={typePageUxKey("system_name")} className="font-display text-[17px] font-bold">
              {row.name}
            </h3>
            <p data-ux-key={typePageUxKey("system_value")} className="mt-1 text-[16px] font-bold break-keep">
              {typeSystemValueLine(row, locale)}
            </p>
            <p data-ux-key={typePageUxKey("system_body")} className="mt-2 text-[16px] leading-relaxed break-keep">
              {row.body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

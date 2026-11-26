// 한국어 유형 페이지의 네 체계 절. 체계마다 위아래 실선 사이에 체계 이름·값 이름·풀이를 한 묶음으로 쌓는다.
import type { JSX } from "react";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { typeSystemValueLine, type TypeSystemRow } from "@/server/type-pages/type-page-content";
import { typePageUxKey } from "@/server/type-pages/ux-key";

export function TypeSystemsSection(props: { rows: readonly TypeSystemRow[] }): JSX.Element {
  return (
    <section data-ux-key={typePageUxKey("systems_section")} className="mt-12">
      <h2
        data-ux-key={typePageUxKey("systems_heading")}
        className="font-display text-2xl font-bold text-[var(--color-gold-soft)] break-keep"
      >
        {TYPE_PAGE_UI_COPY_KO.systemsHeading}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)] break-keep">
        {TYPE_PAGE_UI_COPY_KO.systemsLead}
      </p>
      <ul className="mt-5 border-t border-[var(--color-line)]">
        {props.rows.map((row) => (
          <li key={row.system} data-ux-key={typePageUxKey("system_item")} className="border-b border-[var(--color-line)] py-5">
            <h3 data-ux-key={typePageUxKey("system_name")} className="font-display text-[17px] font-bold">
              {row.name}
            </h3>
            <p data-ux-key={typePageUxKey("system_value")} className="mt-1 text-[16px] font-bold text-[var(--color-gold-soft)] break-keep">
              {typeSystemValueLine(row)}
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

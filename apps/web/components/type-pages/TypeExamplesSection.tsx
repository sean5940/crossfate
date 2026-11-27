// 이 유형이 나오는 생년월일 예시 절. 예시가 없는 유형은 빈 절이나 「예시 없음」 문구 없이 절을 통째로 그리지 않는다.
import type { JSX } from "react";

import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { formatTypeExampleLine, type TypeExample } from "@/server/type-pages/type-profiles";
import { typePageUxKey } from "@/server/type-pages/ux-key";

export function TypeExamplesSection(props: { examples: readonly TypeExample[] }): JSX.Element | null {
  if (props.examples.length === 0) return null;
  return (
    <section data-ux-key={typePageUxKey("example_section")} className="mt-12">
      <h2
        data-ux-key={typePageUxKey("example_heading")}
        className="font-display text-2xl font-bold text-[var(--color-gold-soft)] break-keep"
      >
        {TYPE_PAGE_UI_COPY_KO.exampleHeading}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)] break-keep">
        {TYPE_PAGE_UI_COPY_KO.exampleLead}
      </p>
      <ul className="mt-5 border-t border-[var(--color-line)]">
        {props.examples.map((example) => {
          const line = formatTypeExampleLine(example);
          return (
            <li key={line} data-ux-key={typePageUxKey("example_item")} className="border-b border-[var(--color-line)] py-3 text-[16px] font-bold">
              {line}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

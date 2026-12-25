// 유형 페이지의 펼친 FAQ 절. 접힘 없이 질문과 답을 실선 사이에 쌓는다.
// 페이지가 FAQPage 구조화 데이터에 넘기는 목록과 같은 목록을 받아 화면과 구조화 데이터의 문장·순서가 같다.
import type { JSX } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { TypePageLocale } from "@/content/type-pages/locales";
import type { FaqItem } from "@/server/seo/json-ld";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { typePageUxKey } from "@/server/type-pages/ux-key";

export function TypeFaqSection(props: { items: readonly FaqItem[]; locale: TypePageLocale }): JSX.Element {
  const { items, locale } = props;
  return (
    <section data-ux-key={typePageUxKey("faq_section")} data-faq-list="" data-ui="patch" className={patchClass("kr-saemosi")}>
      <h2 data-ux-key={typePageUxKey("faq_heading")} className={`${KR_BRAND} break-keep`}>
        {TYPE_PAGE_PACKS[locale].ui.faqHeading}
      </h2>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {items.map((item) => (
          <li key={item.question} data-ux-key={typePageUxKey("faq_item")} data-faq-item="" className="border-b border-(--kr-seam-line) py-5">
            <h3 data-ux-key={typePageUxKey("faq_question")} data-faq-question="" className="text-[16px] font-bold break-keep">
              {item.question}
            </h3>
            <p data-ux-key={typePageUxKey("faq_answer")} data-faq-answer="" className="mt-2 text-[16px] leading-relaxed break-keep">
              {item.answer}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

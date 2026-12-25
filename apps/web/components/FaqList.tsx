import type { ReactNode } from "react";

import { KR_BODY, KR_READING } from "@/components/newyear/kr-ui";
import type { FaqItem } from "@/server/seo/json-ld";

/**
 * 첫 화면 문답 목록. 접힘은 details 로 두어 스크립트 없이도 열리고 답이 응답 HTML 에 있다.
 * `after` 는 마지막 답 아래에 놓는 링크다. 구조화 데이터에는 답 글만 실리므로 답 밖에 둔다.
 */
export function FaqList({ items, after }: { items: readonly FaqItem[]; after?: ReactNode }) {
  return (
    <div className="mt-4 border-t-2 border-(--kr-seam-line)" data-faq-list="">
      {items.map((item, index) => (
        <details key={item.question} data-faq-item="" className="group border-b-2 border-(--kr-seam-line)">
          <summary
            data-faq-question=""
            className={`${KR_BODY} flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold [&::-webkit-details-marker]:hidden`}
          >
            <span className="min-w-0">{item.question}</span>
            {/* 열림 표시를 글자로 넣으면 질문 글에 섞여 FAQPage 구조화 데이터와 어긋난다. */}
            <span aria-hidden="true" className="shrink-0 before:content-['+'] group-open:before:content-['−']" />
          </summary>
          <p data-faq-answer="" className={`${KR_READING} pb-5`}>
            {item.answer}
          </p>
          {after !== undefined && index === items.length - 1 ? <div className="-mt-3 pb-4">{after}</div> : null}
        </details>
      ))}
    </div>
  );
}

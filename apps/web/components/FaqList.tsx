import type { FaqItem } from "@/server/seo/json-ld";

/** 홈 FAQ 목록. 접힘(details)과 클래스는 그대로이고 data-faq-* 표지만 단다. */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="mt-4 space-y-2.5" data-faq-list="">
      {items.map((item) => (
        <details
          key={item.question}
          data-faq-item=""
          className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
        >
          <summary
            data-faq-question=""
            className="cursor-pointer list-none text-[15px] font-semibold"
          >
            {item.question}
          </summary>
          <p
            data-faq-answer=""
            className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]/85"
          >
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

import { Link } from "@/components/ui/Link";
import type { CopyLocale } from "@/i18n/config";
import { legalEditionHref } from "@/i18n/legal/editions";
import type { LegalChangeSummary as ChangeSummary } from "@/lib/legal";

/**
 * 약관 화면 첫머리의 바뀐 점 요약과 바로 앞 판으로 가는 링크(ADR-0041 2.8).
 * 소개 문단 뒤, 첫 조항 제목 앞에 둔다. 카드나 장식 없이 글 한 줄과 링크 하나만 그린다.
 */
export function LegalChangeSummary({
  locale,
  slug,
  summary,
}: {
  locale: CopyLocale;
  slug: string;
  summary: ChangeSummary;
}) {
  return (
    <div className="mt-5">
      <p className="text-[14px] leading-relaxed text-[var(--color-text)]">{summary.text}</p>
      <Link
        href={legalEditionHref(locale, slug, summary.previousDate)}
        className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[var(--color-gold)] underline underline-offset-4"
      >
        {summary.previousLabel}
      </Link>
    </div>
  );
}

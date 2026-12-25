import { KR_BRAND, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { newyearExplain } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/i18n/newyear-locales";

/** 토정비결·삼재·설이 무엇인지 풀어 주는 조각이다. 한국어 화면에는 두지 않는다. */
export function NewyearExplain({ locale, className }: { locale: NewyearLocale; className?: string }) {
  const explain = newyearExplain(locale);
  if (explain === null) return null;
  const { title, tojeong, samjae, seol, sign } = explain;
  return (
    <KrPiece tone="ssuk" className={className}>
      <h2 className={KR_BRAND}>{title}</h2>
      <ul className={`${KR_LABEL} mt-2 grid gap-2`}>
        {[tojeong, samjae, seol, sign].map((text) => (text === undefined ? null : <li key={text}>{text}</li>))}
      </ul>
    </KrPiece>
  );
}

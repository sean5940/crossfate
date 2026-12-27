import { KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import cardCopy from "@/i18n/newyear-card.json";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { newyearCardPath } from "@/server/newyear/paths";

/** 새해 연하장으로 가는 조각이다. 연하장이 없는 언어에서는 아무것도 그리지 않는다. */
export function NewyearCardLink({ locale, uxKey, className }: { locale: NewyearLocale; uxKey: string; className?: string }) {
  if (!isNewyearCardLocale(locale)) return null;
  const { link } = cardCopy[locale];
  return (
    <KrPiece as="div" tone="ssuk" className={className}>
      <h2 className={KR_BRAND}>{link.title}</h2>
      <Link href={newyearCardPath(locale)} prefetch={false} data-ux-key={uxKey} className={`${KR_SECONDARY_BUTTON} mt-3`}>
        {link.button}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}

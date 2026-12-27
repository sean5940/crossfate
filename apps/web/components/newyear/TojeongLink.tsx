import type { JSX } from "react";

import { KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { tojeongCopy } from "@/content/tojeong";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { isTojeongLocale } from "@/i18n/tojeong-locales";
import { tojeongPath } from "@/server/newyear/paths";

/** 토정비결 조견표로 가는 조각이다. 그 글이 없는 언어에서는 아무것도 그리지 않는다. */
export function TojeongLink({ locale, uxKey, className }: { locale: NewyearLocale; uxKey: string; className: string }): JSX.Element | null {
  if (!isTojeongLocale(locale)) return null;
  return (
    <KrPiece as="div" tone="jjok" className={className}>
      <Link href={tojeongPath(locale)} prefetch={false} data-ux-key={uxKey} className={KR_SECONDARY_BUTTON}>
        {tojeongCopy(locale).entry}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}

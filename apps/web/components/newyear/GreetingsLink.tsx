import Link from "next/link";
import type { JSX } from "react";

import { KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { greetingsCopy } from "@/content/newyear-greetings";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { newyearGreetingsPath } from "@/server/newyear/paths";

/** 연말·새해 인사말 쪽으로 가는 조각이다. 그 글이 없는 언어에서는 아무것도 그리지 않는다. */
export function GreetingsLink({ locale, uxKey, className }: { locale: NewyearLocale; uxKey: string; className: string }): JSX.Element | null {
  if (!isNewyearGreetingsLocale(locale)) return null;
  return (
    <KrPiece as="div" tone="ssuk" className={className}>
      <Link href={newyearGreetingsPath(locale)} prefetch={false} data-ux-key={uxKey} className={KR_SECONDARY_BUTTON}>
        {greetingsCopy(locale).entry}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}

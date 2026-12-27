import type { JSX } from "react";

import { KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { greetingsCopy } from "@/content/newyear-greetings";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { greetingTime } from "@/server/newyear/greeting-season";
import { newyearGreetingsPath } from "@/server/newyear/paths";

/** 연말·새해 인사말 쪽으로 가는 조각이다. 그 글이 없는 언어이거나 인사철(12월부터 설 다음 날까지)이 아니면 아무것도 그리지 않는다. */
export function GreetingsLink({ locale, now, uxKey, className }: { locale: NewyearLocale; now: Date; uxKey: string; className: string }): JSX.Element | null {
  if (!isNewyearGreetingsLocale(locale) || greetingTime(now).season === "off") return null;
  return (
    <KrPiece as="div" tone="ssuk" className={className}>
      <Link href={newyearGreetingsPath(locale)} prefetch={false} data-ux-key={uxKey} className={KR_SECONDARY_BUTTON}>
        {greetingsCopy(locale).entry}
        <KrIcon name="next" size={20} />
      </Link>
    </KrPiece>
  );
}

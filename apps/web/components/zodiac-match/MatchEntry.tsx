/** 다른 화면에서 띠 궁합으로 이어지는 링크다. `slug` 를 주면 그 띠의 쪽으로 간다. 글이 없는 언어에서는 그리지 않는다. */
import type { JSX } from "react";

import { Button } from "@/components/ui/Button";
import { ZODIAC_MATCH_ENTRY } from "@/content/zodiac-match/entry";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { zodiacMatchHref, zodiacSignHref } from "@/lib/zodiac-match/address";
import type { DdiSlug } from "@/server/newyear/constants";
import { signHeadText } from "@/server/zodiac-match/names";

export function MatchEntry({ locale, slug, uxKey, className }: { locale: string; slug?: DdiSlug; uxKey: string; className?: string }): JSX.Element | null {
  if (!isZodiacMatchLocale(locale)) return null;
  return (
    <Button variant="link" href={slug === undefined ? zodiacMatchHref(locale) : zodiacSignHref(locale, slug)} uxKey={uxKey} className={className}>
      {slug === undefined ? ZODIAC_MATCH_ENTRY[locale].name : signHeadText(locale, slug).heading}
    </Button>
  );
}

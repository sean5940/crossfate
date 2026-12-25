import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH } from "@/lib/birth-year/years";
import { birthYearPack } from "@/server/birth-year/packs";

/** 만세력을 보러 온 사람이 나이와 띠만 빨리 보고 싶을 때의 입구다. 나이표가 없는 언어에서는 그리지 않는다. */
export function AgeEntry({ locale, uxKey }: { locale: AppLocale; uxKey: string }): JSX.Element | null {
  if (!isBirthYearLocale(locale)) return null;
  const { age, nav } = birthYearPack(locale).copy;
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonssuk" weave href={publicPath(locale, AGE_PATH)} uxKey={uxKey}>
        <span className={`${KR_BRAND} block`}>{age.title}</span>
        <span className={`${KR_CAPTION} mt-1 block`}>{nav.ageDesc}</span>
      </Patch>
    </PatchGrid>
  );
}

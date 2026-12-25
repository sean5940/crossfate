/** 날짜 도구에서 음력 쪽으로 들어오는 조각이다. 서버가 그리고 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { lunarCopy } from "@/content/lunar";
import type { AppLocale } from "@/i18n/config";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { publicPath } from "@/i18n/public-path";
import { LUNAR_PATH } from "@/lib/lunar/paths";

export function LunarEntry({ locale, uxKey }: { locale: AppLocale; uxKey: string }): JSX.Element | null {
  if (!isLunarLocale(locale)) return null;
  const { title, note } = lunarCopy(locale).entry;
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonjjok" weave href={publicPath(locale, LUNAR_PATH)} uxKey={uxKey}>
        <span className={`${KR_BRAND} block`}>{title}</span>
        <span className={`${KR_CAPTION} mt-1 block`}>{note}</span>
      </Patch>
    </PatchGrid>
  );
}

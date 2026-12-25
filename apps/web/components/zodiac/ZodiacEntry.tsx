/** 다른 화면에서 띠 순서와 12간지 표로 이어지는 조각이다. 글이 없는 언어에서는 그리지 않는다. */
import type { JSX } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { zodiacCopy } from "@/content/zodiac";
import { publicPath } from "@/i18n/public-path";
import { isZodiacLocale } from "@/i18n/zodiac-locales";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";

import { FIGURE_CLOTH, SignFigure } from "./SignFigure";

export function ZodiacEntry({ locale, uxKey, className = "" }: { locale: string; uxKey: string; className?: string }): JSX.Element | null {
  if (!isZodiacLocale(locale)) return null;
  return (
    <div data-cf-template="" className={`grid bg-(--kr-seam-line) p-[2px] ${className}`}>
      <Patch tone="kr-yeonjjok" href={publicPath(locale, ZODIAC_PATH)} uxKey={uxKey} className="flex items-center gap-3">
        <span className={`${KR_BRAND} min-w-0 flex-1 underline underline-offset-4`}>{zodiacCopy(locale).entry}</span>
        {[0, 1].map((branch) => (
          <SignFigure key={branch} branch={branch} box={48} className={FIGURE_CLOTH} />
        ))}
      </Patch>
    </div>
  );
}

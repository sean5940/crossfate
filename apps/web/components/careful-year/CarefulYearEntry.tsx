/** 다른 화면에서 네 나라의 조심하는 해로 이어지는 길이다. 글이 없는 언어에서는 그리지 않는다. */
import type { JSX } from "react";

import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import { FIGURE_CLOTH, SignFigure } from "@/components/zodiac/SignFigure";
import { carefulYearCopy } from "@/content/careful-year";
import { isCarefulYearLocale } from "@/i18n/careful-year-locales";
import { publicPath } from "@/i18n/public-path";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";

/** 글 아래에 붙는 한 줄이다. */
export function CarefulYearLink({ locale, uxKey, className = "" }: { locale: string; uxKey: string; className?: string }): JSX.Element | null {
  if (!isCarefulYearLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, CAREFUL_YEAR_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4 ${className}`}>
      {carefulYearCopy(locale).entry}
    </Link>
  );
}

/** 띠 인형 둘이 함께 서는 조각이다. 양과 소는 서로 맞은편에 앉는 띠다. */
export function CarefulYearEntry({ locale, uxKey, className = "" }: { locale: string; uxKey: string; className?: string }): JSX.Element | null {
  if (!isCarefulYearLocale(locale)) return null;
  return (
    <div className={`grid bg-(--kr-seam-line) p-[2px] ${className}`}>
      <Patch tone="kr-yeonssuk" href={publicPath(locale, CAREFUL_YEAR_PATH)} uxKey={uxKey} className="flex items-center gap-3">
        <span className={`${KR_BRAND} min-w-0 flex-1 underline underline-offset-4`}>{carefulYearCopy(locale).entry}</span>
        {[7, 1].map((branch) => (
          <SignFigure key={branch} branch={branch} box={48} className={FIGURE_CLOTH} />
        ))}
      </Patch>
    </div>
  );
}

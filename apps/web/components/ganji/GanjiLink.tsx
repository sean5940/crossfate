/** 다른 쪽에서 육십갑자 표로 가는 글 링크다. 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { ganjiTexts } from "@/content/ganji/seo";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { publicPath } from "@/i18n/public-path";
import { GANJI_PATH } from "@/lib/ganji/paths";

export function GanjiLink({ locale, uxKey }: { locale: string; uxKey: string }): JSX.Element | null {
  if (!isGanjiLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, GANJI_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`}>
      {ganjiTexts(locale).entry}
    </Link>
  );
}

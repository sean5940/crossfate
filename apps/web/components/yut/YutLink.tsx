/** 설과 대보름을 말하는 다른 쪽에서 윷놀이 쪽으로 가는 글 링크다. 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { YUT_ENTRY } from "@/content/yut/entry";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { isYutLocale } from "@/i18n/yut-locales";
import { YUT_PATH } from "@/lib/yut/paths";

export function YutLink({ locale, uxKey, className = "" }: { locale: AppLocale; uxKey: string; className?: string }): JSX.Element | null {
  if (!isYutLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, YUT_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} ${className} inline-flex min-h-11 items-center underline underline-offset-4 print:hidden`}>
      {YUT_ENTRY.link}
    </Link>
  );
}

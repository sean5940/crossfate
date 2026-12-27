/** 절기 시각을 말하는 다른 쪽에서 24절기 쪽으로 가는 글 링크다. 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import type { AppLocale } from "@/i18n/config";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { publicPath } from "@/i18n/public-path";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";

export function JeolgiLink({ locale, uxKey }: { locale: AppLocale; uxKey: string }): JSX.Element | null {
  if (!isJeolgiLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, JEOLGI_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
      {jeolgiTexts(locale).entry}
    </Link>
  );
}

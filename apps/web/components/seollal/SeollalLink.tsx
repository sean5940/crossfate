/** 설날을 말하는 다른 쪽에서 설날 쪽으로 가는 글 링크다. 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { SEOLLAL_ENTRY } from "@/content/seollal/entry";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { isSeollalLocale } from "@/i18n/seollal-locales";
import { SEOLLAL_PATH } from "@/lib/seollal/paths";

export function SeollalLink({ locale, uxKey }: { locale: AppLocale; uxKey: string }): JSX.Element | null {
  if (!isSeollalLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, SEOLLAL_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
      {SEOLLAL_ENTRY.link}
    </Link>
  );
}

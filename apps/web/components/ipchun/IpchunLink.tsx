/** 입춘을 말하는 다른 쪽에서 입춘 쪽으로 가는 글 링크다. 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import type { AppLocale } from "@/i18n/config";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { publicPath } from "@/i18n/public-path";
import { IPCHUN_PATH } from "@/lib/ipchun/paths";

export function IpchunLink({ locale, uxKey, label = IPCHUN_TEXTS.entry, className = "" }: { locale: AppLocale; uxKey: string; label?: string; className?: string }): JSX.Element | null {
  if (!isJeolgiLocale(locale)) return null;
  return (
    <Link href={publicPath(locale, IPCHUN_PATH)} prefetch={false} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4 ${className}`}>
      {label}
    </Link>
  );
}

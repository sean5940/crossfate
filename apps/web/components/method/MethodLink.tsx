/** 다른 화면에서 사주 계산 방법으로 이어지는 글자 링크다. 글이 없는 언어에서는 그리지 않는다. */
import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { methodCopy } from "@/content/method";
import { isMethodLocale } from "@/i18n/method-locales";
import { publicPath } from "@/i18n/public-path";
import { METHOD_HOURS_ID, METHOD_PATH } from "@/lib/method/paths";

/** `hours` 를 주면 쪽 맨 위가 아니라 열두 시 표로 바로 간다. */
export function MethodLink({ locale, uxKey, hours = false }: { locale: string; uxKey: string; hours?: boolean }): JSX.Element | null {
  if (!isMethodLocale(locale)) return null;
  const { entry } = methodCopy(locale);
  const path = publicPath(locale, METHOD_PATH);
  return (
    <Link
      href={hours ? `${path}#${METHOD_HOURS_ID}` : path}
      prefetch={false}
      data-ux-key={uxKey}
      className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}
    >
      {hours ? entry.hours : entry.name}
    </Link>
  );
}

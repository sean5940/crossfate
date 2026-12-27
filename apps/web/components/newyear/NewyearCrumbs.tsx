import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { newyearCopy, newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { newyearDdiHubPath } from "@/server/newyear/paths";

const LINK = "inline-flex min-h-11 min-w-11 items-center underline underline-offset-4";

/**
 * 띠별 운세의 지금 위치다. `current` 가 없으면 모음 쪽이라 목록 이름이 지금 쪽이 된다.
 * 넓은 폭은 머리줄의 뒤로 가기 옆으로 올려 열두 띠와 출생 해가 첫 화면 안에 들어오게 한다.
 */
export function NewyearCrumbs({ locale, current }: { locale: NewyearLocale; current?: string }): JSX.Element {
  const { crumbLabel, crumbList } = newyearDdiCopy(locale);
  return (
    <nav aria-label={crumbLabel} className="min-[1100px]:absolute min-[1100px]:top-1.5 min-[1100px]:left-28">
      <ol className={`${KR_CAPTION} flex min-h-11 flex-wrap items-center gap-x-2 text-(--kr-text-muted)`}>
        <li>
          <Link href={publicPath(locale, "")} prefetch={false} className={LINK}>
            {newyearCopy(locale).nav.home}
          </Link>
        </li>
        <li className={`flex items-center gap-2 ${current === undefined ? "text-(--kr-text)" : ""}`}>
          <span aria-hidden="true">/</span>
          {current === undefined ? (
            crumbList
          ) : (
            <Link href={newyearDdiHubPath(locale)} prefetch={false} data-ux-key="ux.newyear_ddi.01.hub" className={LINK}>
              {crumbList}
            </Link>
          )}
        </li>
        {current === undefined ? null : (
          <li className="flex gap-2 text-(--kr-text)">
            <span aria-hidden="true">/</span>
            {current}
          </li>
        )}
      </ol>
    </nav>
  );
}

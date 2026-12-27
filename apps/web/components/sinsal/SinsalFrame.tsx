import type { JSX, ReactNode } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { SINSAL_INDEX } from "@/content/sinsal/index-page";
import { publicPath } from "@/i18n/public-path";
import type { SinsalLocale } from "@/i18n/sinsal-locales";
import { SINSAL_PATH } from "@/lib/sinsal/paths";

const CRUMB = "inline-flex min-h-9 items-center underline underline-offset-4";

/** 열세 쪽의 틀이다. `here` 는 뜻 쪽의 이름이고 도구 쪽은 비워 둔다. */
export function SinsalFrame({ locale, path, here, ux, children }: { locale: SinsalLocale; path: string; here?: string; ux: string; children: ReactNode }): JSX.Element {
  return (
    <PageFrame
      locale={locale}
      pathname={publicPath(locale, path)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <nav aria-label="지금 있는 곳" data-ux-key={`${ux}.crumbs`}>
        <ol className={`${KR_CAPTION} -mt-2 mb-1 flex flex-wrap items-center gap-x-2`}>
          <li>
            <Link href={publicPath(locale, "")} prefetch={false} className={CRUMB}>
              처음으로
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {here === undefined ? null : (
            <>
              <li>
                <Link href={publicPath(locale, SINSAL_PATH)} prefetch={false} className={CRUMB}>
                  {SINSAL_INDEX.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li aria-current="page">{here ?? SINSAL_INDEX.name}</li>
        </ol>
      </nav>
      {children}
    </PageFrame>
  );
}

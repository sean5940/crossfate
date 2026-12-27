import type { JSX, ReactNode } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { zodiacMatchUi } from "@/content/zodiac-match";
import { publicPath } from "@/i18n/public-path";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { zodiacMatchHref } from "@/lib/zodiac-match/address";

const CRUMB = "inline-flex min-h-9 items-center underline underline-offset-4";

/** 띠 궁합 열세 쪽의 틀이다. `here` 는 띠 쪽의 이름이고 허브는 비워 둔다. */
export function MatchFrame({ locale, path, here, uxKey, children }: { locale: ZodiacMatchLocale; path: string; here?: string; uxKey: string; children: ReactNode }): JSX.Element {
  const ui = zodiacMatchUi(locale);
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
      <nav aria-label={ui.here} data-ux-key={uxKey}>
        <ol className={`${KR_CAPTION} -mt-4 flex flex-wrap items-center gap-x-2`}>
          <li>
            <Link href={publicPath(locale, "")} prefetch={false} className={CRUMB}>
              {ui.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {here === undefined ? null : (
            <>
              <li>
                <Link href={zodiacMatchHref(locale)} prefetch={false} className={CRUMB}>
                  {ui.title}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li aria-current="page">{here ?? ui.title}</li>
        </ol>
      </nav>
      <div data-cf-body="">{children}</div>
    </PageFrame>
  );
}

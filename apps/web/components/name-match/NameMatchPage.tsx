/** 이름 궁합 쪽이다. 넣는 칸과 판은 브라우저가 맡고 처음 보기와 설명 글은 서버가 다 그린다. */
import Link from "next/link";
import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { PageFrame } from "@/components/ui/PageFrame";
import { nameMatchCopy } from "@/content/name-match";
import type { NameMatchLocale } from "@/i18n/name-match-locales";
import { publicPath } from "@/i18n/public-path";
import { SENT_SCRIPT } from "@/lib/name-match/link";
import { NAME_MATCH_PATH } from "@/lib/name-match/paths";
import { withStartIntent } from "@/lib/start-intent";
import { absoluteUrl } from "@/server/seo/site-origin";

import { krKanaHangul } from "./fonts";
import { nameKey } from "./keys";
import { NameMatchDesk } from "./NameMatchDesk";
import { NameMatchGuide } from "./NameMatchGuide";

/** 처음에 끝까지 풀어 보이는 두 이름이다. */
const EXAMPLE = ["이몽룡", "성춘향"] as const;

export function NameMatchPage({ locale }: { locale: NameMatchLocale }): JSX.Element {
  const { guide, home, here, title, desk, board, result, strokes, ways, picture } = nameMatchCopy(locale);
  const path = publicPath(locale, NAME_MATCH_PATH);
  const homeHref = publicPath(locale, "");
  return (
    <PageFrame
      locale={locale}
      pathname={path}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={homeHref} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <nav aria-label={here} data-ux-key={nameKey("crumbs")}>
        <ol className={`${KR_CAPTION} -mt-4 flex flex-wrap items-center gap-x-2`}>
          <li>
            <Link href={homeHref} prefetch={false} className="inline-flex min-h-9 items-center underline underline-offset-4">
              {home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <div data-cf-body="" className={locale === "ja" ? `${krKanaHangul.variable} name-match-hangul` : undefined}>
        {/* 스크립트가 이 요소에 표시를 달아 서버가 그린 모습과 달라진다. */}
        <div suppressHydrationWarning>
          <script dangerouslySetInnerHTML={{ __html: SENT_SCRIPT }} />
          <NameMatchDesk locale={locale} copy={{ title, desk, board, result, strokes, ways, picture }} pageUrl={absoluteUrl(path)} path={path} birthHref={withStartIntent(publicPath(locale, "/birth"), "match")} example={EXAMPLE} />
        </div>
        <NameMatchGuide locale={locale} copy={guide} />
      </div>
    </PageFrame>
  );
}

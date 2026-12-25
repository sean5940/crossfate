/**
 * 뽑기 화면 라우트다 (ADR-0035 2.1·6절). 산통 글을 쓴 언어(`SANTONG_LOCALES`)에 있고 다른 언어는 404 다. 뽑기 토큰과 남은 횟수는 모든 언어가 함께 쓴다.
 *
 * 요청 쿠키의 뽑기 토큰으로 오늘 남은 횟수를 정하므로 동적 렌더다. 토큰이 없는 요청(검색 로봇 포함)은 저장소를 열지 않고 3 이다.
 * 토큰 값은 화면 HTML 에 싣지 않는다.
 */

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { KR_DISPLAY } from "@/components/newyear/kr-ui";
import { omikujiDrawTexts } from "@/components/omikuji/client-texts-by-locale";
import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiDrawPanelByLocale } from "@/components/omikuji/OmikujiDrawPanel";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiPageViewTracker } from "@/components/omikuji/OmikujiPageViewTracker";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { kstDateKey } from "@/server/fortune-calendar/kst-period";
import { getDrawStore, remainingFor } from "@/server/omikuji/draw-store";
import { OMIKUJI_DAILY_LIMIT } from "@/server/omikuji/grades";
import {
  OMIKUJI_GRADE_PREVIEW_SIZE,
  isOmikujiLocale,
  omikujiInvitePreviewPath,
  omikujiPath,
  omikujiResultPath,
  type OmikujiLocale,
} from "@/server/omikuji/paths";
import { DRAW_TOKEN_COOKIE, readDrawToken } from "@/server/omikuji/token";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

const UX = "ux.omikuji_draw.01.";

/** 꺼진 언어는 pageContext 가, 켜졌어도 산통 화면이 없는 언어면 여기서 404 로 보낸다. */
async function resolveLocale(params: Params["params"]): Promise<OmikujiLocale> {
  const { locale } = await pageContext(params);
  if (!isOmikujiLocale(locale)) notFound();
  return locale;
}

/** 메타는 쿠키와 저장소를 읽지 않는다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { documentTitle: title, intro: description } = omikujiCopy(locale).draw;
  const page = findPublicPage("omikuji");
  const metadata: Metadata = { title, description, alternates: page ? alternatesMetadata(page, locale) : undefined };
  if (locale === "ko") return metadata;
  return {
    ...metadata,
    openGraph: {
      url: absoluteUrl(omikujiPath(locale)),
      title,
      description,
      images: [{ url: absoluteUrl(omikujiInvitePreviewPath(locale)), ...OMIKUJI_GRADE_PREVIEW_SIZE }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function OmikujiPage({ params }: Params): Promise<JSX.Element> {
  const locale = await resolveLocale(params);
  const { draw, head } = omikujiCopy(locale);
  const cookieValue = (await cookies()).get(DRAW_TOKEN_COOKIE)?.value;
  const token = cookieValue === undefined ? null : readDrawToken(`${DRAW_TOKEN_COOKIE}=${cookieValue}`);
  const today = kstDateKey(new Date());
  const remaining = token === null ? OMIKUJI_DAILY_LIMIT : await remainingFor(getDrawStore(), token, today);
  const ld = webPageJsonLdBlock(findPublicPage("omikuji"), locale, draw.intro);

  return (
    <>
      <OmikujiPageViewTracker />
      {ld && <JsonLdScript json={ld} />}
      <ScreenFrame
        locale={locale}
        pathname={omikujiPath(locale)}
        open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
        title={<OmikujiFrameTitle title={head.drawTitle} backHref={publicPath(locale, "")} backLabel={head.drawBack} />}
      >
        <OmikujiDrawPanelByLocale
          locale={locale}
          texts={omikujiDrawTexts(locale)}
          remaining={remaining}
          lastResultPath={remaining === 0 ? omikujiResultPath(today, 3, locale) : null}
        >
          <h1 data-ux-key={`${UX}page_title`} className={KR_DISPLAY}>
            {draw.title}
          </h1>
        </OmikujiDrawPanelByLocale>
      </ScreenFrame>
    </>
  );
}

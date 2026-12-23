/**
 * 뽑기 화면 라우트다 (ADR-0035 2.1·6절). 한국어에만 있고 다른 언어는 404 다.
 *
 * 요청 쿠키의 뽑기 토큰으로 오늘 남은 횟수를 정하므로 동적 렌더다. 토큰이 없는 요청(검색 로봇 포함)은 저장소를 열지 않고 3 이다.
 * 토큰 값은 화면 HTML 에 싣지 않는다.
 */

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { KR_DISPLAY } from "@/components/newyear/kr-ui";
import { OMIKUJI_DRAW_COPY_KO, OMIKUJI_HEAD_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiDrawPanelKo } from "@/components/omikuji/OmikujiDrawPanel";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiPageViewTracker } from "@/components/omikuji/OmikujiPageViewTracker";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { pageContext } from "@/i18n/server";
import { kstDateKey } from "@/server/fortune-calendar/kst-period";
import { getDrawStore, remainingFor } from "@/server/omikuji/draw-store";
import { OMIKUJI_DAILY_LIMIT } from "@/server/omikuji/grades";
import { omikujiResultPath } from "@/server/omikuji/paths";
import { DRAW_TOKEN_COOKIE, readDrawToken } from "@/server/omikuji/token";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

const COPY = OMIKUJI_DRAW_COPY_KO;
const UX = "ux.omikuji_draw.01.";

/** 꺼진 언어는 pageContext 가, 켜졌어도 한국어가 아니면 여기서 404 로 보낸다. */
async function resolveKo(params: Params["params"]) {
  const context = await pageContext(params);
  if (context.locale !== "ko") notFound();
  return context;
}

/** 메타는 쿠키와 저장소를 읽지 않는다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await resolveKo(params);
  const page = findPublicPage("omikuji");
  return {
    title: COPY.documentTitle,
    description: COPY.intro,
    alternates: page ? alternatesMetadata(page, "ko") : undefined,
  };
}

export default async function OmikujiPage({ params }: Params): Promise<JSX.Element> {
  await resolveKo(params);
  const cookieValue = (await cookies()).get(DRAW_TOKEN_COOKIE)?.value;
  const token = cookieValue === undefined ? null : readDrawToken(`${DRAW_TOKEN_COOKIE}=${cookieValue}`);
  const today = kstDateKey(new Date());
  const remaining = token === null ? OMIKUJI_DAILY_LIMIT : await remainingFor(getDrawStore(), token, today);
  const ld = webPageJsonLdBlock(findPublicPage("omikuji"), "ko", COPY.intro);

  return (
    <>
      <OmikujiPageViewTracker />
      {ld && <JsonLdScript json={ld} />}
      <ScreenFrame
        locale="ko"
        pathname="/santong"
        open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
        title={<OmikujiFrameTitle title={OMIKUJI_HEAD_COPY_KO.drawTitle} backHref="/" backLabel={OMIKUJI_HEAD_COPY_KO.drawBack} />}
      >
        <OmikujiDrawPanelKo remaining={remaining} lastResultPath={remaining === 0 ? omikujiResultPath(today, 3) : null}>
          <h1 data-ux-key={`${UX}page_title`} className={KR_DISPLAY}>
            {COPY.title}
          </h1>
        </OmikujiDrawPanelKo>
      </ScreenFrame>
    </>
  );
}

/**
 * 뽑기 결과 화면 라우트다 (ADR-0042 2.3·2.4·6절). 한국어에만 있고 다른 언어는 404 다.
 *
 * 요청 쿠키의 뽑기 토큰으로 그 날짜·회차 기록을 읽어 결과 화면을 그린다. 날짜·회차 꼴이 틀리거나 토큰이 없거나
 * 이 토큰의 기록이 없으면 `notFound()` 로 이 구역의 찾을 수 없음 화면(`not-found.tsx`)을 보인다. 리디렉트하지 않는다.
 * `resolveOmikujiResultPage` 는 판정과 요소를 값으로 돌려주는 진입점이고 시험이 deps 를 넣어 부른다.
 * 메타데이터는 쿠키와 저장소를 읽지 않고 색인을 막는다.
 */

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { OmikujiResult } from "@/components/omikuji/OmikujiResult";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { birthInputPath } from "@/server/guides/guide-routing";
import { OMIKUJI_RESULT_ROBOTS, omikujiPath, omikujiShareUrl, parseResultParams } from "@/server/omikuji/paths";
import { loadResultView, type OmikujiPageDeps } from "@/server/omikuji/result-view";
import { DRAW_TOKEN_COOKIE, readDrawToken } from "@/server/omikuji/token";
import { getSiteOrigin } from "@/server/seo/site-origin";

export const dynamic = "force-dynamic";

export type OmikujiResultPageOutcome =
  | { kind: "found"; element: JSX.Element }
  | { kind: "not_found"; element: JSX.Element };

/** `deps.cookieHeader` 가 없으면(undefined) 요청 쿠키에서 읽고 null 이면 쿠키 없음으로 본다. */
async function cookieHeaderOf(deps?: Partial<OmikujiPageDeps>): Promise<string | null> {
  if (deps?.cookieHeader !== undefined) return deps.cookieHeader;
  const value = (await cookies()).get(DRAW_TOKEN_COOKIE)?.value;
  return value === undefined ? null : `${DRAW_TOKEN_COOKIE}=${value}`;
}

export async function resolveOmikujiResultPage(
  params: { day: string; n: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  const notFoundOutcome: OmikujiResultPageOutcome = { kind: "not_found", element: <OmikujiResultNotFound /> };
  const parsed = parseResultParams(params.day, params.n);
  if (parsed === null) return notFoundOutcome;
  const token = readDrawToken(await cookieHeaderOf(deps));
  const view = await loadResultView(token, parsed.kstDay, parsed.drawIndex, deps);
  if (view === null) return notFoundOutcome;
  const shareUrl = omikujiShareUrl(deps?.siteOrigin ?? getSiteOrigin(), view.shareId);
  return {
    kind: "found",
    // 라우트 틀이 차분한 화면 표지를 넘기고 결과 화면이 루트 요소에 붙인다(바탕 빛 끄기, UXDR-0039).
    element: (
      <OmikujiResult
        view={view}
        shareUrl={shareUrl}
        sajuHref={birthInputPath("ko")}
        redrawHref={omikujiPath()}
        data-calm="true"
      />
    ),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { ...OMIKUJI_RESULT_ROBOTS } };
}

export default async function OmikujiResultPage({
  params,
}: {
  params: Promise<{ locale: string; day: string; n: string }>;
}): Promise<JSX.Element> {
  const { locale, day, n } = await params;
  if (locale !== "ko") notFound();
  const out = await resolveOmikujiResultPage({ day, n });
  if (out.kind === "not_found") notFound();
  return out.element;
}

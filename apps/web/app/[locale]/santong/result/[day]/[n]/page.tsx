/**
 * 뽑기 결과 화면 라우트다 (ADR-0042 2.3·2.4·6절). 한국어와 영어에 있고 다른 언어는 404 다.
 * 기록에는 언어가 없어 같은 날짜·회차를 두 언어 주소에서 모두 열 수 있다.
 *
 * 요청 쿠키의 뽑기 토큰으로 그 날짜·회차 기록을 읽어 결과 화면을 그린다. 날짜·회차 꼴이 틀리거나 토큰이 없거나
 * 이 토큰의 기록이 없으면 `notFound()` 로 이 구역의 404 화면(`not-found.tsx`)을 보인다. 리디렉트하지 않는다.
 * 쪽지 문구를 찾지 못하거나 저장소가 오류를 내면 404 화면과 같은 오류 상태를 그린다.
 * `resolveOmikujiResultPage` 는 판정과 요소를 값으로 돌려주는 진입점이고 시험이 deps 를 넣어 부른다.
 * 메타데이터는 쿠키와 저장소를 읽지 않고 색인을 막는다.
 */

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiResult } from "@/components/omikuji/OmikujiResult";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { OmikujiSlipResult } from "@/components/omikuji/OmikujiSlipResult";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { birthInputPath } from "@/server/guides/guide-routing";
import {
  OMIKUJI_RESULT_ROBOTS,
  isOmikujiLocale,
  omikujiPath,
  omikujiShareUrl,
  parseResultParams,
  type OmikujiLocale,
} from "@/server/omikuji/paths";
import { loadResultView, loadSlipResultView, type OmikujiPageDeps } from "@/server/omikuji/result-view";
import { DRAW_TOKEN_COOKIE, readDrawToken } from "@/server/omikuji/token";
import { getSiteOrigin } from "@/server/seo/site-origin";

export const dynamic = "force-dynamic";

export type OmikujiResultPageOutcome =
  | { kind: "found"; element: JSX.Element }
  | { kind: "not_found"; element: JSX.Element }
  | { kind: "error"; element: JSX.Element };

/** `deps.cookieHeader` 가 없으면(undefined) 요청 쿠키에서 읽고 null 이면 쿠키 없음으로 본다. */
async function cookieHeaderOf(deps?: Partial<OmikujiPageDeps>): Promise<string | null> {
  if (deps?.cookieHeader !== undefined) return deps.cookieHeader;
  const value = (await cookies()).get(DRAW_TOKEN_COOKIE)?.value;
  return value === undefined ? null : `${DRAW_TOKEN_COOKIE}=${value}`;
}

/** 판정과 함께 공통 틀을 두른 요소를 준다. 언어를 주지 않으면 한국어다. 어느 판정이든 `main` 은 틀이 하나만 그린다. */
export async function resolveOmikujiResultPage(
  params: { day: string; n: string; locale?: OmikujiLocale },
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  const locale = params.locale ?? "ko";
  const { head } = omikujiCopy(locale);
  const out = await resolveBody(params, locale, { ...deps, locale });
  return {
    kind: out.kind,
    element: (
      <ScreenFrame
        locale={locale}
        pathname={`${omikujiPath(locale)}/result/${params.day}/${params.n}`}
        open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
        title={<OmikujiFrameTitle title={head.resultTitle} backHref={omikujiPath(locale)} backLabel={head.resultBack} />}
      >
        {out.element}
      </ScreenFrame>
    ),
  };
}

async function resolveBody(
  params: { day: string; n: string },
  locale: OmikujiLocale,
  deps: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  const notFoundScreen = <OmikujiResultNotFound copy={omikujiCopy(locale).slipResult} drawHref={omikujiPath(locale)} />;
  const parsed = parseResultParams(params.day, params.n);
  if (parsed === null) return { kind: "not_found", element: notFoundScreen };
  // `cookies()` 는 Next 가 던지는 신호를 쓸 수 있으므로 오류를 잡는 자리 밖에서 읽는다.
  const token = readDrawToken(await cookieHeaderOf(deps));
  try {
    const element = await readResult(token, parsed, locale, deps);
    return element === null ? { kind: "not_found", element: notFoundScreen } : { kind: "found", element };
  } catch (error) {
    // 오류 글에는 저장소가 받은 토큰이 섞일 수 있어 토큰만 가리고 원인은 남긴다.
    const cause = error instanceof Error ? `${error.name}: ${error.message}` : typeof error;
    console.error("[omikuji] 결과를 열지 못했다", token === null ? cause : cause.replaceAll(token, "<토큰>"));
    return { kind: "error", element: notFoundScreen };
  }
}

/** 저장소에서 기록을 찾아 결과 화면을 만든다. 없으면 null 이다. 저장소 오류와 `SlipContentError` 는 그대로 던진다. */
async function readResult(
  token: string | null,
  parsed: NonNullable<ReturnType<typeof parseResultParams>>,
  locale: OmikujiLocale,
  deps: Partial<OmikujiPageDeps>,
): Promise<JSX.Element | null> {
  // 사이트 주소는 기록을 찾은 뒤에만 읽는다. 찾을 수 없음 길은 주소 설정 없이도 404 로 끝나야 한다.
  const originOf = (): string => deps.siteOrigin ?? getSiteOrigin();
  // 쪽지 판(새 표) 기록을 먼저 본다. 없으면 옛 판 길을 그대로 탄다(ADR-0069 2.6).
  const slip = await loadSlipResultView(token, parsed.kstDay, parsed.drawIndex, deps);
  const links = { sajuHref: birthInputPath(locale), redrawHref: omikujiPath(locale), locale };
  if (slip !== null) return <OmikujiSlipResult view={slip} shareUrl={omikujiShareUrl(originOf(), slip.shareId, locale)} {...links} />;
  const view = await loadResultView(token, parsed.kstDay, parsed.drawIndex, deps);
  return view === null ? null : <OmikujiResult view={view} shareUrl={omikujiShareUrl(originOf(), view.shareId, locale)} {...links} />;
}

type Params = { params: Promise<{ locale: string; day: string; n: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return { title: omikujiCopy(isOmikujiLocale(locale) ? locale : "ko").slipResult.documentTitle, robots: { ...OMIKUJI_RESULT_ROBOTS } };
}

export default async function OmikujiResultPage({ params }: Params): Promise<JSX.Element> {
  const { locale, day, n } = await params;
  if (!isOmikujiLocale(locale)) notFound();
  const out = await resolveOmikujiResultPage({ day, n, locale });
  if (out.kind === "not_found") notFound();
  return out.element;
}

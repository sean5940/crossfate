/**
 * 뽑기 결과 화면 라우트다 (ADR-0042 2.3·2.4·6절). 한국어에만 있고 다른 언어는 404 다.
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

import { OMIKUJI_HEAD_COPY_KO, OMIKUJI_SLIP_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiResult } from "@/components/omikuji/OmikujiResult";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { OmikujiSlipResult } from "@/components/omikuji/OmikujiSlipResult";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { birthInputPath } from "@/server/guides/guide-routing";
import { OMIKUJI_RESULT_ROBOTS, omikujiPath, omikujiShareUrl, parseResultParams } from "@/server/omikuji/paths";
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

/** 판정과 함께 공통 틀을 두른 요소를 준다. 어느 판정이든 `main` 은 틀이 하나만 그린다. */
export async function resolveOmikujiResultPage(
  params: { day: string; n: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  const out = await resolveBody(params, deps);
  return {
    kind: out.kind,
    element: (
      <ScreenFrame
        locale="ko"
        pathname={`/omikuji/result/${params.day}/${params.n}`}
        open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
        title={
          <OmikujiFrameTitle
            title={OMIKUJI_HEAD_COPY_KO.resultTitle}
            backHref={omikujiPath()}
            backLabel={OMIKUJI_HEAD_COPY_KO.resultBack}
          />
        }
      >
        {out.element}
      </ScreenFrame>
    ),
  };
}

async function resolveBody(params: { day: string; n: string }, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiResultPageOutcome> {
  const parsed = parseResultParams(params.day, params.n);
  if (parsed === null) return { kind: "not_found", element: <OmikujiResultNotFound /> };
  // `cookies()` 는 Next 가 던지는 신호를 쓸 수 있으므로 오류를 잡는 자리 밖에서 읽는다.
  const token = readDrawToken(await cookieHeaderOf(deps));
  try {
    return await readResult(token, parsed, deps);
  } catch (error) {
    // 오류 글에는 저장소가 받은 토큰이 섞일 수 있어 토큰만 가리고 원인은 남긴다.
    const cause = error instanceof Error ? `${error.name}: ${error.message}` : typeof error;
    console.error("[omikuji] 결과를 열지 못했다", token === null ? cause : cause.replaceAll(token, "<토큰>"));
    return { kind: "error", element: <OmikujiResultNotFound /> };
  }
}

/** 저장소에서 기록을 찾아 결과 화면을 만든다. 저장소 오류와 `SlipContentError` 는 그대로 던진다. */
async function readResult(
  token: string | null,
  parsed: NonNullable<ReturnType<typeof parseResultParams>>,
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  // 사이트 주소는 기록을 찾은 뒤에만 읽는다. 찾을 수 없음 길은 주소 설정 없이도 404 로 끝나야 한다.
  const originOf = (): string => deps?.siteOrigin ?? getSiteOrigin();
  // 쪽지 판(새 표) 기록을 먼저 본다. 없으면 옛 판 길을 그대로 탄다(ADR-0069 2.6).
  const slip = await loadSlipResultView(token, parsed.kstDay, parsed.drawIndex, deps);
  if (slip !== null) {
    return {
      kind: "found",
      element: (
        <OmikujiSlipResult
          view={slip}
          shareUrl={omikujiShareUrl(originOf(), slip.shareId)}
          sajuHref={birthInputPath("ko")}
          redrawHref={omikujiPath()}
        />
      ),
    };
  }
  const view = await loadResultView(token, parsed.kstDay, parsed.drawIndex, deps);
  if (view === null) return { kind: "not_found", element: <OmikujiResultNotFound /> };
  const shareUrl = omikujiShareUrl(originOf(), view.shareId);
  return {
    kind: "found",
    element: <OmikujiResult view={view} shareUrl={shareUrl} sajuHref={birthInputPath("ko")} redrawHref={omikujiPath()} />,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: OMIKUJI_SLIP_RESULT_COPY_KO.documentTitle, robots: { ...OMIKUJI_RESULT_ROBOTS } };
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

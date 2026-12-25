/**
 * 결과별 공유 페이지 라우트다 (ADR-0041 2.3·6절). 산통 글을 쓴 언어(`SANTONG_LOCALES`)에 있고 다른 언어는 404 다.
 * 기록에는 언어가 없어 한국어로 뽑은 결과를 다른 언어 주소로 열면 같은 등급의 그 언어 글이 나온다. 그 반대도 같다.
 *
 * 쿠키를 읽지도 쓰지도 않고 공유 ID 의 기록만 읽어 그린다. 그래서 연 사람과 상관없이 같은 화면이고
 * 열어도 뽑기 기록과 남은 횟수가 바뀌지 않는다. `renderOmikujiSharedPage` 는 시험이 deps 를 넘겨 부르는 진입점이다.
 * 사이트맵·llms.txt·공개 페이지 등록표에는 넣지 않고 JSON-LD 도 두지 않는다.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiShared } from "@/components/omikuji/OmikujiShared";
import { OmikujiSlipShared } from "@/components/omikuji/OmikujiSlipShared";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import {
  OMIKUJI_GRADE_PREVIEW_SIZE,
  OMIKUJI_PREVIEW_SIZE,
  isOmikujiLocale,
  omikujiPath,
  omikujiSharePath,
} from "@/server/omikuji/paths";
import {
  loadSharedView,
  loadSlipSharedView,
  type OmikujiPageDeps,
  type OmikujiSharedView,
  type OmikujiSlipSharedView,
} from "@/server/omikuji/result-view";
import { SlipContentError } from "@/server/omikuji/slip-content";
import { absoluteUrl } from "@/server/seo/site-origin";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; shareId: string }> };

/**
 * 쪽지 판(새 표) 공유 기록을 먼저 보고 없으면 옛 판 기록을 본다(ADR-0069 2.6).
 * 쪽지의 문구를 찾지 못하면(`SlipContentError`) 기록이 없는 것과 같이 null 이다. 저장소 오류는 그대로 던진다.
 */
async function loadAnySharedView(
  shareId: string,
  deps?: Partial<OmikujiPageDeps>,
): Promise<{ kind: "slip"; view: OmikujiSlipSharedView } | { kind: "legacy"; view: OmikujiSharedView } | null> {
  try {
    const slip = await loadSlipSharedView(shareId, deps);
    if (slip !== null) return { kind: "slip", view: slip };
  } catch (error) {
    if (!(error instanceof SlipContentError)) throw error;
    console.error("[omikuji] 공유 쪽지의 문구를 찾지 못했다", error.name, error.message);
    return null;
  }
  const legacy = await loadSharedView(shareId, deps);
  return legacy === null ? null : { kind: "legacy", view: legacy };
}

/** 없는 공유 ID 와 산통 화면이 없는 언어의 요청은 던지지 않고 색인만 막는다. 화면 쪽이 404 로 응답한다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, shareId } = await params;
  if (!isOmikujiLocale(locale)) return { title: omikujiCopy("ko").shared.notFoundTitle, robots: { index: false } };
  const copy = omikujiCopy(locale).shared;
  const found = await loadAnySharedView(shareId, { locale });
  if (found === null) return { title: copy.notFoundTitle, robots: { index: false } };
  const { gradeName, previewPath } = found.view;
  const isSlip = found.kind === "slip";
  const title = copy.pageTitle(gradeName);
  const description = isSlip ? copy.slipDescription(gradeName) : copy.description(gradeName);
  const url = absoluteUrl(omikujiSharePath(shareId, locale));
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      url,
      title,
      description,
      images: [{ url: absoluteUrl(previewPath), ...(isSlip || locale !== "ko" ? OMIKUJI_GRADE_PREVIEW_SIZE : OMIKUJI_PREVIEW_SIZE) }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export async function renderOmikujiSharedPage(
  params: { locale: string; shareId: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<JSX.Element> {
  const { locale, shareId } = params;
  if (!isOmikujiLocale(locale)) notFound();
  const found = await loadAnySharedView(shareId, { ...deps, locale });
  if (found === null) notFound();
  const links = { copy: omikujiCopy(locale).shared, drawHref: omikujiPath(locale), locale };
  return (
    <ScreenFrame
      locale={locale}
      pathname={omikujiSharePath(shareId, locale)}
      open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
    >
      {found.kind === "slip" ? <OmikujiSlipShared view={found.view} {...links} /> : <OmikujiShared view={found.view} {...links} />}
    </ScreenFrame>
  );
}

export default async function OmikujiSharedPage({ params }: Params): Promise<JSX.Element> {
  return renderOmikujiSharedPage(await params);
}

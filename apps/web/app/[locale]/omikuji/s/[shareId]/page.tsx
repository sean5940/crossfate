/**
 * 결과별 공유 페이지 라우트다 (ADR-0041 2.3·6절). 한국어에만 있고 다른 언어는 404 다.
 *
 * 쿠키를 읽지도 쓰지도 않고 공유 ID 의 기록만 읽어 그린다. 그래서 연 사람과 상관없이 같은 화면이고
 * 열어도 뽑기 기록과 남은 횟수가 바뀌지 않는다. `renderOmikujiSharedPage` 는 시험이 deps 를 넘겨 부르는 진입점이다.
 * 사이트맵·llms.txt·공개 페이지 등록표에는 넣지 않고 JSON-LD 도 두지 않는다.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { OMIKUJI_SHARED_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiShared } from "@/components/omikuji/OmikujiShared";
import { localePath } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { omikujiPath, omikujiSharePath } from "@/server/omikuji/paths";
import { loadSharedView, type OmikujiPageDeps } from "@/server/omikuji/result-view";
import { absoluteUrl } from "@/server/seo/site-origin";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; shareId: string }> };

const COPY = OMIKUJI_SHARED_COPY_KO;

/** 없는 공유 ID 와 한국어가 아닌 요청은 던지지 않고 색인만 막는다. 화면 쪽이 404 로 응답한다. */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, shareId } = await params;
  const view = locale === "ko" ? await loadSharedView(shareId) : null;
  if (view === null) return { title: COPY.notFoundTitle, robots: { index: false } };
  const title = view.burned ? COPY.burnedPageTitle : COPY.pageTitle(view.gradeName);
  const description = view.burned ? COPY.burnedDescription : COPY.description(view.gradeName);
  const url = absoluteUrl(omikujiSharePath(shareId));
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      url,
      title,
      description,
      images: [{ url: absoluteUrl(view.previewPath), width: 800, height: 400 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export async function renderOmikujiSharedPage(
  params: { locale: string; shareId: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<JSX.Element> {
  if (params.locale !== "ko") notFound();
  const view = await loadSharedView(params.shareId, deps);
  if (view === null) notFound();
  return (
    <main className="mx-auto w-full max-w-md px-6 pt-8 sm:px-8 sm:pt-20">
      <Link href={localePath("ko", "/")} className="font-display text-xs text-[var(--color-gold-soft)]">
        {getMessages("ko").ui.meta.brand}
      </Link>
      <OmikujiShared view={view} copy={COPY} drawHref={omikujiPath()} />
    </main>
  );
}

export default async function OmikujiSharedPage({ params }: Params): Promise<JSX.Element> {
  return renderOmikujiSharedPage(await params);
}

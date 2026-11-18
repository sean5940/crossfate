/**
 * 결과별 공유 페이지 라우트다 (ADR-0041 2.3·6절). TASK-1 이 채운다.
 *
 * 쿠키를 읽지도 쓰지도 않고 공유 ID 의 기록만 읽어 그린다. 지금은 빈 요소를 돌려주고 메타는 `{}` 다.
 * `renderOmikujiSharedPage` 는 시험이 deps 를 넘겨 부르는 진입점이다.
 */

import type { Metadata } from "next";
import type { JSX } from "react";

import type { OmikujiPageDeps } from "@/server/omikuji/result-view";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; shareId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  void params;
  return {};
}

export async function renderOmikujiSharedPage(
  params: { locale: string; shareId: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<JSX.Element> {
  void params;
  void deps;
  return <></>;
}

export default async function OmikujiSharedPage({ params }: Params): Promise<JSX.Element> {
  return renderOmikujiSharedPage(await params);
}

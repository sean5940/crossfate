/**
 * 뽑기 결과 화면 라우트다 (ADR-0035 6절, ADR-0041 6절). TASK-2 가 화면을 채울 때까지 404 다.
 *
 * `renderOmikujiResultPage` 는 시험이 부르는 진입점이다. TASK-2 가 채울 때까지 빈 요소를 돌려주고 기본 export 는 그대로 404 다.
 */

import { notFound } from "next/navigation";
import type { JSX } from "react";

import type { OmikujiPageDeps } from "@/server/omikuji/result-view";

export async function renderOmikujiResultPage(
  params: { locale: string; day: string; n: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<JSX.Element> {
  void params;
  void deps;
  return <></>;
}

export default async function OmikujiResultPage({
  params,
}: {
  params: Promise<{ locale: string; day: string; n: string }>;
}): Promise<JSX.Element> {
  void params;
  notFound();
}

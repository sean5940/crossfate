/**
 * 뽑기 결과 화면 라우트다 (ADR-0035 6절, ADR-0041 6절). TASK-2 가 화면을 채울 때까지 404 다.
 *
 * `renderOmikujiResultPage` 는 시험이 부르는 진입점이다. TASK-2 가 채울 때까지 빈 요소를 돌려주고 기본 export 는 그대로 404 다.
 * ADR-0042 6절의 새 진입점 `resolveOmikujiResultPage` 는 TASK-2 가 판정을 채울 때까지 늘 `not_found` 와 빈 요소를 돌려준다.
 * 메타데이터는 지금부터 색인을 막는다.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import type { OmikujiPageDeps } from "@/server/omikuji/result-view";

export const dynamic = "force-dynamic";

export type OmikujiResultPageOutcome =
  | { kind: "found"; element: JSX.Element }
  | { kind: "not_found"; element: JSX.Element };

export async function resolveOmikujiResultPage(
  params: { day: string; n: string },
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultPageOutcome> {
  void params;
  void deps;
  return { kind: "not_found", element: <></> };
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false } };
}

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

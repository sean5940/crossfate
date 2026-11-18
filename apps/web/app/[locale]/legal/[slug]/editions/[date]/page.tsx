/**
 * 약관·처리방침의 지난 판 라우트다 (ADR-0041 2.8·6절). TASK-1 이 채운다.
 * 지금은 빈 요소를 돌려주고 메타는 `{}` 다.
 */

import type { Metadata } from "next";
import type { JSX } from "react";

type Params = { params: Promise<{ locale: string; slug: string; date: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return {};
}

export default async function LegalEditionPage({ params }: Params): Promise<JSX.Element> {
  void params;
  return <></>;
}

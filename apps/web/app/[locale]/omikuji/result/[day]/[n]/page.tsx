/**
 * 뽑기 결과 화면 라우트다 (ADR-0035 6절). TASK-3 이 화면을 채울 때까지 404 다.
 */

import { notFound } from "next/navigation";
import type { JSX } from "react";

export default async function OmikujiResultPage({
  params,
}: {
  params: Promise<{ locale: string; day: string; n: string }>;
}): Promise<JSX.Element> {
  void params;
  notFound();
}

/**
 * 뽑기 화면 라우트다 (ADR-0035 6절). TASK-1·2 가 화면을 채울 때까지 404 다.
 */

import { notFound } from "next/navigation";
import type { JSX } from "react";

export default async function OmikujiPage({ params }: { params: Promise<{ locale: string }> }): Promise<JSX.Element> {
  void params;
  notFound();
}

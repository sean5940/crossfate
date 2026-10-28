/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-4 가 채운다. 지금은 모든 요청이 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams(): { locale: string; slug: string }[] {
  return [];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return {};
}

export default async function GuideArticlePage({ params }: Params) {
  notFound();
}

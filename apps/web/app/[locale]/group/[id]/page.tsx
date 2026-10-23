/**
 * 그룹 페이지의 스텁이다 (ADR-0007 6절 `/[locale]/group/[id]`). TASK-11 이후 채운다.
 * 스텁은 항상 404 를 낸다. 채울 때 한국어가 아니면 `/ko/group/<id>` 로 보내고 `getGroupView` 결과로 화면을 조립한다.
 * 남의 그룹이 검색에 잡히면 사고라 `robots` 는 스텁 단계부터 막아 둔다.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}

export default async function Page(_props: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ year?: string; paid?: string }>;
}) {
  notFound();
}

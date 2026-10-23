/**
 * 그룹 들어오기 페이지의 스텁이다 (ADR-0007 6절 `/[locale]/group/[id]/join`). TASK-11 이후 채운다.
 * 스텁은 항상 404 를 낸다. 채울 때 그룹이 없으면 `NoGroupNotice` 를 그리고 이미 멤버인 브라우저는 그룹 주소로 307 로 보낸다.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}

export default async function Page(_props: { params: Promise<{ locale: string; id: string }> }) {
  notFound();
}

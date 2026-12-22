import type { Metadata } from "next";

import { pageContext } from "@/i18n/server";

type Params = Promise<{ locale: string; token: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  await pageContext(params);
  return { robots: { index: false, follow: false } };
}

/** 공유로 연 신년 결과 화면 자리다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearSharedPage({ params }: { params: Params }) {
  await pageContext(params);
  return <main />;
}

import type { Metadata } from "next";

import { pageContext } from "@/i18n/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** 내 신년 결과 화면 자리다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearMyResultPage({ params }: { params: Promise<{ locale: string }> }) {
  await pageContext(params);
  return <main />;
}

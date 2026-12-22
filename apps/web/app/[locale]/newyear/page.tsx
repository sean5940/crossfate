import type { Metadata } from "next";

import { pageContext } from "@/i18n/server";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** 신년 입력 화면 자리다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearInputPage({ params }: { params: Promise<{ locale: string }> }) {
  await pageContext(params);
  return <main />;
}

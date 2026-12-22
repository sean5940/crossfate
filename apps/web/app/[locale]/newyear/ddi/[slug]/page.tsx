import type { Metadata } from "next";

import { pageContext } from "@/i18n/server";
import type { DdiSlug } from "@/server/newyear/constants";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams(): { slug: DdiSlug }[] {
  return [];
}

/** 아직 내용이 없어 검색에 잡히지 않게 둔다. 내용이 들어오면 이 막음을 푼다. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  await pageContext(params);
  return { robots: { index: false, follow: false } };
}

/** 띠 공개 쪽 자리다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearDdiPage({ params }: { params: Params }) {
  await pageContext(params);
  return <main />;
}

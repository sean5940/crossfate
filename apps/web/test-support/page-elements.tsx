// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0076 6절).
// 라우트의 page.tsx 기본 함수를 그대로 불러 화면 요소를 낸다. 없는 slug 는 라우트의 notFound() 가 던진다.
// 부르는 시험이 next/navigation 의 notFound 를 바꿨다면 그것도 던져야 한다.
// 해설 글은 SEO_GEO_AEO_INDEXING 이, 영어 화면은 GLOBAL_LAUNCH 와 ENABLED_LOCALES 가 켜져 있어야 그려진다.
import type { JSX } from "react";

type PageLocale = "ko" | "en";

export async function guidePageElement(slug: string, locale: PageLocale): Promise<JSX.Element> {
  const { default: GuidePage } = await import("@/app/[locale]/guides/[slug]/page");
  return GuidePage({ params: Promise.resolve({ locale, slug }) });
}

export async function systemGuidePageElement(slug: string, locale: PageLocale): Promise<JSX.Element> {
  const { default: SystemPage } = await import("@/app/[locale]/system/[slug]/page");
  return SystemPage({ params: Promise.resolve({ locale, slug }) });
}

export async function comparePageElement(slug: string, locale: PageLocale): Promise<JSX.Element> {
  const { default: ComparePage } = await import("@/app/[locale]/compare/[slug]/page");
  return ComparePage({ params: Promise.resolve({ locale, slug }) });
}

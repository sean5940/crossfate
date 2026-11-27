/**
 * 유형 페이지 메타(`title`·`description`)를 평 node 에서 뽑는다(`dump-subtype-regression.ts` 만 쓴다).
 * 기존 `subtype-plain-renderer.ts` 는 기준 가드 허용 경로 밖이라 고치지 않고 이 파일이 그 렌더러를 감싼다.
 * 페이지 모듈은 hook 이 걸린 뒤에 읽혀야 해서 함수 안에서 동적으로 가져온다.
 */

import type { RegressionRenderer, TypePageMetaEntry } from "../../test-support/subtype-regression.ts";

/** 라우트 메타 함수가 돌려준 값에서 비교할 칸만 꺼낸다. 제목이나 설명이 비어 있거나 문자열이 아니면 던진다. */
export function typePageMetaEntry(metadata: { title?: unknown; description?: unknown }, path: string): TypePageMetaEntry {
  const { title, description } = metadata;
  if (typeof title !== "string" || title === "") throw new Error(`${path} 의 제목이 비어 있거나 문자열이 아니다`);
  if (typeof description !== "string" || description === "") throw new Error(`${path} 의 설명이 비어 있거나 문자열이 아니다`);
  return { path, title, description };
}

/** `renderer` 에 `typePageMeta` 메서드를 얹은 새 렌더러를 낸다. 반드시 hook 이 걸리고 `plainNodeRenderer` 가 끝난 뒤에 부른다. */
export async function withTypePageMeta(renderer: RegressionRenderer): Promise<RegressionRenderer> {
  const { generateMetadata } = await import("../../app/[locale]/type/[slug]/page.tsx");
  const { typeNames } = await import("@crossfate/narrate");
  const { toSlug } = await import("../../lib/typeSlug.ts");
  const { localePath } = await import("../../i18n/config.ts");

  return {
    ...renderer,
    typePageMeta: async (typeKey, locale) => {
      const name = typeNames(locale)[typeKey]?.name;
      if (name === undefined) throw new Error(`유형 ${typeKey} 의 ${locale} 이름이 없다`);
      const slug = toSlug(name);
      const metadata = await generateMetadata({ params: Promise.resolve({ locale, slug }) });
      return typePageMetaEntry(metadata, localePath(locale, `/type/${slug}`));
    },
  };
}

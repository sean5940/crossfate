/**
 * 문구 시험(guide-copy.test.ts)이 실제 글 뒤에 더해 보는 시험 글 둘과 그것을 붙이는 함수다.
 *
 * setupFiles 의 vi.mock 이 이 모듈을 불러 쓴다. vi.mock 이 걸린 setup 파일을 환경 확인이 직접 import 하면
 * 그 시험 파일의 모킹을 건드리므로 순수한 값과 함수는 이 파일에 따로 둔다.
 * - copy-fixture-clean: 금지어가 없는 글이다. 문구 시험이 통과해야 한다.
 * - copy-fixture-violation: 본문에 금지어 `체계` 를 담은 글이다. 문구 시험이 이 글을 잡아야 한다.
 */

import type { GuideArticle } from "@/server/guides/guide-types";

export const COPY_FIXTURE_ARTICLES: readonly GuideArticle[] = [
  {
    slug: "copy-fixture-clean",
    lang: "ko",
    title: "태어난 시각을 모르면 무엇을 읽을 수 있나요?",
    summary: "시각을 모를 때 읽을 수 있는 것과 없는 것을 짧게 적었다.",
    shortAnswer: "시각을 몰라도 태어난 해와 달과 날은 읽을 수 있다.",
    targetQuery: "태어난 시각을 모르면 무엇을 읽을 수 있나요",
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [
      { kind: "heading", text: "시각을 모를 때" },
      { kind: "paragraph", text: "해와 달과 날은 그대로 읽고 시각에서 나오는 부분은 비워 둔다." },
    ],
  },
  {
    slug: "copy-fixture-violation",
    lang: "ko",
    title: "여러 체계는 서로 무엇이 다른가요?",
    summary: "금지어를 일부러 담은 시험 글이다.",
    shortAnswer: "체계마다 쓰는 재료가 다르다.",
    targetQuery: "여러 체계는 서로 무엇이 다른가요",
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [
      { kind: "heading", text: "쓰는 재료" },
      { kind: "paragraph", text: "체계마다 태어난 날을 읽는 방법이 다르다." },
    ],
  },
];

/** 실제 글 목록 뒤에 시험 글 둘을 이어 붙인 `guide-source` 모듈 값이다. */
export function withCopyFixtures<T extends { getGuideArticles: () => readonly GuideArticle[] }>(original: T): T {
  return {
    ...original,
    getGuideArticles: (): readonly GuideArticle[] => [...original.getGuideArticles(), ...COPY_FIXTURE_ARTICLES],
  };
}

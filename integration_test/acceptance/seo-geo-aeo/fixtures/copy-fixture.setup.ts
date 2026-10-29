/**
 * 문구 픽스처 실행 설정(copy-fixture.config.ts)의 setupFiles 다.
 * 실제 해설 글 뒤에 시험 글 둘(COPY_FIXTURE_ARTICLES)을 더하는 vi.mock 을 모든 시험 파일에 건다.
 * 시험 글의 정의와 붙이는 함수는 copy-fixture.articles.ts 에 있다.
 */

import { vi } from "vitest";

vi.mock("@/server/guides/guide-source", async (importOriginal) => {
  const { withCopyFixtures } = await import("./copy-fixture.articles");
  return withCopyFixtures(await importOriginal<typeof import("@/server/guides/guide-source")>());
});

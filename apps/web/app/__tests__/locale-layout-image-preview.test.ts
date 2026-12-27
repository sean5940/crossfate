// @vitest-environment node
/** 공유 그림을 검색 결과와 구글 디스커버에 크게 보여도 된다는 표지다. 화면이 따로 정하지 않으면 레이아웃의 값이 나온다. */
import { afterEach, expect, it, vi } from "vitest";

import { generateMetadata } from "../[locale]/layout";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));

afterEach(() => vi.unstubAllEnvs());

it.each(["ko", "en", "ja"])("%s 화면은 큰 그림을 허락하고 색인 여부는 말하지 않는다", async (locale) => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");

  const { robots } = await generateMetadata({ params: Promise.resolve({ locale }) });

  // `index` 를 적으면 없는 주소의 화면에서 Next 가 스스로 다는 noindex 와 나란히 나온다.
  expect(robots).toEqual({ "max-image-preview": "large" });
});

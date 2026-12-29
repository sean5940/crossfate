// @vitest-environment node
/** 생년월일 입력 화면은 어떤 시작 표시로 열어도 검색에 주소 하나만 남긴다. 언어 대응은 등록표에 든 쪽에만 단다. */
import { afterEach, expect, it, vi } from "vitest";

import { generateMetadata } from "../[locale]/birth/page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));

afterEach(() => vi.unstubAllEnvs());

it.each([
  ["ko", "/birth"],
  ["en", "/en/birth"],
  ["zh-hant", "/zh-hant/birth"],
])("%s 화면의 대표 주소는 시작 표시가 없는 주소다", async (locale, path) => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,zh-hant");
  vi.stubEnv("GLOBAL_LAUNCH", "on");

  const { alternates, openGraph } = await generateMetadata({ params: Promise.resolve({ locale }) });

  expect(alternates).toEqual({ canonical: path });
  expect(openGraph?.url).toBe(path);
});

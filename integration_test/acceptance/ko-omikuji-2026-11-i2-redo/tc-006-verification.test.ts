// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-006: 소유 확인 값이 있으면 한국어 첫 화면 머리에 두 검색 도구의 확인 표시가 하나씩 비지 않은 값으로 있다.
 *
 * 소유 확인 값은 시험 안 고정 값(`test-google-token`·`test-naver-token`)만 환경에 넣는다(ADR-0064 7절).
 * 확인 `<meta>` 는 Key 없이 이름 속성으로 찾는다(keys.md N절).
 * 값이 없을 때 두 `<meta>` 가 없다는 단언은 지금 동작이다. 그래서 판정 함수 단언 뒤 같은 시험 안에 둔다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkHomeVerification } from "@/server/seo/indexability";

import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";

import { GOOGLE_TOKEN, NAVER_TOKEN, ORIGIN, VERIFICATION_ENV, stubOpsEnv } from "./support/constants";
import { renderHomeDocument } from "./support/home";
import { headMetaContents } from "./support/response-view";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

beforeEach(() => {
  setRequestHost(ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("첫 화면 소유 확인 표시", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-006 소유 확인 값이 있으면 한국어 첫 화면 머리에 두 검색 도구의 확인 표시가 하나씩 비지 않은 값으로 있다", async () => {
    stubOpsEnv(VERIFICATION_ENV);
    const withValues = await renderHomeDocument();

    expect(checkHomeVerification(withValues).map((p) => `${p.url} ${p.reason}`), "값이 있을 때 checkHomeVerification 문제").toEqual([]);
    expect(headMetaContents(withValues, "google-site-verification"), "google-site-verification content").toEqual([GOOGLE_TOKEN]);
    expect(headMetaContents(withValues, "naver-site-verification"), "naver-site-verification content").toEqual([NAVER_TOKEN]);

    vi.unstubAllEnvs();
    stubOpsEnv();
    const withoutValues = await renderHomeDocument();

    expect(headMetaContents(withoutValues, "google-site-verification"), "값이 없을 때 google <meta>").toEqual([]);
    expect(headMetaContents(withoutValues, "naver-site-verification"), "값이 없을 때 naver <meta>").toEqual([]);
  });
});

// @vitest-environment node
/**
 * 비공개 페이지(결과·궁합·초대) 골든 인수 테스트.
 * 골든은 이 에픽 전 코드로 `ko` 렌더한 HTML 이다. 만들 때는 명령에 `-u` 를 붙인다.
 * 견주기 전에 FAQ 표지 속성 넷을 지운다. 이 에픽이 새로 다는 속성이라 그 밖의 차이만 골든과 견준다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PROD_ORIGIN } from "../../../integration_test/acceptance/seo-geo-aeo/support/constants";
import { renderUrl } from "../../../integration_test/acceptance/seo-geo-aeo/support/page-call";
import { resetRequestHost, setRequestHost } from "../../../integration_test/acceptance/seo-geo-aeo/support/request-host";
import { attempt, errorText, stubEnvs } from "../../../integration_test/acceptance/seo-geo-aeo/support/tc-helpers";
import {
  SEED_INVITE_ID,
  SEED_MATCH_ID,
  SEED_RESULT_ID,
  resetSeoStore,
} from "../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages";
import { FIXED_NOW, goldenPath, stripFaqAttrs } from "./support/golden";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 전체 실행 부하에서 기본 5초를 넘긴다
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../../../integration_test/acceptance/seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule);

beforeEach(() => {
  resetSeoStore();
  stubEnvs({ SEO_GEO_AEO_INDEXING: "on", ENABLED_LOCALES: undefined, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(FIXED_NOW));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetRequestHost();
});

const KINDS = [
  { kind: "result", path: `/result/${SEED_RESULT_ID}` },
  { kind: "match", path: `/match/${SEED_MATCH_ID}` },
  { kind: "invite", path: `/invite/${SEED_INVITE_ID}` },
] as const;

/** 결과 페이지의 체계 비교 요소 선택자다. 체계별 근거를 늘어놓는 "N개 체계만 봐요" 안내 문장이 있는 요소다. */
const SYSTEM_COMPARE_MARKER = /개 체계만 봐요/;

describe("비공개 페이지 골든", () => {
  it("TC-seo-geo-aeo-010 한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고 체계 비교는 접힘 안에 있다", async () => {
    const htmls: Record<string, string> = {};
    for (const { kind, path } of KINDS) {
      const page = await attempt(() => renderUrl(PROD_ORIGIN + path));
      expect(page.ok, `${kind} 렌더 ${page.ok ? "" : errorText(page.error)}`).toBe(true);
      const html = page.ok ? page.value.html : null;
      expect(html, `${kind} 가 404 가 아니다`).not.toBeNull();
      htmls[kind] = html ?? "";
    }

    for (const { kind } of KINDS) {
      await expect(stripFaqAttrs(htmls[kind] ?? ""), `${kind} 골든`).toMatchFileSnapshot(goldenPath(`private-${kind}.ko.html`));
    }

    const dom = new JSDOM(htmls.result ?? "");
    const marked = [...dom.window.document.querySelectorAll("body *")].filter(
      (el) => el.children.length === 0 && SYSTEM_COMPARE_MARKER.test(el.textContent ?? ""),
    );
    expect(marked.length, "체계 비교 요소 수").toBeGreaterThanOrEqual(1);
    for (const el of marked) {
      expect(el.closest("details"), `체계 비교 요소 "${(el.textContent ?? "").trim().slice(0, 30)}" 의 조상 details`).not.toBeNull();
    }
    dom.window.close();
  });
});

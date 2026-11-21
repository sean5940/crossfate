// @vitest-environment node
/**
 * type-intro-pages-32 인수 테스트(node 환경)가 기대는 시험 환경이 이 저장소에서 서는지만 봐요.
 * TC 단언은 넣지 않아요. TC 단언은 task1-type-page·task2-hub 시험 파일에 있어요.
 * 보는 것: 모듈 대체가 서고 유형 페이지·홈·합성 렌더가 돌아요. 블롭 해시 계산이 git 과 같아요.
 * 자식 vitest 를 `process.execPath` 로 띄워 JSON 리포트를 받을 수 있어요(TC-006 이 같은 실행기를 써요).
 */

import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { runVitestFiles } from "../e2-e3-54-23/support/child-vitest";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import { stubEnvs } from "../seo-geo-aeo/support/tc-helpers";
import { FUN_NOTICE_KO, HOME_TEST_FILES, PROD_ORIGIN, TYPE_COUNT, TYPE_NAMES, TYPE_SLUGS } from "./support/constants";
import { bodyTextOf, byKey, closeDoc, docOf, gitBlobSha, koTypePages, norm, pathOf, renderHome, renderKoPageInLayout, renderKoType, resolvedTitle, typeKeys } from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
// 홈이 부르는 connection() 은 요청 범위 밖에서 던지므로 아무것도 하지 않는 함수로 바꾼다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubEnvs({ ENABLED_LOCALES: "ko,en", NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("env: 모듈 대체와 상수", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 공개 페이지 등록표를 불러오고 유형 slug 가 목록과 같은 개수로 나온다", async () => {
    const mod = await import("@/server/seo/public-pages");

    expect(mod.publicPageSlugs("type")).toHaveLength(TYPE_COUNT);
    expect(TYPE_SLUGS.ko).toHaveLength(TYPE_COUNT);
    expect(TYPE_NAMES.ko).toHaveLength(TYPE_COUNT);
  });

  it("env: 유형 키 목록은 워크스페이스 패키지에서 동적 import 로 읽고 개수가 유형 slug 와 같다", async () => {
    const keys = await typeKeys();

    expect(keys).toHaveLength(TYPE_COUNT);
    expect(new Set(keys).size).toBe(TYPE_COUNT);
  });

  it("env: 앞 에픽 홈 시험 여섯 파일이 모두 저장소에 있고 비어 있지 않다", () => {
    expect(HOME_TEST_FILES).toHaveLength(6);
    for (const file of HOME_TEST_FILES) {
      expect(readFileSync(file, "utf8").length, file).toBeGreaterThan(0);
    }
  });
});

describe("env: 글·경로·해시 도우미", () => {
  it("env: norm 은 공백 연속을 하나로 접고 앞뒤 공백을 뗀다", () => {
    expect(norm("  가 \n\t 나  ")).toBe("가 나");
  });

  it("env: pathOf 는 퍼센트 인코딩을 풀고 끝 슬래시 하나만 떼며 뿌리는 그대로 둔다", () => {
    expect(pathOf(`${PROD_ORIGIN}/type/${encodeURIComponent("가-나")}/`)).toBe("/type/가-나");
    expect(pathOf("/type")).toBe("/type");
    expect(pathOf(`${PROD_ORIGIN}/`)).toBe("/");
  });

  it("env: byKey 는 같은 Key 의 요소를 문서 순서대로 모두 낸다", () => {
    const doc = docOf('<main><a data-ux-key="k.a">1</a><p data-ux-key="k.b">x</p><a data-ux-key="k.a">2</a></main>');

    expect(byKey(doc, "k.a").map((node) => node.textContent)).toEqual(["1", "2"]);
    expect(byKey(doc, "k.none")).toEqual([]);
    closeDoc(doc);
  });

  it("env: bodyTextOf 는 script 와 style 을 뺀 body 글만 접어서 낸다", () => {
    const text = bodyTextOf("<html><head><title>제목</title></head><body><p>가  나</p><script>var x = 1;</script><style>p{}</style></body></html>");

    expect(text).toBe("가 나");
  });

  it("env: 빈 파일과 내용이 있는 파일의 블롭 해시가 git 이 내는 값과 같다", () => {
    expect(gitBlobSha("")).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
    expect(gitBlobSha("hello world\n")).toBe("3b18e512dba79e4c8300dd08aeb37f8e728b8dad");
  });
});

describe("env: 페이지 렌더", () => {
  it("env: 한국어 유형 페이지를 렌더하면 200 이고 h1 이 그 유형 이름이다", async () => {
    const slug = TYPE_SLUGS.ko[0] ?? "";

    const { status, html } = await renderKoType(slug);

    expect(status).toBe(200);
    const doc = docOf(html ?? "");
    expect(doc.querySelector("h1")?.textContent).toBe(TYPE_NAMES.ko[0]);
    closeDoc(doc);
  });

  it("env: 유형 페이지를 레이아웃 children 에 넣어 합성 렌더하면 본문에 재미용 고지가 있다", async () => {
    const slug = TYPE_SLUGS.ko[0] ?? "";

    const { status, html } = await renderKoPageInLayout(slug);

    expect(status).toBe(200);
    expect(bodyTextOf(html ?? "")).toContain(norm(FUN_NOTICE_KO));
  });

  it("env: 한국어 유형 페이지 32쪽을 합성 렌더하면 모두 200 이고 두 번째 호출은 같은 결과를 돌려준다", async () => {
    const pages = await koTypePages();

    expect(pages).toHaveLength(TYPE_COUNT);
    expect(pages.map((page) => page.slug)).toEqual([...TYPE_SLUGS.ko]);
    expect(pages.filter((page) => page.status !== 200).map((page) => page.slug)).toEqual([]);
    expect(await koTypePages()).toBe(pages);
  });

  it("env: 한국어 홈을 렌더하면 200 이고 main 이 있다", async () => {
    const { status, html } = await renderHome();

    expect(status).toBe(200);
    const doc = docOf(html ?? "");
    expect(doc.querySelector("main")).not.toBeNull();
    closeDoc(doc);
  });

  it("env: 한국어 레이아웃 제목 템플릿을 읽어 페이지 제목을 탭 글로 풀 수 있다", async () => {
    expect(await resolvedTitle("시험 제목")).toContain("시험 제목");
    expect(await resolvedTitle({ absolute: "절대 제목" })).toBe("절대 제목");
  });
});

describe("env: 자식 vitest 실행", () => {
  it("env: process.execPath 로 vitest 를 자식 프로세스로 띄우면 JSON 리포트를 받고 종료 코드가 0 이다", () => {
    const file = "test/acceptance/type-intro-pages-32/env.test.tsx";

    const run = runVitestFiles({ files: [file], timeoutMs: 240_000 });

    expect(run.report, run.outputTail).not.toBeNull();
    expect(run.status, run.outputTail).toBe(0);
    expect(run.report?.numTotalTests).toBeGreaterThanOrEqual(1);
    expect(run.report?.numFailedTests).toBe(0);
    expect(run.report?.testResults.some((result) => result.name.endsWith(file))).toBe(true);
  }, 300_000);
});

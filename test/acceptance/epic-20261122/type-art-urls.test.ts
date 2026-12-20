// @vitest-environment node
/**
 * TC-001: 유형 32개의 결과 화면·유형 해설 페이지·궁합 화면 그림 주소가 그 유형의 예전 일러스트 webp 인지 본다.
 *
 * 쓰는 시점에는 새 Key 가 없고 주소가 아직 평면 그림이라 관측 결과 단언에서 실패한다(red-first).
 * 렌더가 던지는 일은 유형 키를 `problems` 에 담고 계속 돈다. 전제(견본·404·기준표)는 먼저 따로 본다.
 */

import { createHash } from "node:crypto";

import { JSDOM } from "jsdom";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ART_VERSION } from "@/lib/artVersion";
import { LEGACY_TYPE_ART_REV, TYPE_ART_PUBLIC_DIR, typeArtFileName } from "@/lib/design/type-art";
import { fetchPublicAssetForTest, legacyTypeArtSha256, renderTypeArtScreensForTest } from "@/test-support/type-art";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";

import { ART_02, ART_03, IMG_01, SAMPLE_ART_HTML, SVG_EXT, typeArtUrls, type ArtUrl } from "./support/screen-reading";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
// 유형 32개를 하나씩 세 화면으로 그린다. 병렬 부하에서 기본 한도를 넘기지 않게 시험·훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

const LEGACY_REV = "e7968547^";
type Screen = "result" | "typePage" | "match";
const PROBLEM_LIMIT = 30;

/** `/types/` 뒤에 평면 그림 확장자가 오는 글을 찾는 정규식이다. 조각을 이어 만들어 이 파일이 스스로 걸리지 않는다. */
const FLAT_ART_TEXT = new RegExp("/types/" + "[^ \"'<>)]*" + SVG_EXT.replace(".", "\\."));

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function addressOf(url: ArtUrl): string {
  return url.v === null ? url.path : `${url.path}?v=${url.v}`;
}

function basenameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** 화면 HTML 에서 그 Key 요소가 기대한 개수인지, 그 안의 `img` 의 주소가 화면 그림 주소 집합 안에 있는지 본다. */
function checkKeyed(
  problems: string[],
  label: string,
  html: string,
  key: string,
  expectedCount: number,
  mustBeImg: boolean,
  screenAddresses: ReadonlySet<string>,
): void {
  const elements = [...new JSDOM(html).window.document.querySelectorAll(`[data-ux-key="${key}"]`)];
  if (elements.length !== expectedCount) {
    problems.push(`${label}: ${key} 요소가 ${elements.length}개다(기대 ${expectedCount}개)`);
    return;
  }
  for (const element of elements) {
    const isImg = element.tagName === "IMG";
    if (mustBeImg && !isImg) {
      problems.push(`${label}: ${key} 요소가 img 가 아니라 ${element.tagName.toLowerCase()} 이다`);
      continue;
    }
    const imgs = isImg ? [element] : [...element.querySelectorAll("img")];
    if (imgs.length !== 1) {
      problems.push(`${label}: ${key} 요소 안 img 가 ${imgs.length}개다(기대 1개)`);
      continue;
    }
    const addresses = typeArtUrls(imgs[0]?.outerHTML ?? "").map(addressOf);
    if (addresses.length === 0) problems.push(`${label}: ${key} 의 img 에서 그림 주소가 안 나온다`);
    for (const address of addresses) {
      if (!screenAddresses.has(address)) problems.push(`${label}: ${key} 의 img 주소 ${address} 가 화면 그림 주소 집합에 없다`);
    }
  }
}

describe("세 화면의 유형 그림 주소", () => {
  it("TC-epic-20261122-001 유형 32개의 결과 화면·유형 해설 페이지·궁합 화면 그림 주소가 그 유형의 예전 일러스트 webp 이고 v 가 그림 판 값이며 요청하면 그 바이트가 오고 SVG 주소가 없다", async () => {
    // 전제: 상수와 도우미 성질을 이 TC 안에서 먼저 본다.
    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS.length, "유형 키 수").toBe(32);
    expect(ART_VERSION, "그림 판 값").not.toBe("");
    expect(LEGACY_TYPE_ART_REV, "기준 커밋").toBe(LEGACY_REV);
    expect(TYPE_ART_PUBLIC_DIR, "그림 폴더").toBe("apps/web/public/types");

    const sample = typeArtUrls(SAMPLE_ART_HTML);
    expect(
      sample.map((url) => `${url.path}|${url.v}`),
      "견본 HTML 에서 나온 그림 주소(img src·link href·_next/image srcset 셋, 다른 경로 제외)",
    ).toEqual(["/types/sample-a.webp|aaa", "/types/sample-b.webp|bbb", "/types/sample-c.webp|ccc"]);
    expect(FLAT_ART_TEXT.test("/types/" + "x" + SVG_EXT + "?v=1"), "평면 그림 주소 정규식 견본(잡힘)").toBe(true);
    expect(FLAT_ART_TEXT.test("/types/x.webp?v=1"), "평면 그림 주소 정규식 견본(안 잡힘)").toBe(false);

    const missing = await fetchPublicAssetForTest("/types/" + "no-such-file.webp");
    expect(missing.status, "없는 자산 견본의 응답 상태").toBe(404);

    const legacyRun = await settle(() => legacyTypeArtSha256());
    expect(legacyRun.ok, legacyRun.ok ? "" : `예전 일러스트 기준표를 못 읽었다: ${describeError(legacyRun.error)}`).toBe(true);
    if (!legacyRun.ok) return;
    const legacy = legacyRun.value;
    const legacyArt = [...legacy.keys()].filter((name) => name.endsWith(".webp") || name.endsWith(".jpg"));
    expect(legacyArt.length, "기준표에서 webp·jpg 로 끝나는 이름 수").toBe(64);

    // 동작: 유형 키마다 세 화면을 그리고 관측 결과 (1)~(7) 을 problems 에 모은다.
    const problems: string[] = [];
    const fetched = new Map<string, { problem: string | null; sha: string }>();
    const resultPaths: string[] = [];
    const otherMatchPaths = new Set<string>();
    const allPaths = new Set(TYPE_KEYS.map((j) => "/types/" + typeArtFileName(j, "webp")));

    async function checkAddress(address: string): Promise<{ problem: string | null; sha: string }> {
      const cached = fetched.get(address);
      if (cached !== undefined) return cached;
      const asset = await fetchPublicAssetForTest(address);
      const sha = sha256Hex(asset.bytes);
      const head = Buffer.from(asset.bytes);
      const riff = head.subarray(0, 4).toString("latin1");
      const webp = head.subarray(8, 12).toString("latin1");
      const expected = legacy.get(basenameOf(address.split("?")[0] ?? ""));
      let problem: string | null = null;
      if (asset.status !== 200) problem = `${address}: 응답 상태 ${asset.status}`;
      else if (asset.contentType !== "image/webp") problem = `${address}: contentType ${asset.contentType}`;
      else if (riff !== "RIFF" || webp !== "WEBP") problem = `${address}: 바이트 머리가 RIFF·WEBP 가 아니다`;
      else if (expected === undefined || sha !== expected) problem = `${address}: sha256 이 기준표의 그 파일 값과 다르다`;
      const entry = { problem, sha };
      fetched.set(address, entry);
      return entry;
    }

    for (const k of TYPE_KEYS) {
      const rendered = await settle(() => renderTypeArtScreensForTest(k));
      if (!rendered.ok) {
        problems.push(`${k}: 세 화면 렌더가 던졌다 ${describeError(rendered.error)}`);
        continue;
      }
      const html: Record<Screen, string> = rendered.value;
      const urls: Record<Screen, ArtUrl[]> = { result: typeArtUrls(html.result), typePage: typeArtUrls(html.typePage), match: typeArtUrls(html.match) };
      const expectedFile = typeArtFileName(k, "webp");
      const expectedPath = "/types/" + expectedFile;
      if (!expectedFile.endsWith(".webp")) problems.push(`${k}: typeArtFileName(k, 'webp') 가 ${JSON.stringify(expectedFile)} 이라 .webp 로 안 끝난다`);

      // (1) 세 화면 모두 그림 주소가 있고 Key 요소의 img 주소가 그 안에 있다.
      for (const screen of ["result", "typePage", "match"] as const) {
        if (urls[screen].length < 1) problems.push(`${k} ${screen}: 그림 주소가 없다`);
      }
      const addressSet = (screen: Screen) => new Set(urls[screen].map(addressOf));
      checkKeyed(problems, `${k} result`, html.result, IMG_01, 1, false, addressSet("result"));
      checkKeyed(problems, `${k} typePage`, html.typePage, ART_02, 1, true, addressSet("typePage"));
      checkKeyed(problems, `${k} match`, html.match, ART_03, 2, true, addressSet("match"));

      // (2) result·typePage 의 주소 경로가 그 유형의 webp 이고 둘이 같다.
      for (const screen of ["result", "typePage"] as const) {
        for (const url of urls[screen]) {
          if (url.path !== expectedPath || !url.path.endsWith(".webp")) problems.push(`${k} ${screen}: 주소 경로 ${url.path} (기대 ${expectedPath})`);
        }
      }
      const resultSet = [...new Set(urls.result.map(addressOf))].sort();
      const typePageSet = [...new Set(urls.typePage.map(addressOf))].sort();
      if (JSON.stringify(resultSet) !== JSON.stringify(typePageSet)) problems.push(`${k}: result 주소 ${JSON.stringify(resultSet)} 와 typePage 주소 ${JSON.stringify(typePageSet)} 가 다르다`);
      resultPaths.push(urls.result[0]?.path ?? "");

      // (3) match 의 주소는 모두 어느 유형의 webp 이고 k 의 것이 하나 이상 있다. k 가 아닌 주소는 32 렌더를 모아 한 값이다.
      for (const url of urls.match) {
        if (!url.path.endsWith(".webp") || !allPaths.has(url.path)) problems.push(`${k} match: 주소 경로 ${url.path} 가 어느 유형의 webp 도 아니다`);
        if (url.path !== expectedPath) otherMatchPaths.add(url.path);
      }
      if (!urls.match.some((url) => url.path === expectedPath)) problems.push(`${k} match: 그 유형의 주소 ${expectedPath} 가 없다`);

      // (4) 평면 그림 주소가 없다.
      for (const screen of ["result", "typePage", "match"] as const) {
        const flat = urls[screen].filter((url) => url.path.endsWith(SVG_EXT));
        if (flat.length > 0) problems.push(`${k} ${screen}: 평면 그림 주소 ${flat.length}개 ${flat[0]?.path ?? ""}`);
        if (FLAT_ART_TEXT.test(html[screen])) problems.push(`${k} ${screen}: HTML 글에 /types/ 뒤 평면 그림 주소가 있다`);
      }

      // (7) 모든 주소에 쿼리 v 가 있고 그림 판 값과 같다.
      for (const screen of ["result", "typePage", "match"] as const) {
        for (const url of urls[screen]) {
          if (url.v !== ART_VERSION) problems.push(`${k} ${screen}: ${url.path} 의 v 가 ${JSON.stringify(url.v)} 이다(기대 ${ART_VERSION})`);
        }
      }

      // (5) 주소마다 요청한 응답이 예전 일러스트 그 파일이다.
      for (const screen of ["result", "typePage", "match"] as const) {
        for (const url of urls[screen]) {
          const { problem } = await checkAddress(addressOf(url));
          if (problem !== null && !problems.includes(problem)) problems.push(problem);
        }
      }
    }

    // (3) 나머지 한 값, (6) 서로 다른 32개
    if (otherMatchPaths.size !== 1) problems.push(`match 에서 그 유형이 아닌 주소가 ${otherMatchPaths.size}종이다(기대 1종): ${[...otherMatchPaths].join(", ")}`);
    if (new Set(resultPaths).size !== 32) problems.push(`result 그림 경로가 ${new Set(resultPaths).size}종이다(기대 32종)`);
    const resultShas = new Set(resultPaths.map((path) => fetched.get(`${path}?v=${ART_VERSION}`)?.sha ?? ""));
    if (resultShas.size !== 32) problems.push(`result 그림 바이트의 sha256 이 ${resultShas.size}종이다(기대 32종)`);

    const shown = problems.length <= PROBLEM_LIMIT ? problems : [...problems.slice(0, PROBLEM_LIMIT), `... 외 ${problems.length - PROBLEM_LIMIT}건`];
    expect(shown, `관측 결과 위반 ${problems.length}건`).toEqual([]);
  });
});

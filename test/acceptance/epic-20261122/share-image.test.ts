// @vitest-environment node
/**
 * TC-epic-20261122-004. 결과·궁합 공유 이미지가 1200x630 PNG 로 오고 그 안 그림이 그 유형의 예전 일러스트 jpg 바이트인지 본다.
 *
 * - 공유 이미지 응답은 `fetchOgImageForTest`, 그 안 `img` 는 `ogImageElementForTest` 가 낸 요소를 정적 HTML 로 바꿔 읽는다.
 * - 던질 수 있는 호출(렌더·요소 만들기·유형 대응)은 `settle` 로 감싸고 결과를 `problems` 에 모아 마지막에 한 번 견준다.
 * - `typeArtDataUri` 는 지금 빈 글을 돌려주는 스텁이라 그대로 불러 풀리는지 본다.
 * - 유형 대응(`typeKeyOfResult`)이 쿠키 문맥을 바꾸므로 공유 이미지 호출을 모두 끝낸 뒤에 부른다.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LEGACY_TYPE_ART_REV, TYPE_ART_PUBLIC_DIR, typeArtFileName } from "@/lib/design/type-art";
import { legacyTypeArtSha256, ogImageElementForTest } from "@/test-support/type-art";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { P2, createLockedMatch, createResult, resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { ReactDOMServer } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { typeKeyOfResult } from "./support/baseline-screens";
import { SVG_EXT } from "./support/screen-reading";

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
// 유형 대응이 유형 해설 32쪽을 그리고 유형 32개의 그림을 풀어 본다. 병렬 부하에서 기본 한도를 넘기지 않게 시험·훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const LEGACY_REV = "e7968547^";
const OG_FILES = {
  result: "apps/web/app/[locale]/result/[id]/opengraph-image.tsx",
  match: "apps/web/app/[locale]/match/[id]/opengraph-image.tsx",
} as const;
const JPEG_DATA_PREFIX = "data:image/jpeg;base64,";

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** `data:<형식>;base64,<글>` 을 풀어 바이트를 낸다. 그 꼴이 아니면 null 이다. */
function decodeDataUri(src: string): Buffer | null {
  const matched = /^data:[^;,]+;base64,([\s\S]*)$/.exec(src);
  return matched?.[1] === undefined ? null : Buffer.from(matched[1], "base64");
}

function hasJpegHead(bytes: Buffer): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** 요소를 정적 HTML 로 바꿔 모든 `img` 의 `src` 를 문서 순서대로 낸다. */
function imgSources(element: unknown): string[] {
  const html = ReactDOMServer.renderToStaticMarkup(element as Parameters<typeof ReactDOMServer.renderToStaticMarkup>[0]);
  return Array.from(new JSDOM(html).window.document.querySelectorAll("img")).map((img) => img.getAttribute("src") ?? "");
}

function sortedJoin(values: readonly (string | null)[]): string {
  return JSON.stringify([...values].sort());
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

describe("결과·궁합 공유 이미지", () => {
  it("TC-epic-20261122-004 결과·궁합 공유 이미지가 1200×630 PNG 로 오고 그 안 그림이 그 유형의 예전 일러스트 jpg 바이트다", async () => {
    // 전제: 상수·두 파일·기준표·풀기 도우미가 선다.
    expect(LEGACY_TYPE_ART_REV, "기준 커밋").toBe(LEGACY_REV);
    expect(TYPE_ART_PUBLIC_DIR, "그림 폴더").toBe("apps/web/public/types");
    const texts: Record<string, string> = {};
    for (const [kind, file] of Object.entries(OG_FILES)) {
      const read = await settle(() => readFileSync(resolve(REPO_ROOT, file), "utf8"));
      expect(read.ok, `${kind} 공유 이미지 파일 ${file}`).toBe(true);
      if (read.ok) texts[kind] = read.value;
    }
    const legacyRun = await settle(() => legacyTypeArtSha256());
    expect(legacyRun.ok, `예전 일러스트 기준표를 만들었다(${legacyRun.ok ? "" : describeError(legacyRun.error)})`).toBe(true);
    if (!legacyRun.ok) return;
    const legacy = legacyRun.value;
    expect([...legacy.keys()].filter((name) => name.endsWith(".webp") || name.endsWith(".jpg")).length, "기준표의 webp·jpg 수").toBe(64);
    expect(decodeDataUri("data:image/jpeg;base64,/9j/")?.subarray(0, 3).toString("hex"), "풀기 도우미가 jpg 머리를 푼다").toBe("ffd8ff");
    expect(decodeDataUri("https://crossfate.app/other"), "data 주소가 아니면 null").toBeNull();

    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS.length, "유형 키 수").toBe(32);
    const { resultId, matchId } = await createLockedMatch();
    const p2 = await createResult(P2);

    const problems: string[] = [];

    // (1) 두 응답이 PNG 1200x630 이다.
    const { fetchOgImageForTest } = await import("@/test-support/epic-20261104");
    for (const [kind, id] of [["result", resultId], ["match", matchId]] as const) {
      const response = await settle(() => fetchOgImageForTest(kind, id));
      if (!response.ok) {
        problems.push(`(1) ${kind} 공유 이미지 응답을 못 받았다: ${describeError(response.error)}`);
        continue;
      }
      const shape = { status: response.value.status, contentType: response.value.contentType.split(";")[0], width: response.value.width, height: response.value.height };
      if (JSON.stringify(shape) !== JSON.stringify({ status: 200, contentType: "image/png", width: 1200, height: 630 })) {
        problems.push(`(1) ${kind} 응답이 200·image/png·1200×630 이 아니다: ${JSON.stringify(shape)}`);
      }
    }

    // (2) 요소 안 img 의 개수·주소 꼴·바이트 머리를 모은다.
    const decoded: Record<"result" | "match", (Buffer | null)[]> = { result: [], match: [] };
    for (const [kind, id, count] of [["result", resultId, 1], ["match", matchId, 2]] as const) {
      const sources = await settle(async () => imgSources(await ogImageElementForTest(kind, id)));
      if (!sources.ok) {
        problems.push(`(2) ${kind} 공유 이미지 요소를 못 만들었다: ${describeError(sources.error)}`);
        continue;
      }
      if (sources.value.length !== count) problems.push(`(2) ${kind} 요소의 img 가 ${sources.value.length}개다(${count}개여야 한다)`);
      for (const src of sources.value) {
        if (!src.startsWith(JPEG_DATA_PREFIX)) problems.push(`(2) ${kind} img src 가 ${JPEG_DATA_PREFIX} 로 시작하지 않는다: ${JSON.stringify(src.slice(0, 60))}`);
        const bytes = decodeDataUri(src);
        if (bytes !== null && !hasJpegHead(bytes)) problems.push(`(2) ${kind} img 의 푼 바이트 머리가 FF D8 FF 가 아니다`);
        decoded[kind].push(bytes);
      }
    }

    // 유형 대응은 쿠키 문맥을 바꾸므로 공유 이미지 호출 뒤에 부른다.
    const kP1 = await settle(() => typeKeyOfResult(resultId));
    const kP2 = await settle(() => typeKeyOfResult(p2.resultId));
    if (!kP1.ok) {
      problems.push(`(2) P1 결과의 유형 대응을 못 했다: ${describeError(kP1.error)}`);
    } else if (!kP2.ok) {
      problems.push(`(2) P2 결과의 유형 대응을 못 했다: ${describeError(kP2.error)}`);
    } else {
      const expectedOf = (typeKey: string): string | null => legacy.get(typeArtFileName(typeKey as Parameters<typeof typeArtFileName>[0], "jpg")) ?? null;
      const shaOf = (bytes: Buffer | null | undefined): string | null => (bytes === null || bytes === undefined ? null : sha256(bytes));
      const resultSha = shaOf(decoded.result[0]);
      if (resultSha === null || resultSha !== expectedOf(kP1.value)) problems.push(`(2) 결과 그림 sha256 ${String(resultSha)} 이 kP1(${kP1.value})의 예전 jpg 값 ${String(expectedOf(kP1.value))} 과 다르다`);
      const matchShas = decoded.match.map(shaOf);
      const matchExpected = [expectedOf(kP1.value), expectedOf(kP2.value)];
      if (matchShas.includes(null) || matchShas.length !== 2 || sortedJoin(matchShas) !== sortedJoin(matchExpected)) {
        problems.push(`(2) 궁합 그림 sha256 묶음 ${sortedJoin(matchShas)} 이 kP1·kP2 의 예전 jpg 값 묶음 ${sortedJoin(matchExpected)} 과 다르다`);
      }
    }

    // (3) 유형 32개의 typeArtDataUri 가 예전 일러스트 jpg 바이트로 풀린다.
    const { typeArtDataUri } = await import("@/lib/design/type-art-server");
    const shas: (string | null)[] = [];
    for (const typeKey of TYPE_KEYS) {
      const uri = await settle(() => typeArtDataUri(typeKey));
      const bytes = uri.ok ? decodeDataUri(uri.value) : null;
      const sha = bytes === null ? null : sha256(bytes);
      shas.push(sha);
      const expected = legacy.get(typeArtFileName(typeKey, "jpg")) ?? null;
      if (sha === null || sha !== expected) problems.push(`(3) ${typeKey} 의 typeArtDataUri 를 풀면 sha256 ${String(sha)} 이다(예전 jpg 값 ${String(expected)}${uri.ok ? "" : `. 던짐: ${describeError(uri.error)}`})`);
    }
    if (new Set(shas).size !== 32) problems.push(`(3) 푼 sha256 이 서로 다른 값 ${new Set(shas).size}개다(32개여야 한다)`);

    // (4) 두 파일 글이 옛 모듈·평면·웹피 주소를 안 쓰고 typeArtDataUri 를 쓴다.
    const oldModule = "typeEmblem" + "Path";
    const staleAddress = new RegExp("/types/" + "[^ \"'<>)]*" + `(?:${escapeRegExp(SVG_EXT)}|\\.webp)`);
    for (const [kind, text] of Object.entries(texts)) {
      if (text.includes(oldModule)) problems.push(`(4) ${kind} 파일에 ${oldModule} 가 있다`);
      if (staleAddress.test(text)) problems.push(`(4) ${kind} 파일에 /types/ 뒤 평면·웹피 주소 글이 있다`);
      // 주석에 이름만 적혀 있어도 통과하지 않게 주석을 걷은 글에서 호출 꼴을 찾는다.
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
      if (!/\btypeArtDataUri\s*\(/.test(code)) problems.push(`(4) ${kind} 파일이 typeArtDataUri 를 부르지 않는다`);
    }

    expect(problems, "공유 이미지 위반").toEqual([]);
  });
});

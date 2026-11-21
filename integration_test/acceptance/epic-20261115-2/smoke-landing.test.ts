// @vitest-environment node
/**
 * 연기 테스트 표지 인수 시험이다(TC-epic-20261115-2-014, ADR-0034 2.4).
 * 저장소 뿌리의 `scripts/smoke-lib.mjs` 를 그대로 import 한다.
 * `scripts/smoke.mjs` 는 모듈 최상위에서 브라우저를 띄워 import 하지 않고 소스 글만 읽는다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { landingDecision } from "@/server/landing/decide";
import { type FetchHandler, type LandingSink, withLanding } from "@/server/landing/landing-fetch";
import { capturingLandingDataset, htmlResponse, landingRequest } from "@/test-support/landing";

import {
  LANDING_SKIP_HEADER,
  landingSkipHeaders,
  newSmokeContext,
  smokeBrowserContextOptions,
  smokeContextOptions,
} from "../../../scripts/smoke-lib.mjs";

// 모노레포 루트에는 server-only 가 없어 원문 형 줄만으로는 풀리지 않는다(docs/conventions.md 5번 섹션).
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const PROD_HOST = "crossfate.app";
const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const SMOKE_PATHS = [
  "/",
  "/birth",
  "/result/s1",
  "/match/s1",
  "/invite/s1",
  "/group/s1",
  "/group/s1/join",
  "/type/x",
  "/en",
  "/en/type/x",
  "/guides",
  "/legal/privacy",
];
const SMOKE_RUN_ID = "smoke-20261115T000000Z-a1b2c3";

const isLandingHost = (host: string) => host === PROD_HOST;

type Env = { LANDING?: LandingSink; LANDING_MODE?: string };

const innerHandler: FetchHandler<Env> = async () => htmlResponse({ status: 200 });
const ctx = { waitUntil: (_promise: Promise<unknown>) => {} };

const smokeRequest = (path: string, headers: Record<string, string> = {}) =>
  landingRequest({
    url: `https://${PROD_HOST}${path}`,
    headers: { referer: "https://www.google.com/", "user-agent": UA_IPHONE, ...headers },
  });

function expectHead() {
  expect(LANDING_SKIP_HEADER).toBe("x-crossfate-smoke");
}

describe("TC-epic-20261115-2-014 연기 테스트 표지", () => {
  it("TC-epic-20261115-2-014 착지 제외 헤더와 문맥 인자는 표지 헤더 하나와 덧붙인 헤더를 함께 담는다", () => {
    expectHead();

    expect(landingSkipHeaders()).toEqual({ "x-crossfate-smoke": "1" });
    expect(smokeContextOptions()).toEqual({ extraHTTPHeaders: { "x-crossfate-smoke": "1" } });
    expect(smokeContextOptions({ "x-extra": "v" })).toEqual({
      extraHTTPHeaders: { "x-crossfate-smoke": "1", "x-extra": "v" },
    });
  });

  it("TC-epic-20261115-2-014 newSmokeContext 는 브라우저의 newContext 를 정확히 한 번 표지 문맥 인자로 부른다", async () => {
    expectHead();
    const calls: object[] = [];
    const browserDouble = {
      newContext: async (options: object) => {
        calls.push(options);
        return { newPage: async () => ({}) };
      },
    };

    await newSmokeContext(browserDouble);

    expect(calls).toHaveLength(1);
    expect(calls[0]).toEqual({ extraHTTPHeaders: { "x-crossfate-smoke": "1" } });
    expect(calls[0]).toEqual(smokeContextOptions());
  });

  it("TC-epic-20261115-2-014 토큰 표지를 담는 문맥 인자에도 x-crossfate-smoke 표지가 있다", () => {
    expectHead();

    const options = smokeBrowserContextOptions("t", SMOKE_RUN_ID);

    expect(options.extraHTTPHeaders["x-crossfate-smoke"]).toBe("1");
  });

  it("TC-epic-20261115-2-014 문맥 헤더를 실은 연기 테스트 문서 요청은 운영 모드에서 착지가 쓰이지 않고 까닭이 smoke 다", async () => {
    expectHead();
    const skipHeaders = smokeContextOptions().extraHTTPHeaders;
    expect(skipHeaders).toEqual({ "x-crossfate-smoke": "1" });
    const ds = capturingLandingDataset();
    const wrapped = withLanding(innerHandler, { dataset: ds, mode: "prod", isLandingHost, log: () => {} });

    for (const path of SMOKE_PATHS) {
      const response = await wrapped(smokeRequest(path, skipHeaders), {}, ctx);
      const decision = landingDecision(smokeRequest(path, skipHeaders), response, { checkHost: true, isLandingHost });
      expect(decision, path).toEqual({ record: false, reason: "smoke" });
    }

    expect(ds.points()).toHaveLength(0);
  });

  it("TC-epic-20261115-2-014 헤더 없는 같은 요청은 운영 모드에서 경로마다 착지가 정확히 한 건씩 쓰인다", async () => {
    expectHead();
    const ds = capturingLandingDataset();
    const wrapped = withLanding(innerHandler, { dataset: ds, mode: "prod", isLandingHost, log: () => {} });

    for (const path of SMOKE_PATHS) {
      const before = ds.points().length;
      await wrapped(smokeRequest(path), {}, ctx);
      expect(ds.points().length - before, path).toBe(1);
    }

    expect(ds.points()).toHaveLength(SMOKE_PATHS.length);
  });

  it("TC-epic-20261115-2-014 캡처 모드에서 문맥 헤더를 실은 요청은 landing_point 줄이 0개이고 헤더 없는 대조 요청은 1개다", async () => {
    expectHead();
    const skipHeaders = smokeContextOptions().extraHTTPHeaders;
    expect(skipHeaders).toEqual({ "x-crossfate-smoke": "1" });
    const skippedLog: string[] = [];
    const skippedWrapped = withLanding(innerHandler, {
      dataset: null,
      mode: "capture",
      isLandingHost,
      log: (line) => skippedLog.push(line),
    });
    for (const path of SMOKE_PATHS) await skippedWrapped(smokeRequest(path, skipHeaders), {}, ctx);

    const controlLog: string[] = [];
    const controlWrapped = withLanding(innerHandler, {
      dataset: null,
      mode: "capture",
      isLandingHost,
      log: (line) => controlLog.push(line),
    });
    await controlWrapped(smokeRequest(SMOKE_PATHS[0] as string), {}, ctx);

    expect(skippedLog.filter((line) => line.startsWith("landing_point "))).toHaveLength(0);
    expect(controlLog.filter((line) => line.startsWith("landing_point "))).toHaveLength(1);
  });

  describe("scripts/smoke.mjs 소스 글", () => {
    const source = () => readFileSync(fileURLToPath(new URL("../../../scripts/smoke.mjs", import.meta.url)), "utf8");

    it("TC-epic-20261115-2-014 smoke.mjs 는 ./smoke-lib.mjs 에서 newSmokeContext 를 가져와 한 번 이상 부른다", () => {
      expectHead();
      const text = source();

      const importsNewSmokeContext = /import\s*\{[^}]*\bnewSmokeContext\b[^}]*\}\s*from\s*["']\.\/smoke-lib\.mjs["']/.test(text);
      expect(importsNewSmokeContext, "./smoke-lib.mjs 에서 newSmokeContext 를 가져온다").toBe(true);
      expect(text.match(/\bnewSmokeContext\s*\(/g)?.length ?? 0).toBeGreaterThanOrEqual(1);
    });

    it("TC-epic-20261115-2-014 smoke.mjs 는 browser.newPage·browser.newContext 나 .newContext 로 문맥을 직접 만들지 않는다", () => {
      expectHead();
      const text = source();

      expect(text.match(/\bbrowser\s*\.\s*(newPage|newContext)\s*\(/g) ?? []).toHaveLength(0);
      expect(text.match(/\.newContext\s*\(/g) ?? []).toHaveLength(0);
    });

    it("TC-epic-20261115-2-014 smoke.mjs 에 전역 fetch 호출이 있으면 landingSkipHeaders 호출도 한 번 이상 있다", () => {
      expectHead();
      const text = source();

      const globalFetchCalls = text.match(/(?<![\w.$])fetch\s*\(/g) ?? [];
      const skipHeaderCalls = text.match(/\blandingSkipHeaders\s*\(/g) ?? [];
      expect(globalFetchCalls.length === 0 || skipHeaderCalls.length >= 1).toBe(true);
    });
  });
});

// @vitest-environment node
/**
 * 움직임 줄이기·오프라인·WebGL 없음 브라우저에서 three 덩어리를 받지 않는지 운영과 같은 빌드로 보는 인수 시험이다.
 * TC-three-js-bucket-005 를 다룬다(oracle: integration, AC-three-js-bucket-005).
 *
 * 네 맥락 모두 `addInitScript` 로 배정 `webgl` 을 넣는다. 대조 (K) 에서 three 덩어리 응답 주소 집합 `U` 를 만들고
 * (R)(O)(W) 에서 그 주소를 요청하지 않는지·판이 `svg_only` 인지·SVG 산통만 보이는지·배정이 그대로인지 본다.
 * 「three 덩어리」 는 응답 본문에 `threeMarkersIn` 이 하나 이상을 낸 자바스크립트 응답이다(테스트 계획 1절).
 */

import { afterAll, describe, expect, it } from "vitest";

import type { Browser, BrowserContext, Page } from "playwright";

import { launchChromium, startProductionWeb, threeMarkersIn } from "./web-server";

const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const BUCKET = "ux.epic_20261119_i2.01.bucket";
const ARM_KEY = "omikuji:render-arm";
const LOAD_TIMEOUT = 4000;
/** 판이 정해지기를 기다리는 상한이다. 넘기면 기다림을 멈추고 아래 단언이 그때 값을 본다. */
const SETTLE_LIMIT = 60_000;
const PATH = "/ko/omikuji";

type Kind = "K" | "R" | "O" | "W";

interface Observed {
  kind: Kind;
  requests: string[];
  threeResponses: string[];
  render: string | null;
  canvasCount: number;
  canvasVisible: boolean;
  bucketCount: number;
  bucketVisible: boolean;
  arm: string | null;
}

const browsers: Browser[] = [];
let stop: (() => Promise<void>) | null = null;

afterAll(async () => {
  for (const browser of browsers) await browser.close().catch(() => undefined);
  await stop?.();
});

async function observe(kind: Kind, baseUrl: string): Promise<Observed> {
  const browser = await launchChromium(kind === "R" ? { reducedMotion: true, webgl: true } : { webgl: kind !== "W" });
  browsers.push(browser);
  const context: BrowserContext = await browser.newContext();
  await context.addInitScript((key: string) => window.sessionStorage.setItem(key, "webgl"), ARM_KEY);
  if (kind === "O") {
    await context.addInitScript(() => Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }));
  }
  const requests: string[] = [];
  const threeResponses: string[] = [];
  const pending: Promise<void>[] = [];
  context.on("request", (request) => requests.push(request.url()));
  context.on("requestfailed", (request) => requests.push(request.url()));
  context.on("response", (response) => {
    const type = response.headers()["content-type"] ?? "";
    if (!/javascript/.test(type) && !response.url().endsWith(".js")) return;
    pending.push(
      response
        .text()
        .then((text) => {
          if (threeMarkersIn(text).length > 0) threeResponses.push(response.url());
        })
        .catch(() => undefined),
    );
  });
  const page: Page = await context.newPage();
  await page.goto(baseUrl + PATH, { waitUntil: "load", timeout: 120_000 });
  if (kind === "O") await context.setOffline(true);
  // 판(data-render)이 정해질 때까지 먼저 기다린다. 고정 5초만 기다리면 인수 묶음 전체를 돌리는 부하에서
  // 하이드레이션이 늦어 대조 (K) 의 판이 null 인 채 끝났다(2026-12-14 로컬 전체 실행). 그 뒤 예전과 같은 5초를 더 본다.
  await page
    .waitForFunction(
      (key: string) => {
        const value = document.querySelector(`[data-ux-key="${key}"]`)?.getAttribute("data-render") ?? null;
        return value !== null && value !== "pending";
      },
      SLOT,
      { timeout: SETTLE_LIMIT, polling: 100 },
    )
    .catch(() => undefined);
  await page.waitForTimeout(LOAD_TIMEOUT + 1000);
  await Promise.all(pending);
  const slot = page.locator(`[data-ux-key="${SLOT}"]`);
  const canvas = page.locator(`[data-ux-key="${CANVAS}"]`);
  const bucket = page.locator(`[data-ux-key="${BUCKET}"]`);
  const canvasCount = await canvas.count();
  const bucketCount = await bucket.count();
  const observed: Observed = {
    kind,
    requests,
    threeResponses,
    render: (await slot.count()) > 0 ? await slot.first().getAttribute("data-render") : null,
    canvasCount,
    canvasVisible: canvasCount > 0 ? await canvas.first().isVisible() : false,
    bucketCount,
    bucketVisible: bucketCount > 0 ? await bucket.first().isVisible() : false,
    arm: await page.evaluate((key: string) => window.sessionStorage.getItem(key), ARM_KEY),
  };
  await context.close();
  return observed;
}

describe("TC-three-js-bucket-005 three 를 받지 않는 브라우저", () => {
  it(
    "TC-three-js-bucket-005 운영과 같은 빌드를 움직임 줄이기·오프라인·WebGL 없음 브라우저로 열면 three 배정을 미리 넣어도 three 덩어리 요청이 0건이고 캔버스가 보이지 않으며 SVG 산통만 보이고 판이 svg_only 다",
    async () => {
      // 머리
      expect(threeMarkersIn("THREE.WebGLRenderer"), "머리: 표지를 잡는다").toEqual(["THREE.WebGLRenderer"]);

      const web = await startProductionWeb();
      stop = web.stop;

      const k = await observe("K", web.baseUrl);
      const others = [await observe("R", web.baseUrl), await observe("O", web.baseUrl), await observe("W", web.baseUrl)];
      const U = new Set(k.threeResponses);

      expect(U.size, `(1) 대조(K) three 덩어리 응답 주소 집합 U (판 ${String(k.render)})`).toBeGreaterThan(0);
      for (const o of others) {
        expect(o.render, `(2) (${o.kind}) data-render`).toBe("svg_only");
        expect(o.requests.filter((url) => U.has(url)), `(3) (${o.kind}) U 에 든 요청`).toEqual([]);
        expect(o.threeResponses, `(3) (${o.kind}) 표지가 있는 자바스크립트 응답`).toEqual([]);
        expect(o.canvasCount === 0 || !o.canvasVisible, `(4) (${o.kind}) CANVAS 가 0개이거나 보이지 않는다`).toBe(true);
        expect(o.bucketCount, `(4) (${o.kind}) BUCKET 수`).toBe(1);
        expect(o.bucketVisible, `(4) (${o.kind}) BUCKET 보임`).toBe(true);
        expect(o.arm, `(5) (${o.kind}) sessionStorage 배정`).toBe("webgl");
      }
    },
    600_000,
  );
});

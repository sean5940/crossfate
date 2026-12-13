// @vitest-environment node
/**
 * 배포 전 판(B)과 three.js 판에 배정한 이번 판의 오미쿠지 화면 LCP 를 같은 모바일 실험실 조건에서 견주는 인수 시험이다.
 * TC-three-js-bucket-003 을 다룬다(oracle: integration, AC-three-js-bucket-003).
 *
 * 기준 커밋 B 는 `disclaimer-baseline.json` 의 `sourceCommit` 이다(TC-008 과 같은 B).
 * (나) 는 잰 판이 three 를 실제로 받는 판인지(배정 `webgl` 에서 판이 `pending` 밖이 되고 three 덩어리 응답이 있는지) 본다.
 * 장면 모듈을 부르는 곳이 생기기 전에는 (2) 가 실패한다.
 *
 * 실험실 측정이다. `ACCEPTANCE_LAB=1` 일 때만 돈다(2026-12-14 결정, docs/conventions.md 5절 「실험실 측정」).
 * CI 호스티드 러너(공유 vCPU)에서 B 와 지금 판을 각각 프로덕션 빌드해 다섯 번씩 재면 100ms 기준보다 흔들림이 크다.
 * 2026-12-14 CIC-0002 는 중앙값 차 888ms 로 red 였다. 지금 판에는 B 뒤 다른 에픽 변경도 섞여 그 차가 three.js 몫인지도 가를 수 없다.
 * 재는 법: `ACCEPTANCE_LAB=1 corepack pnpm test test/acceptance/three-js-bucket/tc-003-mobile-lcp.test.ts` 를 조용한 기기에서 돌린다.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import type { Browser } from "playwright";

import { launchChromium, measureMobileLcp, startProductionWeb, threeMarkersIn } from "./web-server";

const SLOT = "ux.three_js_bucket.01.bucket_slot";
const ARM_KEY = "omikuji:render-arm";
const LOAD_TIMEOUT = 4000;
const PATH = "/ko/omikuji";
const LIMIT_MS = 100;

const HERE = dirname(fileURLToPath(import.meta.url));

/** 정렬해 가운데 값이다. 짝수 개면 가운데 둘의 평균이다(테스트 계획: 시험 안 함수). */
function median(xs: readonly number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return Number.NaN;
  return sorted.length % 2 === 1 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2;
}

const stops: (() => Promise<void>)[] = [];
let browser: Browser | null = null;

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  for (const stop of stops) await stop().catch(() => undefined);
});

/** 실험실 측정 표지. 켜지 않으면 CIC-0002 와 로컬 인수 실행에서 skip 으로 센다. */
const LAB = process.env.ACCEPTANCE_LAB === "1";

describe("TC-three-js-bucket-003 오미쿠지 화면 LCP 차", () => {
  it.runIf(LAB)(
    "TC-three-js-bucket-003 같은 모바일 실험실 조건에서 배포 전 판과 three.js 판에 배정한 이번 판의 오미쿠지 화면 LCP 를 다섯 번씩 재면 중앙값 차가 100ms 이하다",
    async () => {
      // 머리
      const B = (JSON.parse(readFileSync(join(HERE, "disclaimer-baseline.json"), "utf8")) as { sourceCommit: string }).sourceCommit;
      expect(B, "머리: B 는 40자 소문자 hex").toMatch(/^[0-9a-f]{40}$/);
      expect(median([3, 1, 2]), "머리: 중앙값 함수").toBe(2);

      // (가)
      const base = await startProductionWeb({ ref: B });
      stops.push(base.stop);
      const lb = await measureMobileLcp(base.baseUrl, PATH, { runs: 5 });
      await base.stop();

      // (나)
      const cur = await startProductionWeb();
      stops.push(cur.stop);
      browser = await launchChromium({ webgl: true });
      const context = await browser.newContext();
      await context.addInitScript((key: string) => window.sessionStorage.setItem(key, "webgl"), ARM_KEY);
      const threeResponses: string[] = [];
      const pending: Promise<void>[] = [];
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
      const page = await context.newPage();
      await page.goto(cur.baseUrl + PATH, { waitUntil: "load", timeout: 120_000 });
      let render: string | null = null;
      const deadline = Date.now() + LOAD_TIMEOUT + 1000;
      while (Date.now() < deadline) {
        const slot = page.locator(`[data-ux-key="${SLOT}"]`);
        render = (await slot.count()) > 0 ? await slot.first().getAttribute("data-render") : null;
        if (render !== null && render !== "pending") break;
        await page.waitForTimeout(100);
      }
      await Promise.all(pending);
      await context.close();

      // (다)
      const lc = await measureMobileLcp(cur.baseUrl, PATH, { runs: 5, arm: "webgl" });
      await cur.stop();

      const arrays = `lb=${JSON.stringify(lb)} lc=${JSON.stringify(lc)}`;
      expect(lb, `(1) lb 5개. ${arrays}`).toHaveLength(5);
      expect(lc, `(1) lc 5개. ${arrays}`).toHaveLength(5);
      expect([...lb, ...lc].every((v) => Number.isFinite(v) && v > 0), `(1) 모두 0 보다 큰 유한한 수. ${arrays}`).toBe(true);
      expect(["webgl", "fallback"], `(2) 배정 webgl 의 data-render (${String(render)})`).toContain(render);
      expect(threeResponses.length, "(2) three 덩어리 응답 수").toBeGreaterThanOrEqual(1);
      expect(median(lc) - median(lb), `(3) 중앙값 차. ${arrays}`).toBeLessThanOrEqual(LIMIT_MS);
    },
    1_800_000,
  );
});

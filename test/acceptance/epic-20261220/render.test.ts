// @vitest-environment node
/**
 * 상자 장면 렌더 인수 시험(TC-004·005·006·007·008). 운영 빌드 위 Playwright chromium(SwiftShader WebGL)이다.
 *
 * 장면 청크는 이름이 해시라 본문으로 가른다. three 표지(`THREE_MARKERS`)나 Rapier 표지(`RAPIER_MARKERS`)를 담은 청크다.
 */
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser } from "playwright";

import { RAPIER_MARKERS } from "@/test-support/omikuji-box";

import { THREE_MARKERS, launchChromium } from "../three-js-bucket/web-server";
import {
  KEYS,
  LOAD_TIMEOUT_MS,
  OPEN_AT_MS,
  RUNNING_WINDOW_MS,
  SCENE_WAIT_MS,
  SLOW_HOLD_MS,
  SYNC_TOLERANCE_MS,
  allGtagCalls,
  allMarks,
  answerConsent,
  collectScripts,
  eventsNamed,
  filesContaining,
  filesUnder,
  holdDraw,
  isSceneScript,
  openTab,
  ownParams,
  reachedResult,
  routeSceneChunks,
  sel,
  sleep,
  tap,
  visible,
  visit,
  type Tab,
} from "./support/kit";
import { pageMs } from "./support/slow-clock";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

/** 장면이 받는 모형 파일이다. 상자와 산통을 모두 잡으려고 파일 이름을 고정하지 않는다. */
const GLB_URL = /\/santong\/[^?#]*\.glb(?:[?#]|$)/;
const MARKERS = { three: THREE_MARKERS, rapier: RAPIER_MARKERS };

let web: MeasuredWeb;
let browser: Browser;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

/** 꾹 눌러 뽑고 결과 화면 막대 번호 줄에 닿았는지 본다. 시계를 늦춘 탭이면 `holdMs` 에 `SLOW_HOLD_MS` 를 넘긴다. */
async function drawToResult(tab: Tab, holdMs?: number): Promise<{ reached: boolean; drawPosts: number }> {
  const held = await holdDraw(tab.page, holdMs);
  const reached = held && (await reachedResult(tab.page, 60_000)) && (await visible(tab.page.locator(sel(KEYS.stickLine)), 15_000));
  const drawPosts = tab.requests.filter((request) => request.method === "POST" && request.url.includes("/api/omikuji/draws")).length;
  return { reached, drawPosts };
}

/** 물러선 경우의 공통 관측이다(TC-004·005). */
async function expectFallbackEvents(tab: Tab, renders: readonly string[]): Promise<void> {
  const calls = await allGtagCalls(tab.page);
  expect(eventsNamed(calls, "omikuji_render").map((params) => params.render)).toEqual(renders);
  const fallbacks = eventsNamed(calls, "omikuji_fallback");
  expect(fallbacks).toHaveLength(1);
  expect(ownParams(fallbacks[0] ?? {})).toEqual({});
}

describe("epic-20261220 상자 장면 렌더", () => {
  it("TC-epic-20261220-004 모듈 불러오기 실패·시간 초과·문맥 잃음 세 경우 모두 SVG 판으로 물러서 결과에 닿는다 (① 장면 청크 실패)", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 1280 });
    try {
      const routed = await routeSceneChunks(tab.context, "abort", MARKERS);
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "accept");
      expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), LOAD_TIMEOUT_MS + 5000)).toBe(true);
      expect(routed.hits()).toBeGreaterThanOrEqual(1);
      const result = await drawToResult(tab);
      expect(result).toEqual({ reached: true, drawPosts: 1 });
      await expectFallbackEvents(tab, ["fallback"]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-004 모듈 불러오기 실패·시간 초과·문맥 잃음 세 경우 모두 SVG 판으로 물러서 결과에 닿는다 (① 상자 모형 GLB 실패)", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 1280 });
    try {
      let glbHits = 0;
      await tab.context.route(GLB_URL, (route) => {
        glbHits += 1;
        return route.abort();
      });
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "accept");
      expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), LOAD_TIMEOUT_MS + 5000)).toBe(true);
      expect(glbHits).toBeGreaterThanOrEqual(1);
      const result = await drawToResult(tab);
      expect(result).toEqual({ reached: true, drawPosts: 1 });
      await expectFallbackEvents(tab, ["fallback"]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-004 모듈 불러오기 실패·시간 초과·문맥 잃음 세 경우 모두 SVG 판으로 물러서 결과에 닿는다 (② 장면 청크 7초 늦음)", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 1280 });
    try {
      // 한도 6000ms 보다 1초 늦게 돌려준다. 실제 시간으로 기다린다(TASK-0d 기본 갈래).
      const routed = await routeSceneChunks(tab.context, "delay", MARKERS, LOAD_TIMEOUT_MS + 1000);
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "accept");
      expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), LOAD_TIMEOUT_MS + 5000)).toBe(true);
      expect(routed.hits()).toBeGreaterThanOrEqual(1);
      await sleep(2000);
      const result = await drawToResult(tab);
      expect(result).toEqual({ reached: true, drawPosts: 1 });
      await expectFallbackEvents(tab, ["fallback"]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-004 모듈 불러오기 실패·시간 초과·문맥 잃음 세 경우 모두 SVG 판으로 물러서 결과에 닿는다 (③ 그린 뒤 문맥 잃음)", async () => {
    const tab = await openTab(browser, web.baseUrl, { width: 1280, slowClock: true });
    try {
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "accept");
      const scene = tab.page.locator(sel(KEYS.boxScene));
      const lost = (await visible(scene, SCENE_WAIT_MS))
        ? await scene
            .first()
            .evaluate((host) => {
              const canvas = host.querySelector("canvas");
              const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
              const ext = gl?.getExtension("WEBGL_lose_context");
              ext?.loseContext();
              return ext !== null && ext !== undefined;
            })
            .catch(() => false)
        : false;
      expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), 10_000)).toBe(true);
      expect(lost).toBe(true);
      const result = await drawToResult(tab, SLOW_HOLD_MS);
      expect(result).toEqual({ reached: true, drawPosts: 1 });
      await expectFallbackEvents(tab, ["webgl", "fallback"]);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-005 그려진 뒤 프레임이 하한 아래로 떨어지면 SVG 판으로 물러선다", async () => {
    // 운영 코드에 장면 모듈을 바꿔 끼울 길이 없어 `fakeBoxSceneModule` 대신 rAF 를 약 9fps 로 늦춘다(impl 문서 판정 요약).
    const tab = await openTab(browser, web.baseUrl, { width: 1280, slowFrames: true, slowClock: true });
    try {
      await visit(tab.page, `${web.baseUrl}/ko/santong`);
      await answerConsent(tab.page, "accept");
      const drawn = await visible(tab.page.locator(sel(KEYS.boxScene)), SCENE_WAIT_MS);
      await tab.page.evaluate(() => ((window as unknown as { __slowFrames: boolean }).__slowFrames = true)).catch(() => undefined);
      await sleep(pageMs(RUNNING_WINDOW_MS * 2));
      expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), 10_000)).toBe(true);
      expect(drawn).toBe(true);
      await tab.page.evaluate(() => ((window as unknown as { __slowFrames: boolean }).__slowFrames = false)).catch(() => undefined);
      const result = await drawToResult(tab, SLOW_HOLD_MS);
      expect(result).toEqual({ reached: true, drawPosts: 1 });
      const calls = await allGtagCalls(tab.page);
      expect(eventsNamed(calls, "omikuji_render").filter((params) => params.render === "fallback")).toHaveLength(1);
      expect(eventsNamed(calls, "omikuji_fallback")).toHaveLength(1);
    } finally {
      await tab.close();
    }
  });

  for (const arm of [
    { label: "① 움직임 줄이기", reducedMotion: true, noWebgl: false },
    { label: "② WebGL 없음", reducedMotion: false, noWebgl: true },
  ]) {
    it(`TC-epic-20261220-006 움직임 줄이기와 WebGL 없음 문맥은 처음부터 SVG 판만 쓰고 무거운 모듈 요청이 0건이다 (${arm.label})`, async () => {
      const tab = await openTab(browser, web.baseUrl, { width: 1280, reducedMotion: arm.reducedMotion, noWebgl: arm.noWebgl });
      try {
        const scripts = collectScripts(tab.page);
        await visit(tab.page, `${web.baseUrl}/ko/santong`);
        await answerConsent(tab.page, "accept");
        expect(await visible(tab.page.locator(sel(KEYS.fallbackBox)), 15_000)).toBe(true);
        const result = await drawToResult(tab);
        expect(result).toEqual({ reached: true, drawPosts: 1 });

        expect(tab.requests.filter((request) => GLB_URL.test(request.url) || /meshopt/i.test(request.url)).map((r) => r.url)).toEqual([]);
        expect(scripts.bodies.filter((body) => isSceneScript(body.text, THREE_MARKERS, RAPIER_MARKERS)).map((b) => b.url)).toEqual([]);
        const renders = eventsNamed(await allGtagCalls(tab.page), "omikuji_render").map((params) => params.render);
        // 물러선 판의 값 이름은 정지 그림을 보는 TC-crossfate-s3-design-md-012 가 본다.
        expect(renders).toHaveLength(1);
        expect(renders).not.toContain("webgl");
      } finally {
        await tab.close();
      }
    });
  }

  it("TC-epic-20261220-007 뽑기 화면과 첫 화면이 처음 받는 자바스크립트에 three·Rapier 코드가 0개다", async () => {
    const reduced = await openTab(browser, web.baseUrl, { width: 1280, reducedMotion: true });
    try {
      const scripts = collectScripts(reduced.page);
      await visit(reduced.page, `${web.baseUrl}/ko/santong`);
      expect(await visible(reduced.page.locator(sel(KEYS.fallbackBox)), 15_000)).toBe(true);
      for (const path of ["/santong", "/ko", "/"]) await visit(reduced.page, `${web.baseUrl}${path}`);
      await sleep(1000);
      expect(scripts.bodies.filter((body) => isSceneScript(body.text, THREE_MARKERS, RAPIER_MARKERS)).map((b) => b.url)).toEqual([]);
    } finally {
      await reduced.close();
    }

    // 표지 검사가 헛돌지 않게 빌드에 장면 청크(Rapier 표지)가 있는지 먼저 본다.
    const chunks = filesUnder(join(web.webRoot, ".next", "static", "chunks"), ".js");
    expect(filesContaining(chunks, RAPIER_MARKERS).length).toBeGreaterThanOrEqual(1);

    // WebGL 문맥에서 장면 청크는 나중에 받아도 되므로 HTML 이 처음부터 싣는 스크립트(<script src>·modulepreload)만 본다.
    // 장면 청크를 끊고 받은 본문을 보면 끊긴 청크가 목록에 없어 단언이 늘 참이 된다.
    const initial: string[] = [];
    for (const path of ["/ko/santong", "/santong", "/ko", "/"]) {
      const html = await (await fetch(`${web.baseUrl}${path}`)).text();
      const srcs = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)]
        .map((match) => match[1] ?? "")
        .filter((src) => src.length > 0);
      initial.push(...srcs.map((src) => new URL(src.replace(/&amp;/g, "&"), web.baseUrl).toString()));
    }
    const unique = [...new Set(initial)];
    // 목록이 비면 아래 단언이 헛돈다.
    expect(unique.length).toBeGreaterThanOrEqual(1);
    const sceneInitial: string[] = [];
    for (const url of unique) {
      const body = await (await fetch(url)).text();
      if (isSceneScript(body, THREE_MARKERS, RAPIER_MARKERS)) sceneInitial.push(url);
    }
    expect(sceneInitial).toEqual([]);
  });

  for (const latency of [0, 0.25]) {
    it(`TC-epic-20261220-008 출력 지연 0초와 0.25초 모두 딸깍·열림 소리가 막대 나옴·번호 표시와 45ms 안에 귀에 닿는다 (지연 ${latency}초)`, async () => {
      const tab = await openTab(browser, web.baseUrl, { width: 1280, slowClock: true, extraInit: [audioCover(latency)] });
      try {
        await visit(tab.page, `${web.baseUrl}/ko/santong`);
        await answerConsent(tab.page, "accept");
        expect(await visible(tab.page.locator(sel(KEYS.boxScene)), SCENE_WAIT_MS)).toBe(true);

        expect(await tap(tab.page.getByRole("button", { name: "소리·진동 켜기" }))).toBe(true);
        expect(await visible(tab.page.locator(sel(KEYS.feedbackNote)))).toBe(true);
        // SwiftShader 에서 소리 문맥이 멈춰 있으면 사용자 동작 뒤 resume() 을 부른다(TASK-0d 기본 갈래).
        await tab.page.evaluate(() => (window as unknown as { __audioResume?: () => void }).__audioResume?.()).catch(() => undefined);

        expect(await holdDraw(tab.page, SLOW_HOLD_MS)).toBe(true);
        await reachedResult(tab.page, 60_000);
        await sleep(pageMs(OPEN_AT_MS + 1000));

        const marks = await allMarks(tab.page);
        const markAt = (name: string) => marks.filter((mark) => mark.name === name).map((mark) => mark.at);
        const exits = markAt("omikuji:stick-exit");
        const shown = markAt("omikuji:number-shown");
        expect(exits).toHaveLength(1);
        expect(shown).toHaveLength(1);
        expect(markAt("omikuji:sync-late")).toEqual([]);

        const starts = await tab.page
          .evaluate(() => JSON.parse(sessionStorage.getItem("__starts") ?? "[]") as { when: number; currentTime: number; at: number; latency: number }[])
          .catch(() => []);
        const groups = groupStarts(starts);
        expect(groups.length).toBeGreaterThanOrEqual(2);
        const click = groups[0] ?? Number.NaN;
        const open = groups[groups.length - 1] ?? Number.NaN;
        expect(Math.abs(click - (exits[0] ?? Number.NaN))).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);
        expect(Math.abs(open - (shown[0] ?? Number.NaN))).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);

        const clickMark = markAt("omikuji:click-audible")[0] ?? Number.NaN;
        const openMark = markAt("omikuji:open-audible")[0] ?? Number.NaN;
        expect(Math.abs(clickMark - click)).toBeLessThanOrEqual(10);
        expect(Math.abs(openMark - open)).toBeLessThanOrEqual(10);
      } finally {
        await tab.close();
      }
    });
  }
});

/**
 * AudioContext 덮개다. `outputLatency` 를 고정하고 `getOutputTimestamp()` 를 현재 시각으로 돌려준다.
 * `start(when)` 마다 `when`·`currentTime`·절대 시각을 sessionStorage `__starts` 에 남긴다.
 */
function audioCover(latency: number): string {
  return `(() => {
    const LAT = ${latency};
    const AC = window.AudioContext;
    if (!AC) return;
    const made = [];
    Object.defineProperty(AC.prototype, "outputLatency", { configurable: true, get() { return LAT; } });
    AC.prototype.getOutputTimestamp = function () { return { contextTime: this.currentTime, performanceTime: performance.now() }; };
    const Wrapped = function (...args) { const ctx = new AC(...args); made.push(ctx); return ctx; };
    Wrapped.prototype = AC.prototype;
    window.AudioContext = Wrapped;
    window.__audioResume = () => made.forEach((ctx) => ctx.resume().catch(() => {}));
    const start = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (when, ...rest) {
      try {
        const all = JSON.parse(sessionStorage.getItem("__starts") || "[]");
        all.push({ when: when || 0, currentTime: this.context.currentTime, at: performance.timeOrigin + performance.now(), latency: LAT });
        sessionStorage.setItem("__starts", JSON.stringify(all));
      } catch (e) {}
      return start.call(this, when, ...rest);
    };
  })();`;
}

/**
 * `start` 기록을 귀에 닿는 절대 시각으로 묶는다(10ms 안은 한 소리). 묶음마다 첫 시각을 이른 차례로 낸다.
 * 귀에 닿는 시각 = 기록 시각 + (max(when, currentTime) − currentTime + outputLatency) × 1000.
 * `when` 으로 묶으면 `start(0)` 으로 바로 부르는 구현의 딸깍·열림이 한 묶음으로 합쳐진다.
 */
function groupStarts(starts: readonly { when: number; currentTime: number; at: number; latency: number }[]): number[] {
  const audible = starts
    .map((start) => start.at + (Math.max(start.when, start.currentTime) - start.currentTime + start.latency) * 1000)
    .sort((a, b) => a - b);
  const groups: number[] = [];
  for (const at of audible) {
    const last = groups[groups.length - 1];
    if (last !== undefined && at - last <= 10) continue;
    groups.push(at);
  }
  return groups;
}

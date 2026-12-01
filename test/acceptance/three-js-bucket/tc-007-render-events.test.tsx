// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 판마다 `omikuji_render` 가 판이 정해질 때 한 번 나가고 `omikuji_draw` 의 `render` 가 마지막 `omikuji_render` 값과 같은지 보는 인수 시험이다.
 * TC-three-js-bucket-007 을 다룬다(oracle: widget, AC-three-js-bucket-007, observes: EVT-three-js-bucket-01·02).
 *
 * 「실은 값」 해석: 공통 전송(`send()`)은 모든 이벤트에 문맥 키(`GA4_BASE_PARAMS`: `page_location`·`page_referrer`·`page_title`)를 덧붙인다(ADR-0024).
 * 테스트 계획 글자 그대로 gtag 제어 키 셋만 빼면 (2)(3) 의 키 집합 단언이 어떤 구현에서도 실패한다.
 * 그래서 앞 에픽 svg-css-8-280ms 해석대로 제어 키 셋(`transport_type`·`event_callback`·`event_timeout`)과 공통 문맥 키 셋을 뺀 나머지를 실은 값으로 읽는다(`support/kit.ts` 의 `carried`).
 * 움직임 줄이기·켬은 test-support 에 `stubMatchMedia` 가 없어 앞 증분 도우미 `installMatchMedia` 로 놓는다.
 */

import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  advanceMs,
  clearAllCookies,
  flushMount,
  freshDocument,
  ga4Calls,
  installGtagProbe,
  one,
  renderPanel,
  renderResult,
  replaceSpy,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  resultTargetOf,
  softChecks,
  type GtagCall,
} from "../epic-20261119/support/kit";
import { confirmHold, countKey, firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import {
  advanceToHandover,
  canUseWebGL2Mock,
  carried,
  enter3dContext,
  eventsNamed,
  loadSceneMock,
  panelElement,
  renderSeq,
  resetSceneMocks,
  setOnline,
  setReducedMotion,
  shownBy,
  step,
  useScene,
} from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));
vi.mock("@/components/omikuji/bucket-3d/load", async () => (await import("./support/scene-mocks")).loadModule);
vi.mock("@/components/omikuji/webgl-support", async () => (await import("./support/scene-mocks")).webglModule);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

/** Key(테스트 안 독립 상수, keys.md). */
const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const BUCKET = "ux.epic_20261119_i2.01.bucket";
const STICK = "ux.epic_20261119_i2.01.pulled_stick";
const HOLD = "ux.epic_20261119_i2.01.hold_draw";
/** 값 표(테스트 안 독립 상수). */
const LOAD_TIMEOUT = 4000;
const WARMUP = 600;
const HANDOVER = 200;
const HOLD_MS = 1500;
const FRAME = 16;
const SETTLE = 5000;
const RENDERS = ["webgl", "fallback", "svg_control", "svg_only"];
const DRAW_KEYS = ["grade", "draw_index", "input", "visit", "render"];

type Case = "S1" | "S2" | "S3" | "S4" | "S5";
/** 기대 표(UX-three-js-bucket-01 1절 이벤트 표를 옮긴 독립 상수). */
const EXPECTED: Record<Case, { seq: string[]; draw: string }> = {
  S1: { seq: ["svg_only"], draw: "svg_only" },
  S2: { seq: ["svg_control"], draw: "svg_control" },
  S3: { seq: ["webgl"], draw: "webgl" },
  S4: { seq: ["fallback"], draw: "fallback" },
  S5: { seq: ["webgl", "fallback"], draw: "fallback" },
};

let probe: ReturnType<typeof installGtagProbe> | null = null;

function teardown(): void {
  probe?.restore();
  probe = null;
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetSceneMocks();
  freshDocument();
  clearAllCookies();
  window.sessionStorage.clear();
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
  resetSceneMocks();
});

afterEach(() => {
  teardown();
  vi.unstubAllEnvs();
  resetResizeObserverStub();
});

const renderOf = (): string | null => firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
const shown = (key: string): boolean => shownBy(isBucketShown, firstKey(document, key));

interface Observed {
  kind: Case;
  panelSeq: unknown[];
  calls: GtagCall[];
  loadCalls: number;
  s4: { midRender: string | null; midCanvasShown: boolean; canvasEverShown: boolean; sticksInPull: number[] } | null;
}

async function runCase(kind: Case): Promise<Observed> {
  const { world, server, clock } = openDrawWorld("available-android");
  resetAnalyticsForTest();
  probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST0000" });
  const fake = fakeBucketSceneModule({ fps: 60 });
  if (kind === "S1") {
    setReducedMotion(true);
    setOnline(true);
    canUseWebGL2Mock.mockReset();
    canUseWebGL2Mock.mockReturnValue(true);
    useScene(fake);
    seedRenderArm("webgl");
  } else {
    enter3dContext(fake, (arm) => seedRenderArm(arm), kind === "S2" ? "svg_control" : "webgl");
  }
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const calls = (): GtagCall[] => (probe === null ? [] : ga4Calls(probe));

  let s4: Observed["s4"] = null;
  if (kind === "S3" || kind === "S5") {
    await advanceToHandover(renderOf, { frame: FRAME, limitMs: LOAD_TIMEOUT - FRAME, handoverMs: HANDOVER });
    if (kind === "S5") {
      fake.scenes[0]?.loseContext();
      await step(FRAME);
    }
  }
  panel.rerender(await panelElement(3));
  await flushMount();

  const replaceBefore = replaceSpy.mock.calls.length;
  if (kind === "S4") {
    const button = one(panel.container, HOLD, "꾹 눌러서 뽑기 버튼");
    fireEvent.pointerDown(button);
    const midAt = WARMUP + HANDOVER + 10 * FRAME;
    let elapsed = 0;
    let canvasEverShown = shown(CANVAS);
    while (elapsed < midAt) {
      await step(FRAME);
      elapsed += FRAME;
      canvasEverShown ||= shown(CANVAS);
    }
    const midRender = renderOf();
    const midCanvasShown = shown(CANVAS);
    const sticksInPull: number[] = [];
    while (elapsed < HOLD_MS + 400 && !clock.issued()) {
      await step(FRAME);
      elapsed += FRAME;
      canvasEverShown ||= shown(CANVAS);
    }
    fireEvent.pointerUp(button);
    for (let t = 0; t < SETTLE && replaceSpy.mock.calls.length === replaceBefore; t += FRAME) {
      await step(FRAME);
      canvasEverShown ||= shown(CANVAS);
      if (firstKey(document, BUCKET)?.getAttribute("data-stage") === "pull") sticksInPull.push(countKey(document, STICK));
    }
    s4 = { midRender, midCanvasShown, canvasEverShown, sticksInPull };
  } else {
    await confirmHold(panel.container, clock);
  }
  await advanceMs(SETTLE);
  const panelSeq = renderSeq(calls());
  const replaces = replaceSpy.mock.calls.length - replaceBefore;
  const target = replaces === 1 ? resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0])) : null;
  unmountPanel();
  if (target !== null) {
    await renderResult(world, server.token(), target);
    await flushMount();
    await advanceMs(SETTLE);
  }
  return { kind, panelSeq, calls: calls(), loadCalls: loadSceneMock.mock.calls.length, s4 };
}

describe("TC-three-js-bucket-007 omikuji_render 와 omikuji_draw 의 render", () => {
  it("TC-three-js-bucket-007 분석 쿠키에 동의한 문맥에서 webgl·svg_control·svg_only 판과 넘겨받기 전 뽑기·넘겨받은 뒤 물러섬으로 한 번씩 뽑으면 omikuji_render 가 render 하나만 싣고 판이 정해질 때 한 번 나가며 omikuji_draw 가 다섯 키를 싣고 그 render 가 마지막 omikuji_render 값과 같다", async () => {
    // 머리: 독립 상수끼리
    for (const kind of Object.keys(EXPECTED) as Case[]) {
      expect(RENDERS, `머리: ${kind} 기대 draw render 가 RENDERS 안`).toContain(EXPECTED[kind].draw);
      expect(EXPECTED[kind].seq.at(-1), `머리: ${kind} 기대 draw render 가 기대 렌더 열 끝`).toBe(EXPECTED[kind].draw);
    }
    expect(carried({ render: "webgl", page_title: "t", transport_type: "beacon" }), "머리: 실은 값").toEqual({ render: "webgl" });

    const observed: Observed[] = [];
    for (const kind of ["S1", "S2", "S3", "S4", "S5"] as const) {
      observed.push(await runCase(kind));
      teardown();
    }

    const soft = softChecks();
    for (const o of observed) {
      const renders = eventsNamed(o.calls, "omikuji_render");
      const draws = eventsNamed(o.calls, "omikuji_draw");
      soft.check(`(1) ${o.kind}`, () => {
        expect(o.panelSeq, `(1) (${o.kind}) 렌더 열`).toEqual(EXPECTED[o.kind].seq);
        expect(renderSeq(o.calls), `(1) (${o.kind}) 결과 화면까지의 렌더 열`).toEqual(EXPECTED[o.kind].seq);
      });
      soft.check(`(2) ${o.kind}`, () => {
        for (const call of renders) {
          const params = carried(call.params);
          expect(Object.keys(params), `(2) (${o.kind}) omikuji_render 실은 키`).toEqual(["render"]);
          expect(RENDERS, `(2) (${o.kind}) omikuji_render 값`).toContain(params.render);
        }
      });
      soft.check(`(3) ${o.kind}`, () => {
        expect(draws, `(3) (${o.kind}) omikuji_draw 수`).toHaveLength(1);
        const params = carried(draws[0]?.params);
        expect(Object.keys(params).sort(), `(3) (${o.kind}) omikuji_draw 실은 키`).toEqual([...DRAW_KEYS].sort());
        expect(params.render, `(3) (${o.kind}) omikuji_draw render`).toBe(EXPECTED[o.kind].draw);
        expect(params.render, `(3) (${o.kind}) 렌더 열 마지막 값`).toBe(renderSeq(o.calls).at(-1));
      });
      soft.check(`(4) ${o.kind}`, () => {
        const drawAt = o.calls.findIndex((call) => call.command === "event" && call.name === "omikuji_draw");
        const lastRenderAt = o.calls.reduce((at, call, i) => (call.command === "event" && call.name === "omikuji_render" ? i : at), -1);
        expect(drawAt > lastRenderAt && lastRenderAt >= 0, `(4) (${o.kind}) omikuji_draw(${drawAt}) 가 마지막 omikuji_render(${lastRenderAt}) 뒤`).toBe(true);
      });
    }
    const s4 = observed.find((o) => o.kind === "S4")?.s4 ?? null;
    soft.check("(5)", () => {
      expect(s4?.midRender, "(5) S4 중간 data-render").toBe("pending");
      expect(s4?.midCanvasShown, "(5) S4 중간 CANVAS 안 보임").toBe(false);
      expect(s4?.canvasEverShown, "(5) S4 CANVAS 가 한 번도 안 보임").toBe(false);
      expect(s4?.sticksInPull.length ?? 0, "(5) S4 pull 단계를 지났다").toBeGreaterThan(0);
      expect([...new Set(s4?.sticksInPull ?? [])], "(5) S4 pull 단계 STICK 수").toEqual([1]);
    });
    soft.check("(6)", () => {
      expect(observed.find((o) => o.kind === "S1")?.loadCalls, "(6) S1 loadBucketSceneModule 호출 수").toBe(0);
    });
    soft.done();
  });
});

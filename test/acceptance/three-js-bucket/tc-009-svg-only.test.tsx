// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 움직임 줄이기·오프라인·WebGL 없음에서 배정을 미리 넣어도 장면을 불러오지 않고 `omikuji_render` 가 `svg_only` 로 한 번 나가는지 보는 인수 시험이다.
 * TC-three-js-bucket-009 를 다룬다(oracle: widget, AC-three-js-bucket-005, observes: EVT-three-js-bucket-01).
 *
 * 「실은 값」 은 gtag 제어 키와 공통 전송 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지로 읽는다(앞 에픽 svg-css-8-280ms 해석). 이 TC 는 `render` 값만 읽는다.
 * 움직임 줄이기·켬은 test-support 에 `stubMatchMedia` 가 없어 앞 증분 도우미 `installMatchMedia` 로 놓는다.
 */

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
import { confirmHold, firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import { canUseWebGL2Mock, carried, eventsNamed, loadSceneMock, renderSeq, resetSceneMocks, setOnline, setReducedMotion, shownBy, step, useScene } from "./support/kit";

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

/** Key·값 표(테스트 안 독립 상수). */
const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const BUCKET = "ux.epic_20261119_i2.01.bucket";
const ARM_KEY = "omikuji:render-arm";
const LOAD_TIMEOUT = 4000;
const SETTLE = 5000;

type Case = "R" | "O" | "W";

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
  setOnline(true);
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

interface Observed {
  kind: Case;
  render: string | null;
  bucketShown: boolean;
  canvasShown: boolean;
  seq: unknown[];
  loadCalls: number;
  scenes: number;
  arm: string | null;
  draws: GtagCall[] | null;
  seqAfterOffline: unknown[] | null;
}

async function runCase(kind: Case): Promise<Observed> {
  const { world, server, clock } = openDrawWorld("available-android");
  resetAnalyticsForTest();
  probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST0000" });
  const fake = fakeBucketSceneModule({ fps: 60 });
  setReducedMotion(kind === "R");
  setOnline(kind !== "O");
  canUseWebGL2Mock.mockReset();
  canUseWebGL2Mock.mockReturnValue(kind !== "W");
  useScene(fake);
  seedRenderArm("webgl");
  const calls = (): GtagCall[] => (probe === null ? [] : ga4Calls(probe));

  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  await step(LOAD_TIMEOUT + SETTLE);
  const observed: Observed = {
    kind,
    render: firstKey(document, SLOT)?.getAttribute("data-render") ?? null,
    bucketShown: shownBy(isBucketShown, firstKey(document, BUCKET)),
    canvasShown: shownBy(isBucketShown, firstKey(document, CANVAS)),
    seq: renderSeq(calls()),
    loadCalls: loadSceneMock.mock.calls.length,
    scenes: fake.scenes.length,
    arm: window.sessionStorage.getItem(ARM_KEY),
    draws: null,
    seqAfterOffline: null,
  };

  if (kind === "O") {
    server.net = "offline";
    await confirmHold(panel.container, clock);
    await step(SETTLE);
    observed.seqAfterOffline = renderSeq(calls());
    return observed;
  }
  const replaceBefore = replaceSpy.mock.calls.length;
  await confirmHold(panel.container, clock);
  await advanceMs(SETTLE);
  const target = replaceSpy.mock.calls.length - replaceBefore === 1 ? resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0])) : null;
  unmountPanel();
  if (target !== null) {
    await renderResult(world, server.token(), target);
    await flushMount();
  }
  observed.draws = eventsNamed(calls(), "omikuji_draw");
  return observed;
}

describe("TC-three-js-bucket-009 three 를 받지 않는 문맥의 이벤트", () => {
  it("TC-three-js-bucket-009 동의한 문맥에서 움직임 줄이기·오프라인·WebGL 없음으로 뽑기 화면을 열면 배정을 미리 넣어도 장면을 불러오지 않고 omikuji_render 가 svg_only 로 한 번 나가며 그 화면에서 뽑은 omikuji_draw 의 render 도 svg_only 다", async () => {
    // 머리
    expect(carried({ render: "svg_only", page_location: "x", event_callback: "f" }), "머리: 실은 값").toEqual({ render: "svg_only" });

    const observed: Observed[] = [];
    for (const kind of ["R", "O", "W"] as const) {
      observed.push(await runCase(kind));
      teardown();
    }

    const soft = softChecks();
    for (const o of observed) {
      soft.check(`(1) ${o.kind}`, () => {
        expect(o.render, `(1) (${o.kind}) data-render`).toBe("svg_only");
        expect(o.seq, `(1) (${o.kind}) 렌더 열`).toEqual(["svg_only"]);
        expect(o.loadCalls, `(1) (${o.kind}) loadBucketSceneModule 호출 수`).toBe(0);
        expect(o.scenes, `(1) (${o.kind}) 장면 수`).toBe(0);
      });
      soft.check(`(2) ${o.kind}`, () => {
        expect(o.bucketShown, `(2) (${o.kind}) BUCKET 보임`).toBe(true);
        expect(o.canvasShown, `(2) (${o.kind}) CANVAS 안 보임`).toBe(false);
      });
      soft.check(`(3) ${o.kind}`, () => {
        expect(o.arm, `(3) (${o.kind}) sessionStorage 배정`).toBe("webgl");
      });
      if (o.kind !== "O") {
        soft.check(`(4) ${o.kind}`, () => {
          expect(o.draws, `(4) (${o.kind}) omikuji_draw 수`).toHaveLength(1);
          expect(carried(o.draws?.[0]?.params).render, `(4) (${o.kind}) omikuji_draw render`).toBe("svg_only");
        });
      } else {
        soft.check("(5) O", () => {
          expect(o.seqAfterOffline, "(5) (O) 오프라인 응답 뒤 렌더 열").toEqual(["svg_only"]);
        });
      }
    }
    soft.done();
  });
});

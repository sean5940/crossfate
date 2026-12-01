// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 준비 구간 동안 장면이 하한보다 느리게 그려지면 넘겨받지 않고 물러서며 하한을 넘기면 넘겨받는지 보는 인수 시험이다.
 * TC-three-js-bucket-010 을 다룬다(oracle: widget, AC-three-js-bucket-004, observes: EVT-three-js-bucket-01).
 *
 * 경우 둘: (L) `fakeBucketSceneModule({ fps: 12 })`, (H) `fakeBucketSceneModule({ fps: 30 })`. 값은 `WARMUP_FPS`(24) 양쪽이다.
 * 「렌더 열」 은 `omikuji_render` 의 `render` 값이다. 「실은 값」 은 gtag 제어 키와 공통 전송 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지로 읽는다.
 * 움직임 켬은 test-support 에 `stubMatchMedia` 가 없어 앞 증분 도우미 `installMatchMedia` 로 놓는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  clearAllCookies,
  feedShake,
  flush,
  flushMount,
  freshDocument,
  ga4Calls,
  installGtagProbe,
  one,
  press,
  renderPanel,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetWidgetWorld,
  softChecks,
} from "../epic-20261119/support/kit";
import { firstKey, openDrawWorld } from "../svg-css-8-280ms/support/kit";

import { enter3dContext, renderSeq, resetSceneMocks, shownBy, step } from "./support/kit";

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
const SHAKE_START = "ux.epic_20261119_i2.01.shake_start";
const LOAD_TIMEOUT = 4000;
const WARMUP_FPS = 24;
const MIN_SHAKE = 560;
const PULL_FULL = 820;
const FRAME = 16;
const LOW_FPS = 12;
const HIGH_FPS = 30;

type Case = "L" | "H";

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

interface Observed {
  kind: Case;
  settledAt: number | null;
  settledTo: string | null;
  canvasEverShown: boolean;
  bucketShown: boolean;
  seq: unknown[];
  seqAfterShake: unknown[] | null;
}

async function runCase(kind: Case): Promise<Observed> {
  openDrawWorld("available-android");
  resetAnalyticsForTest();
  probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST0000" });
  const fake = fakeBucketSceneModule({ fps: kind === "L" ? LOW_FPS : HIGH_FPS });
  enter3dContext(fake, (arm) => seedRenderArm(arm));
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const renderOf = (): string | null => firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
  const seq = (): unknown[] => (probe === null ? [] : renderSeq(ga4Calls(probe)));

  let elapsed = 0;
  let settledAt: number | null = null;
  let settledTo: string | null = null;
  let canvasEverShown = shownBy(isBucketShown, firstKey(document, CANVAS));
  while (elapsed < LOAD_TIMEOUT - FRAME) {
    await step(FRAME);
    elapsed += FRAME;
    canvasEverShown ||= shownBy(isBucketShown, firstKey(document, CANVAS));
    const value = renderOf();
    if (settledAt === null && value !== null && value !== "pending") {
      settledAt = elapsed;
      settledTo = value;
    }
  }
  const observed: Observed = {
    kind,
    settledAt,
    settledTo,
    canvasEverShown,
    bucketShown: shownBy(isBucketShown, firstKey(document, BUCKET)),
    seq: seq(),
    seqAfterShake: null,
  };
  if (kind === "H") {
    await press(one(panel.container, SHAKE_START, "흔들기 시작 버튼"));
    feedShake(2 * SHAKE_TARGET_BASE);
    await flush(2);
    await step(MIN_SHAKE + PULL_FULL);
    observed.seqAfterShake = seq();
  }
  return observed;
}

describe("TC-three-js-bucket-010 준비 구간 프레임 하한", () => {
  it("TC-three-js-bucket-010 3D 문맥에서 장면이 준비 구간 동안 하한보다 느리게 그려지면 넘겨받지 않고 SVG 판으로 물러서며 하한을 넘기면 넘겨받는다", async () => {
    // 머리: 독립 상수끼리
    expect(LOW_FPS < WARMUP_FPS && WARMUP_FPS < HIGH_FPS, "머리: 12 < WARMUP_FPS < 30").toBe(true);

    const observed: Observed[] = [];
    for (const kind of ["L", "H"] as const) {
      observed.push(await runCase(kind));
      teardown();
    }
    const l = observed.find((o) => o.kind === "L");
    const h = observed.find((o) => o.kind === "H");

    const soft = softChecks();
    soft.check("(1)", () => {
      expect(l?.settledTo, "(1) (L) 처음 pending 밖이 된 값").toBe("fallback");
      expect(l?.settledAt !== null && l?.settledAt !== undefined && l.settledAt < LOAD_TIMEOUT, `(1) (L) 물러선 시각(${String(l?.settledAt)}) < LOAD_TIMEOUT`).toBe(true);
      expect(l?.canvasEverShown, "(1) (L) CANVAS 가 한 번도 안 보임").toBe(false);
      expect(l?.bucketShown, "(1) (L) BUCKET 보임").toBe(true);
      expect(l?.seq, "(1) (L) 렌더 열").toEqual(["fallback"]);
    });
    soft.check("(2)", () => {
      expect(h?.settledTo, "(2) (H) 처음 pending 밖이 된 값").toBe("webgl");
      expect(h?.seq, "(2) (H) 넘겨받은 뒤 렌더 열").toEqual(["webgl"]);
      expect(h?.seqAfterShake, "(2) (H) 움직인 뒤 렌더 열").toEqual(["webgl"]);
    });
    soft.done();
  });
});

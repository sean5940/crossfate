// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 받을 수 있는 문맥의 새 세션에서 three.js 판 배정이 반반으로 갈리고 같은 세션에서는 그대로이며 sessionStorage 에만 남는지 보는 인수 시험이다.
 * TC-three-js-bucket-006 을 다룬다(oracle: widget, AC-three-js-bucket-006).
 *
 * (가)(나) 는 산통 자리(`OmikujiBucketSlot`)만 렌더하고 시험 주입 props(`storage`·`random`·`detectWebGL2`·`online`·`loadScene`)를 넘긴다.
 * (다) 는 패널을 렌더하므로 파일 머리 `vi.mock` 이 `loadBucketSceneModule`·`canUseWebGL2` 자리에 대역을 꽂는다.
 * 시드 난수는 mulberry32, 씨 `20261201` 이다(테스트 안 독립 상수).
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OmikujiBucketSlot } from "@/components/omikuji/OmikujiBucketSlot";
import { fakeBucketSceneModule } from "@/test-support/omikuji";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  PROD_ORIGIN,
  clearAllCookies,
  flushMount,
  freshDocument,
  renderPanel,
  resetAnalyticsDoubles,
  resetWidgetWorld,
  softChecks,
} from "../epic-20261119/support/kit";
import { firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import { canUseWebGL2Mock, memoryStorage, mulberry32, resetSceneMocks, setOnline, setReducedMotion, useScene } from "./support/kit";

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
const ARM_KEY = "omikuji:render-arm";
const SEED = 20261201;
const SESSIONS = 1000;
const MIN_WEBGL = 450;
const MAX_WEBGL = 550;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
  window.localStorage.clear();
  resetSceneMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  resetSceneMocks();
  freshDocument();
  clearAllCookies();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

/** 산통 자리 하나를 렌더해 `data-render` 를 읽고 언마운트한다. */
function renderSlot(storage: Storage, random?: () => number): string | null {
  const view = render(
    React.createElement(OmikujiBucketSlot, {
      stage: "idle",
      motion: "full",
      shakeAngleDeg: 0,
      gauge: 0,
      holding: false,
      pulledGrade: null,
      storage,
      ...(random === undefined ? {} : { random }),
      detectWebGL2: () => true,
      online: () => true,
      loadScene: () => new Promise(() => {}),
    }),
  );
  const value = view.container.querySelector(`[data-ux-key="${SLOT}"]`)?.getAttribute("data-render") ?? null;
  view.unmount();
  return value;
}

function storageText(storage: Storage): string {
  const out: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i) ?? "";
    out.push(key, storage.getItem(key) ?? "");
  }
  return out.join("\n");
}

describe("TC-three-js-bucket-006 판 배정", () => {
  it("TC-three-js-bucket-006 받을 수 있는 문맥의 새 세션 1,000개에서 three.js 판 배정이 450~550개이고 같은 세션에서 다시 열면 같은 판이며 배정은 sessionStorage 에만 있다", async () => {
    // 머리
    const probeStorage = memoryStorage();
    probeStorage.setItem("a", "1");
    expect(probeStorage.getItem("a"), "머리: 새 저장소 getItem").toBe("1");
    expect(probeStorage.length, "머리: 새 저장소 length").toBe(1);

    // (가)
    const rng = mulberry32(SEED);
    const firsts: (string | null)[] = [];
    const firstRenders: (string | null)[] = [];
    const mismatchedRender: string[] = [];
    const notSame: string[] = [];
    for (let i = 0; i < SESSIONS; i += 1) {
      const s = memoryStorage();
      const r1 = renderSlot(s, rng);
      const v1 = s.getItem(ARM_KEY);
      firsts.push(v1);
      firstRenders.push(r1);
      const expectedRender = v1 === "svg_control" ? "svg_control" : v1 === "webgl" ? "pending" : "(배정 없음)";
      if (r1 !== expectedRender) mismatchedRender.push(`${i}:${String(v1)}:${String(r1)}`);
      const r2 = renderSlot(s, rng);
      const v2 = s.getItem(ARM_KEY);
      if (v2 !== v1 || r2 !== r1) notSame.push(`${i}:${String(v1)}/${String(v2)}:${String(r1)}/${String(r2)}`);
    }
    const webglCount = firsts.filter((v) => v === "webgl").length;
    const outside = firsts.filter((v) => v !== "webgl" && v !== "svg_control");

    // (나)
    const spy = vi.spyOn(Math, "random");
    const low = memoryStorage();
    spy.mockReturnValue(0.49);
    renderSlot(low);
    const high = memoryStorage();
    spy.mockReturnValue(0.5);
    renderSlot(high);
    spy.mockRestore();

    // (다)
    window.sessionStorage.clear();
    window.localStorage.clear();
    clearAllCookies();
    openDrawWorld("available-android");
    setReducedMotion(false);
    setOnline(true);
    canUseWebGL2Mock.mockReset();
    canUseWebGL2Mock.mockReturnValue(true);
    useScene(fakeBucketSceneModule({ neverResolve: true }));
    await renderPanel({ remaining: 3 });
    await flushMount();
    const page1 = firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
    unmountPanel();
    await renderPanel({ remaining: 3 });
    await flushMount();
    const page2 = firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
    unmountPanel();
    const sessionArm = window.sessionStorage.getItem(ARM_KEY);
    const leaked = `${storageText(window.localStorage)}\n${document.cookie}`;
    const leakWords = ["render", "webgl", "svg_control", ARM_KEY].filter((word) => leaked.includes(word));

    const soft = softChecks();
    soft.check("(1)", () => {
      expect(outside.length, `(1) webgl·svg_control 밖 저장 값 수(앞 다섯: ${JSON.stringify(outside.slice(0, 5))})`).toBe(0);
      expect(webglCount >= MIN_WEBGL && webglCount <= MAX_WEBGL, `(1) webgl 수 ${webglCount} 가 ${MIN_WEBGL}~${MAX_WEBGL}`).toBe(true);
    });
    soft.check("(2)", () => {
      expect(mismatchedRender.slice(0, 5), `(2) 저장 값과 렌더 직후 data-render 가 어긋난 세션(${mismatchedRender.length}개, 앞 다섯)`).toEqual([]);
    });
    soft.check("(3)", () => {
      expect(notSame.slice(0, 5), `(3) 다시 렌더에서 저장 값·data-render 가 바뀐 세션(${notSame.length}개, 앞 다섯)`).toEqual([]);
    });
    soft.check("(4)", () => {
      expect(low.getItem(ARM_KEY), "(4) Math.random 0.49").toBe("webgl");
      expect(high.getItem(ARM_KEY), "(4) Math.random 0.5").toBe("svg_control");
    });
    soft.check("(5)", () => {
      expect(page1, "(5) 페이지 첫 렌더 판").not.toBeNull();
      expect(page2, "(5) 두 렌더의 판이 같다").toBe(page1);
      expect(sessionArm, "(5) sessionStorage 배정").not.toBeNull();
      expect(leakWords, "(5) localStorage·쿠키에 나온 배정 글자").toEqual([]);
    });
    soft.done();
  });
});

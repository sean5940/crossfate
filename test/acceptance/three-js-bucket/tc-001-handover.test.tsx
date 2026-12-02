// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * SVG 산통 뒤에 3D 캔버스가 같은 자리를 넘겨받고 흔들어 뽑으면 막대가 하나만 튀어 오르며 결과 등급이 서버 응답과 같은지 보는 인수 시험이다.
 * TC-three-js-bucket-001 을 다룬다(oracle: widget, AC-three-js-bucket-001).
 *
 * 장면은 `fakeBucketSceneModule({ fps: 60 })` 이고 파일 머리 `vi.mock` 이 `loadBucketSceneModule`·`canUseWebGL2` 자리에 대역을 꽂는다.
 * 「3D 문맥」 은 `support/kit.ts` 의 `enter3dContext` 다. 움직임 켬은 `installMatchMedia({ reduceMotion: false })` 로 놓는다.
 * 테스트 계획이 적은 `stubMatchMedia` 는 test-support 에 없어 앞 증분 도우미 `installMatchMedia` 로 같은 문맥을 만든다.
 * 서버 응답 등급 `g` 는 가짜 서버가 발급해 시험 세계 저장소에 넣은 뽑기 행의 `grade` 다. 발급 응답 본문(`DrawResponse`)에는 등급 칸이 없어서다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { OMIKUJI_GRADES } from "@/server/omikuji/grades";
import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import {
  GRADE_NAMES,
  PROD_ORIGIN,
  advanceMs,
  clearAllCookies,
  feedShake,
  flush,
  flushMount,
  freshDocument,
  one,
  press,
  renderPanel,
  renderResult,
  replaceSpy,
  resetAnalyticsDoubles,
  resetWidgetWorld,
  resultTargetOf,
  softChecks,
} from "../epic-20261119/support/kit";
import { countKey, firstKey, openDrawWorld, unmountPanel } from "../svg-css-8-280ms/support/kit";

import { advanceToHandover, enter3dContext, resetSceneMocks, shownBy, step } from "./support/kit";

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

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** Key(테스트 안 독립 상수, keys.md). */
const SLOT = "ux.three_js_bucket.01.bucket_slot";
const CANVAS = "ux.three_js_bucket.01.bucket_3d";
const BUCKET = "ux.epic_20261119_i2.01.bucket";
const STICK = "ux.epic_20261119_i2.01.pulled_stick";
const SHAKE_START = "ux.epic_20261119_i2.01.shake_start";
const GRADE = "ux.epic_20261119_i2.02.grade_name";
/** 값 표(테스트 안 독립 상수). */
const LOAD_TIMEOUT = 4000;
const HANDOVER = 200;
const MIN_SHAKE = 560;
const PULL_RISE = 660;
const FRAME = 16;
const SETTLE = 5000;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
  resetSceneMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  resetSceneMocks();
  freshDocument();
  clearAllCookies();
});

const renderOf = (): string | null => firstKey(document, SLOT)?.getAttribute("data-render") ?? null;
const shown = (key: string): boolean => shownBy(isBucketShown, firstKey(document, key));

describe("TC-three-js-bucket-001 SVG 판 뒤에 3D 통이 넘겨받는다", () => {
  it("TC-three-js-bucket-001 3D 문맥에서 뽑기 화면을 열면 SVG 산통이 먼저 보이고 장면이 준비된 뒤 같은 자리의 캔버스가 넘겨받으며 흔들어 뽑으면 통 위로 튀어 오른 막대가 하나이고 결과 화면 등급이 서버 응답 등급과 같다", async () => {
    // 머리
    const faded = document.createElement("div");
    faded.setAttribute("style", "opacity:0");
    const plain = document.createElement("div");
    document.body.append(faded, plain);
    expect(isBucketShown(faded), "머리: opacity:0 인 div 는 안 보임").toBe(false);
    expect(isBucketShown(plain), "머리: 스타일 없는 div 는 보임").toBe(true);
    faded.remove();
    plain.remove();

    const { world, server } = openDrawWorld("available-android");
    const fake = fakeBucketSceneModule({ fps: 60 });
    enter3dContext(fake, (arm) => seedRenderArm(arm));
    const panel = await renderPanel({ remaining: 3 });
    await flushMount();
    const renders: (string | null)[] = [];

    // (가)
    const slot0 = firstKey(document, SLOT);
    const a = {
      slots: countKey(document, SLOT),
      buckets: countKey(document, BUCKET),
      canvases: countKey(document, CANVAS),
      render: renderOf(),
      bucketShown: shown(BUCKET),
      canvasShown: shown(CANVAS),
      bucketInSlot: slot0 !== null && slot0.contains(firstKey(document, BUCKET)),
      canvasInSlot: firstKey(document, CANVAS) === null || (slot0 !== null && slot0.contains(firstKey(document, CANVAS))),
    };

    // (나)
    const reachedAt = await advanceToHandover(renderOf, { frame: FRAME, limitMs: LOAD_TIMEOUT - FRAME, handoverMs: HANDOVER });
    renders.push(renderOf());
    const b = {
      render: renderOf(),
      reachedAt,
      canvases: countKey(document, CANVAS),
      canvasShown: shown(CANVAS),
      ariaHidden: firstKey(document, CANVAS)?.getAttribute("aria-hidden") ?? null,
      bucketShown: shown(BUCKET),
      scenes: fake.scenes.length,
    };

    // (다)
    await press(one(panel.container, SHAKE_START, "흔들기 시작 버튼"));
    feedShake(2 * SHAKE_TARGET_BASE);
    await flush(2);
    renders.push(renderOf());
    const c = { pulled: firstKey(document, CANVAS)?.getAttribute("data-pulled") ?? null, sticks: countKey(document, STICK) };

    // (라)
    await step(MIN_SHAKE);
    const stageAtMinShake = firstKey(document, CANVAS)?.getAttribute("data-stage") ?? null;
    await step(PULL_RISE + FRAME);
    renders.push(renderOf());
    const d = {
      stageAtMinShake,
      canvasStage: firstKey(document, CANVAS)?.getAttribute("data-stage") ?? null,
      canvasPulled: firstKey(document, CANVAS)?.getAttribute("data-pulled") ?? null,
      bucketStage: firstKey(document, BUCKET)?.getAttribute("data-stage") ?? null,
      sticks: countKey(document, STICK),
      pulls: (fake.scenes[0]?.calls ?? []).filter((call) => call.name === "settleAndPull"),
    };
    const rows = await world.store.listDrawRows();
    const g = rows.length === 1 ? (rows[0]?.grade ?? null) : null;

    // (마)
    await advanceMs(SETTLE);
    renders.push(renderOf());
    const target = replaceSpy.mock.calls.length === 1 ? resultTargetOf(String(replaceSpy.mock.calls[0]?.[0])) : null;
    unmountPanel();
    let gradeText: string | null = null;
    if (target !== null) {
      await renderResult(world, server.token(), target);
      await flushMount();
      gradeText = firstKey(document, GRADE)?.textContent ?? null;
    }

    const soft = softChecks();
    soft.check("(1)", () => {
      expect(a.slots, "(1) SLOT 수").toBe(1);
      expect(a.buckets, "(1) BUCKET 수").toBe(1);
      expect(a.render, "(1) 렌더 직후 data-render").toBe("pending");
      expect(a.bucketShown, "(1) BUCKET 보임").toBe(true);
      expect(a.canvasShown, "(1) CANVAS 안 보임").toBe(false);
      expect(a.bucketInSlot, "(1) BUCKET 이 SLOT 자손").toBe(true);
      expect(a.canvasInSlot, "(1) CANVAS(있으면)가 SLOT 자손").toBe(true);
    });
    soft.check("(2)", () => {
      expect(b.render, "(2) 넘겨받은 뒤 data-render").toBe("webgl");
      expect(b.reachedAt !== null && b.reachedAt < LOAD_TIMEOUT, `(2) webgl 이 된 시각(${String(b.reachedAt)}) < LOAD_TIMEOUT`).toBe(true);
      expect(b.canvases, "(2) CANVAS 수").toBe(1);
      expect(b.canvasShown, "(2) CANVAS 보임").toBe(true);
      expect(b.ariaHidden, "(2) CANVAS aria-hidden").toBe("true");
      expect(b.bucketShown, "(2) BUCKET 안 보임").toBe(false);
      expect(b.scenes, "(2) 장면 수").toBe(1);
    });
    soft.check("(3)", () => {
      expect(c.pulled, "(3) 확정 직후 data-pulled").toBe("0");
    });
    soft.check("(4)", () => {
      expect(d.stageAtMinShake, "(4) MIN_SHAKE 뒤 CANVAS data-stage").toBe("pull");
      expect(d.canvasStage, "(4) CANVAS data-stage").toBe("pull");
      expect(d.canvasStage, "(4) CANVAS 와 BUCKET 의 data-stage").toBe(d.bucketStage);
      expect(d.canvasPulled, "(4) data-pulled").toBe("1");
      expect(d.sticks, "(4) SVG 막대 수").toBe(0);
      expect(d.pulls, "(4) settleAndPull 호출 수").toHaveLength(1);
      expect(g, "(4) 서버 응답 등급").not.toBeNull();
      expect(d.pulls[0]?.args, "(4) settleAndPull 인자").toEqual([OMIKUJI_GRADES.indexOf(g as (typeof OMIKUJI_GRADES)[number])]);
    });
    soft.check("(5)", () => {
      expect(target, "(5) 결과 경로로 한 번 이동").not.toBeNull();
      expect(gradeText ?? "", "(5) GRADE 글자").toContain(GRADE_NAMES[(g ?? "daeun") as keyof typeof GRADE_NAMES]);
      expect(g, "(5) 서버 응답 등급").not.toBeNull();
    });
    soft.check("(6)", () => {
      expect(renders, "(6) 흐름 내내 data-render").toEqual(["webgl", "webgl", "webgl", "webgl"]);
    });
    soft.done();
  });
});

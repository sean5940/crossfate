// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * ADR-0057 6절이 정한 새 공개 이름이 모두 있는지 확인한다(선례 `adr-0056-exports.test.ts`).
 * 「실제」 는 몸체가 있는 심볼이고 「스텁」 은 꼴만 있는 심볼이며 「타입」 은 값이 없는 타입 이름이다.
 * 스텁 함수의 반환값은 여기서 단언하지 않는다. 동작은 뒤 task 의 시험과 인수 시험이 본다.
 * `bucket-3d/scene.ts` 는 three 를 불러오므로 이 시험에서 import 하지 않고 export 줄만 본다.
 * 시험 도움 셋(`fakeBucketSceneModule`·`isBucketShown`·`seedRenderArm`)은 인수 시험이 쓰므로 성질까지 본다.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

// 시험 도움 모듈(`@/test-support/omikuji`)이 `sqliteD1` 을 import 한다. jsdom 에서는 그 모듈이 불러오는 순간 던지므로 대체한다.
vi.mock("@/lib/__tests__/sqliteD1", () => ({
  sqliteD1: () => {
    throw new Error("이 시험은 sqliteD1 을 쓰지 않는다");
  },
}));

import { loadBucketSceneModule } from "../../components/omikuji/bucket-3d/load";
import { BUCKET_3D_COLORS } from "../../components/omikuji/bucket-3d/palette";
import {
  STICKS_ROLL,
  STICK_COUNT,
  liveStickPose,
  pulledStickIndex,
  shakeStickPose,
  stickPullOffsetPx,
  type StickPose,
} from "../../components/omikuji/bucket-3d/sticks-roll";
import { OmikujiBucketSlot } from "../../components/omikuji/OmikujiBucketSlot";
// ADR-0069(epic-20261220 TASK-0a)가 `OMIKUJI_RENDERS`·`renderEligibility` 를 새 값으로 바꿨다.
// ADR-0057 의 네 판 이름은 `LEGACY_OMIKUJI_RENDERS` 로 남아 지금 화면이 쓴다. 이 시험은 그 이름으로 옛 값을 본다.
import {
  LEGACY_OMIKUJI_RENDERS as OMIKUJI_RENDERS,
  RENDER_ARM_KEY,
  RENDER_LIMITS,
  canHandover,
  initialRenderState,
  isSlow,
  meanFps,
  pickRenderArm,
  renderEligibility,
  renderStep,
  type LegacyOmikujiRender as OmikujiRender,
  type RenderArm,
  type RenderState,
  type SlotRender,
} from "../../components/omikuji/render-variant";
import { canUseWebGL2 } from "../../components/omikuji/webgl-support";
import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";
import { fakeBucketSceneModule, isBucketShown, seedRenderArm } from "@/test-support/omikuji";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

type Status = "실제" | "스텁" | "타입";

/** ADR-0057 6절 새 심볼과 TASK-0a 상태다(`context/TASK-0a.md` 4절 표). */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/components/omikuji/render-variant.ts",
    [
      ["LEGACY_OMIKUJI_RENDERS", "실제"],
      ["LegacyOmikujiRender", "타입"],
      ["SlotRender", "타입"],
      ["RenderArm", "타입"],
      ["RENDER_ARM_KEY", "실제"],
      ["RENDER_LIMITS", "실제"],
      ["renderEligibility", "스텁"],
      ["pickRenderArm", "스텁"],
      ["FallbackReason", "타입"],
      ["RenderEvent", "타입"],
      ["RenderState", "타입"],
      ["initialRenderState", "실제"],
      ["renderStep", "스텁"],
      ["canHandover", "스텁"],
      ["meanFps", "스텁"],
      ["isSlow", "스텁"],
    ],
  ],
  ["apps/web/components/omikuji/webgl-support.ts", [["canUseWebGL2", "스텁"]]],
  [
    "apps/web/components/omikuji/bucket-3d/sticks-roll.ts",
    [
      ["STICK_COUNT", "실제"],
      ["STICKS_ROLL", "실제"],
      ["StickPose", "타입"],
      ["liveStickPose", "스텁"],
      ["shakeStickPose", "스텁"],
      ["pulledStickIndex", "스텁"],
      ["stickPullOffsetPx", "스텁"],
    ],
  ],
  ["apps/web/components/omikuji/bucket-3d/palette.ts", [["BUCKET_3D_COLORS", "실제"]]],
  [
    "apps/web/components/omikuji/bucket-3d/scene.ts",
    [
      ["BucketScene", "타입"],
      ["createBucketScene", "스텁"],
    ],
  ],
  [
    "apps/web/components/omikuji/bucket-3d/load.ts",
    [
      ["BucketSceneModule", "타입"],
      ["loadBucketSceneModule", "실제"],
    ],
  ],
  [
    "apps/web/components/omikuji/OmikujiBucketSlot.tsx",
    [
      ["BucketSlotHandle", "타입"],
      ["OmikujiBucketSlotProps", "타입"],
      ["OmikujiBucketSlot", "스텁"],
    ],
  ],
  [
    "apps/web/test-support/omikuji.ts",
    [
      ["fakeBucketSceneModule", "실제"],
      ["FakeBucketScene", "타입"],
      ["isBucketShown", "실제"],
      ["seedRenderArm", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|class|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

function readRepo(file: string): string {
  return readFileSync(join(REPO_ROOT, file), "utf8");
}

describe("ADR-0057 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readRepo(file);
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("슬롯은 클라이언트 컴포넌트다", () => {
    expect(readRepo("apps/web/components/omikuji/OmikujiBucketSlot.tsx").trimStart().startsWith('"use client"')).toBe(true);
  });

  it("함수 이름들이 함수다", () => {
    for (const fn of [
      renderEligibility,
      pickRenderArm,
      initialRenderState,
      renderStep,
      canHandover,
      meanFps,
      isSlow,
      canUseWebGL2,
      liveStickPose,
      shakeStickPose,
      pulledStickIndex,
      stickPullOffsetPx,
      loadBucketSceneModule,
      fakeBucketSceneModule,
      isBucketShown,
      seedRenderArm,
    ]) {
      expect(typeof fn).toBe("function");
    }
    // forwardRef 컴포넌트는 함수가 아니라 객체다.
    expect(typeof OmikujiBucketSlot).toBe("object");
  });

  it("시그니처가 6절과 같다", () => {
    expectTypeOf<OmikujiRender>().toEqualTypeOf<"webgl" | "fallback" | "svg_control" | "svg_only">();
    expectTypeOf<SlotRender>().toEqualTypeOf<"pending" | OmikujiRender>();
    expectTypeOf<RenderArm>().toEqualTypeOf<"webgl" | "svg_control">();
    // ADR-0069 6절이 반환을 'webgl'|'svg_only' 로 바꿨다.
    expectTypeOf(renderEligibility).returns.toEqualTypeOf<"webgl" | "svg_only">();
    expectTypeOf(pickRenderArm).returns.toEqualTypeOf<RenderArm | null>();
    expectTypeOf(initialRenderState).returns.toEqualTypeOf<RenderState>();
    expectTypeOf(renderStep).returns.toEqualTypeOf<{ state: RenderState; emit: OmikujiRender | null; stopLoading: boolean }>();
    expectTypeOf(meanFps).parameters.toEqualTypeOf<[readonly number[]]>();
    expectTypeOf(isSlow).parameters.toEqualTypeOf<[readonly number[], number, number, number]>();
    expectTypeOf(liveStickPose).returns.toEqualTypeOf<StickPose>();
    expectTypeOf(canUseWebGL2).parameters.toEqualTypeOf<[(Document | undefined)?, (Window | undefined)?]>();
    expectTypeOf<"omikuji_render">().toMatchTypeOf<AnalyticsEventName>();
    expectTypeOf<AnalyticsEventParamMap["omikuji_render"]>().toEqualTypeOf<{ render: OmikujiRender }>();
  });
});

describe("ADR-0057 실제 상수의 값", () => {
  it("판 이름·배정 키·한도가 6절 값과 같다", () => {
    expect(OMIKUJI_RENDERS).toEqual(["webgl", "fallback", "svg_control", "svg_only"]);
    expect(RENDER_ARM_KEY).toBe("omikuji:render-arm");
    // ADR-0069 의 camelCase 키가 함께 있다(그 값은 adr-0069-exports 시험이 본다).
    expect(RENDER_LIMITS).toMatchObject({
      LOAD_TIMEOUT_MS: 4000,
      WARMUP_MS: 600,
      WARMUP_MIN_FPS: 24,
      RUNNING_WINDOW_MS: 2000,
      RUNNING_MIN_FPS: 20,
      MAX_PIXEL_RATIO: 2,
      HANDOVER_MS: 200,
    });
  });

  it("초기 판 상태는 pending 이다", () => {
    expect(initialRenderState()).toEqual({ render: "pending", arm: null, sceneReady: false, frozen: false });
  });

  it("막대 상수가 6절 값과 같다", () => {
    expect(STICK_COUNT).toBe(7);
    expect(STICKS_ROLL.LAG_RATIO).toHaveLength(7);
    for (const ratio of STICKS_ROLL.LAG_RATIO) {
      expect(ratio).toBeGreaterThanOrEqual(0.4);
      expect(ratio).toBeLessThanOrEqual(0.8);
    }
    expect({ ...STICKS_ROLL, LAG_RATIO: undefined }).toEqual({
      LAG_RATIO: undefined,
      FOLLOW_MS: 120,
      FLIP_BOUNCE_MAX_PX: 6,
      SHAKE_LEAN_MIN_DEG: -12,
      SHAKE_LEAN_MAX_DEG: 16,
      SHAKE_JUMP_MAX_PX: 14,
      SETTLE_MS: 140,
    });
  });

  it("3D 색은 DESIGN.md 의 다섯 토큰 값이다", () => {
    expect(BUCKET_3D_COLORS).toEqual({ body: "#ffffff", band: "#ece2da", stick: "#f5eee8", stickTip: "#8f3550", shadow: "#2e2530" });
  });
});

describe("시험 도움 isBucketShown", () => {
  it("opacity 가 0 이면 보이지 않는다", () => {
    const el = document.createElement("div");
    el.setAttribute("style", "opacity:0");
    document.body.append(el);
    expect(isBucketShown(el)).toBe(false);
    el.remove();
  });

  it("스타일 없는 div 는 보인다", () => {
    const el = document.createElement("div");
    document.body.append(el);
    expect(isBucketShown(el)).toBe(true);
    el.remove();
  });

  it("visibility hidden 이거나 hidden 속성이 있으면 보이지 않는다", () => {
    const hiddenStyle = document.createElement("div");
    hiddenStyle.style.visibility = "hidden";
    const hiddenAttr = document.createElement("div");
    hiddenAttr.hidden = true;
    document.body.append(hiddenStyle, hiddenAttr);
    expect(isBucketShown(hiddenStyle)).toBe(false);
    expect(isBucketShown(hiddenAttr)).toBe(false);
    hiddenStyle.remove();
    hiddenAttr.remove();
  });
});

describe("시험 도움 seedRenderArm", () => {
  afterEach(() => window.sessionStorage.clear());

  it("기본 저장소는 sessionStorage 다", () => {
    seedRenderArm("webgl");
    expect(window.sessionStorage.getItem("omikuji:render-arm")).toBe("webgl");
    expect(window.localStorage.getItem("omikuji:render-arm")).toBeNull();
  });

  it("넘긴 저장소에 적는다", () => {
    const map = new Map<string, string>();
    const storage = { setItem: (key: string, value: string) => map.set(key, value) } as unknown as Storage;
    seedRenderArm("svg_control", storage);
    expect(map.get(RENDER_ARM_KEY)).toBe("svg_control");
  });
});

describe("시험 도움 fakeBucketSceneModule", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("three 를 import 하지 않는다", () => {
    const source = readRepo("apps/web/test-support/omikuji.ts");
    expect(source).not.toMatch(/from ["']three["']/);
    expect(source).not.toMatch(/import\(["'][^"']*bucket-3d\/scene["']\)/);
  });

  it("failLoad 면 load 가 거부된다", async () => {
    await expect(fakeBucketSceneModule({ failLoad: true }).load()).rejects.toThrow();
  });

  it("neverResolve 면 load 가 풀리지 않는다", async () => {
    vi.useFakeTimers();
    let settled = false;
    void fakeBucketSceneModule({ neverResolve: true })
      .load()
      .then(
        () => (settled = true),
        () => (settled = true),
      );
    await vi.advanceTimersByTimeAsync(10_000);
    expect(settled).toBe(false);
  });

  it("fps 60 장면이 가짜 타이머 1초에 onFrame 을 55~65번 부른다", async () => {
    vi.useFakeTimers();
    const fake = fakeBucketSceneModule({ fps: 60 });
    const mod = await fake.load();
    const scene = mod.createBucketScene(document.createElement("canvas"), { pixelRatio: 1 });
    const frames: number[] = [];
    scene.onFrame((now) => frames.push(now));
    vi.advanceTimersByTime(1000);
    expect(frames.length).toBeGreaterThanOrEqual(55);
    expect(frames.length).toBeLessThanOrEqual(65);
    expect(fake.scenes).toHaveLength(1);
    scene.dispose();
    const after = frames.length;
    vi.advanceTimersByTime(1000);
    expect(frames.length).toBe(after);
  });

  it("loseContext 가 onContextLost 를 부르고 호출이 기록된다", async () => {
    const fake = fakeBucketSceneModule();
    const mod = await fake.load();
    mod.createBucketScene(document.createElement("canvas"), { pixelRatio: 2 });
    const scene = fake.scenes[0];
    if (scene === undefined) throw new Error("장면이 없다");
    // 실제 타이머로 만든 장면이라 단언이 실패해도 interval 이 남지 않게 finally 에서 치운다.
    try {
      const lost = vi.fn();
      scene.onContextLost(lost);
      scene.setLiveTilt(5);
      scene.loseContext();
      expect(lost).toHaveBeenCalledTimes(1);
      expect(scene.calls).toContainEqual({ name: "setLiveTilt", args: [5] });
    } finally {
      scene.dispose();
    }
  });
});

describe("three 정적 import 자리", () => {
  it("scene.ts 가 three 를 이름 import 하고 load.ts 가 import('./scene') 하나만 둔다", () => {
    expect(readRepo("apps/web/components/omikuji/bucket-3d/scene.ts")).toMatch(/^import \{[^}]+\} from "three";$/m);
    const load = readRepo("apps/web/components/omikuji/bucket-3d/load.ts");
    // 타입 자리(`typeof import("./scene")`)는 컴파일 때 지워지므로 세지 않는다.
    expect(load.match(/(?<!typeof )import\("\.\/scene"\)/g)).toHaveLength(1);
    expect(load).not.toMatch(/^import [^t].*["']\.\/scene["']/m);
  });

  it("webgl-support.ts 와 sticks-roll.ts 는 three 를 부르지 않는다", () => {
    for (const file of ["apps/web/components/omikuji/webgl-support.ts", "apps/web/components/omikuji/bucket-3d/sticks-roll.ts", "apps/web/components/omikuji/render-variant.ts"]) {
      expect(readRepo(file), file).not.toMatch(/["']three["']/);
    }
  });
});

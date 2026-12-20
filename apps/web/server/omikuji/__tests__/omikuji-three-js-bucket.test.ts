// @vitest-environment node
/**
 * three.js 산통 증분의 필수 게이트 시험 아홉이다 (ADR-0057 6절, CIC-0001 둘째 명령 안에서 돈다).
 * 기대값은 ADR-0057 2.3 표·6절 숫자와 DESIGN.md 를 시험 안에 따로 적은 것이다. 구현 상수를 읽어 기대값을 만들지 않는다.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { BUCKET_3D_COLORS } from "@/components/omikuji/bucket-3d/palette";
import { STICKS_ROLL, liveStickPose, pulledStickIndex, shakeStickPose, stickPullOffsetPx } from "@/components/omikuji/bucket-3d/sticks-roll";
import {
  canHandover,
  initialRenderState,
  isSlow,
  meanFps,
  pickRenderArm,
  renderEligibility,
  renderStep,
  type RenderEvent,
  type RenderState,
} from "@/components/omikuji/render-variant";
import { canUseWebGL2 } from "@/components/omikuji/webgl-support";
import { ANALYTICS_EVENT_PARAMS, sanitizeEventParams } from "@/lib/analytics/events";
import { OMIKUJI_GRADES } from "@/server/omikuji/grades";

import { WEB_ROOT } from "./import-graph";

const ARM_KEY = "omikuji:render-arm";

/** 메모리 안 저장소 대역이다. */
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}

/** 읽기나 쓰기에서 던지는 저장소다. */
function throwingStorage(on: "get" | "set"): Storage {
  const inner = memoryStorage();
  return {
    ...inner,
    get length() {
      return inner.length;
    },
    getItem: (key) => {
      if (on === "get") throw new Error("막힘");
      return inner.getItem(key);
    },
    setItem: (key, value) => {
      if (on === "set") throw new Error("막힘");
      inner.setItem(key, value);
    },
  };
}

/** 시드 난수(mulberry32)다. 1,000번 나눔을 결정적으로 만든다. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PENDING: RenderState = { render: "pending", arm: null, sceneReady: false, frozen: false };
const LOADING: RenderState = { render: "pending", arm: "webgl", sceneReady: false, frozen: false };
const READY: RenderState = { render: "pending", arm: "webgl", sceneReady: true, frozen: false };
const WEBGL: RenderState = { render: "webgl", arm: "webgl", sceneReady: true, frozen: false };

const ALL_EVENTS: readonly RenderEvent[] = [
  { type: "svg_only" },
  { type: "assigned", arm: "webgl" },
  { type: "assigned", arm: "svg_control" },
  { type: "scene_ready", canHandover: true },
  { type: "scene_ready", canHandover: false },
  { type: "handover_allowed" },
  { type: "fail", reason: "load_error" },
  { type: "fail", reason: "timeout" },
  { type: "fail", reason: "low_fps" },
  { type: "fail", reason: "context_lost" },
  { type: "draw_confirmed" },
  { type: "leave" },
];

/** 일정한 간격의 프레임 시각 목록이다. */
function frames(fps: number, fromMs: number, toMs: number): number[] {
  const out: number[] = [];
  const step = 1000 / fps;
  for (let t = fromMs; t <= toMs + 1e-9; t += step) out.push(t);
  return out;
}

/** 소스에서 정적 import·export from 과 동적 import() 의 경로 글을 모은다. 타입만 가져오는 것은 뺀다. */
function moduleRefs(file: string): { staticRefs: string[]; dynamicRefs: string[] } {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const staticRefs: string[] = [];
  const dynamicRefs: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const typeOnly = node.importClause?.isTypeOnly === true;
      const bindings = node.importClause?.namedBindings;
      const allTypeNames =
        bindings !== undefined && ts.isNamedImports(bindings) && node.importClause?.name === undefined && bindings.elements.length > 0 && bindings.elements.every((el) => el.isTypeOnly);
      if (!typeOnly && !allTypeNames) staticRefs.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier) && !node.isTypeOnly) {
      staticRefs.push(node.moduleSpecifier.text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const arg = node.arguments[0];
      if (arg !== undefined && ts.isStringLiteral(arg)) dynamicRefs.push(arg.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { staticRefs, dynamicRefs };
}

/** `@/` 와 상대 경로를 apps/web 안 소스 파일로 푼다. 패키지면 null 이다. */
function resolveRef(fromFile: string, ref: string): string | null {
  const base = ref.startsWith("@/") ? path.join(WEB_ROOT, ref.slice(2)) : ref.startsWith(".") ? path.resolve(path.dirname(fromFile), ref) : null;
  if (base === null) return null;
  for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) {
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {
      // 다음 후보를 본다
    }
  }
  return null;
}

const isThree = (ref: string): boolean => ref === "three" || ref.startsWith("three/");

/** 시작 파일에서 정적 import 만 따라간 닫힘 안에서 three 를 부르는 (파일, 경로) 를 모은다. */
function staticThreeReach(starts: readonly string[]): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const queue = [...starts];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const ref of moduleRefs(file).staticRefs) {
      if (isThree(ref)) found.push(`${path.relative(WEB_ROOT, file)} -> ${ref}`);
      const target = resolveRef(file, ref);
      if (target !== null) queue.push(target);
    }
  }
  return found;
}

/** apps/web 소스 파일 전부다. 시험·node_modules·빌드 결과는 뺀다. */
function webSources(dir: string = WEB_ROOT): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".") || name === "__tests__" || name === "public") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...webSources(full));
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) && !name.endsWith(".d.ts")) out.push(full);
  }
  return out;
}

describe("ADR-0057 게이트", () => {
  it("omikuji render step table", () => {
    const step = (state: RenderState, event: RenderEvent) => renderStep(state, event);
    expect(initialRenderState()).toEqual(PENDING);
    // 판을 받을 수 없는 페이지 보기와 SVG 대조 집단은 연 직후 정해진다.
    expect(step(PENDING, { type: "svg_only" })).toEqual({ state: { ...PENDING, render: "svg_only" }, emit: "svg_only", stopLoading: false });
    expect(step(PENDING, { type: "assigned", arm: "svg_control" })).toEqual({
      state: { ...PENDING, render: "svg_control", arm: "svg_control" },
      emit: "svg_control",
      stopLoading: false,
    });
    // three.js 배정은 불러오기를 시작할 뿐 아직 내보내지 않는다.
    expect(step(PENDING, { type: "assigned", arm: "webgl" })).toEqual({ state: LOADING, emit: null, stopLoading: false });
    // 장면이 준비되면 넘겨받기 조건에 따라 바로 넘기거나 준비됨으로 기다린다.
    expect(step(LOADING, { type: "scene_ready", canHandover: true })).toEqual({ state: WEBGL, emit: "webgl", stopLoading: false });
    expect(step(LOADING, { type: "scene_ready", canHandover: false })).toEqual({ state: READY, emit: null, stopLoading: false });
    expect(step(READY, { type: "handover_allowed" })).toEqual({ state: WEBGL, emit: "webgl", stopLoading: false });
    // 준비 전 넘겨받기 허락은 아무것도 바꾸지 않는다.
    expect(step(LOADING, { type: "handover_allowed" })).toEqual({ state: LOADING, emit: null, stopLoading: false });
    // 넘겨받기 전 실패·뽑기 확정·떠남은 fallback 으로 정하고 불러오기를 멈춘다.
    for (const from of [LOADING, READY]) {
      for (const event of [
        { type: "fail", reason: "load_error" },
        { type: "fail", reason: "timeout" },
        { type: "fail", reason: "low_fps" },
        { type: "fail", reason: "context_lost" },
        { type: "draw_confirmed" },
        { type: "leave" },
      ] as const) {
        expect(step(from, event), `${from.sceneReady ? "준비됨" : "불러오는 중"} + ${event.type}`).toEqual({
          state: { ...from, render: "fallback" },
          emit: "fallback",
          stopLoading: true,
        });
      }
    }
    // 넘겨받은 뒤: 실패면 fallback 을 한 번 더 내고 뽑기 확정은 webgl 을 지킨다.
    expect(step(WEBGL, { type: "fail", reason: "context_lost" })).toEqual({ state: { ...WEBGL, render: "fallback" }, emit: "fallback", stopLoading: false });
    expect(step(WEBGL, { type: "fail", reason: "low_fps" })).toEqual({ state: { ...WEBGL, render: "fallback" }, emit: "fallback", stopLoading: false });
    expect(step(WEBGL, { type: "draw_confirmed" })).toEqual({ state: WEBGL, emit: null, stopLoading: false });
    expect(step(WEBGL, { type: "leave" })).toEqual({ state: WEBGL, emit: null, stopLoading: false });
    // 정해진 판(fallback·svg_control·svg_only)은 어떤 사건에도 그대로다.
    for (const render of ["fallback", "svg_control", "svg_only"] as const) {
      const settled: RenderState = { ...LOADING, render };
      for (const event of ALL_EVENTS) expect(step(settled, event), `${render} + ${event.type}`).toEqual({ state: settled, emit: null, stopLoading: false });
    }
    // freeze 뒤에는 실패가 와도 판을 바꾸지 않는다.
    for (const from of [PENDING, LOADING, READY, WEBGL]) {
      const frozen = step(from, { type: "freeze" });
      expect(frozen).toEqual({ state: { ...from, frozen: true }, emit: null, stopLoading: false });
      for (const event of ALL_EVENTS) expect(step(frozen.state, event), `freeze 뒤 ${event.type}`).toEqual({ state: frozen.state, emit: null, stopLoading: false });
    }
    // 넘겨받기 조건: idle·게이지 0·누르지 않음이 모두 맞을 때만 참이다.
    expect(canHandover({ stage: "idle", gauge: 0, holding: false })).toBe(true);
    expect(canHandover({ stage: "idle", gauge: 1, holding: false })).toBe(false);
    expect(canHandover({ stage: "idle", gauge: 0, holding: true })).toBe(false);
    for (const stage of ["shake", "pull", "done"] as const) expect(canHandover({ stage, gauge: 0, holding: false })).toBe(false);
  });

  it("omikuji render eligibility and arm", () => {
    // 여덟 조합 가운데 셋 모두 맞는 하나만 받을 수 있다. 받을 수 있으면 ADR-0069 6절대로 "webgl" 이다.
    for (const reducedMotion of [false, true]) {
      for (const online of [false, true]) {
        for (const webgl2 of [false, true]) {
          const expected = !reducedMotion && online && webgl2 ? "webgl" : "svg_only";
          expect(renderEligibility({ reducedMotion, online, webgl2 }), JSON.stringify({ reducedMotion, online, webgl2 })).toBe(expected);
        }
      }
    }
    // 저장된 값은 그대로 쓰고 난수를 부르지 않는다.
    for (const arm of ["webgl", "svg_control"] as const) {
      const kept = memoryStorage();
      kept.setItem(ARM_KEY, arm);
      let calls = 0;
      expect(pickRenderArm(kept, () => (calls += 1, 0.9))).toBe(arm);
      expect(calls).toBe(0);
      expect(kept.getItem(ARM_KEY)).toBe(arm);
    }
    // 틀린 값은 덮어쓴다.
    const wrong = memoryStorage();
    wrong.setItem(ARM_KEY, "fallback");
    expect(pickRenderArm(wrong, () => 0.1)).toBe("webgl");
    expect(wrong.getItem(ARM_KEY)).toBe("webgl");
    // 경계: 0.49 는 webgl, 0.5 는 svg_control. 저장소에 적는다.
    const low = memoryStorage();
    const high = memoryStorage();
    expect(pickRenderArm(low, () => 0.49)).toBe("webgl");
    expect(pickRenderArm(high, () => 0.5)).toBe("svg_control");
    expect([low.getItem(ARM_KEY), high.getItem(ARM_KEY)]).toEqual(["webgl", "svg_control"]);
    // 저장소가 없거나 예외면 null 이다.
    expect(pickRenderArm(null, () => 0.1)).toBeNull();
    expect(pickRenderArm(undefined, () => 0.1)).toBeNull();
    expect(pickRenderArm(throwingStorage("get"), () => 0.1)).toBeNull();
    expect(pickRenderArm(throwingStorage("set"), () => 0.1)).toBeNull();
    // 배정 값은 이 키 하나에만 남는다.
    const only = memoryStorage();
    pickRenderArm(only, () => 0.7);
    expect([only.length, only.key(0)]).toEqual([1, ARM_KEY]);
  });

  it("omikuji render arm split", () => {
    const random = mulberry32(20261201);
    let webgl = 0;
    for (let i = 0; i < 1000; i += 1) {
      const arm = pickRenderArm(memoryStorage(), random);
      expect(arm === "webgl" || arm === "svg_control").toBe(true);
      if (arm === "webgl") webgl += 1;
    }
    expect(webgl).toBeGreaterThanOrEqual(450);
    expect(webgl).toBeLessThanOrEqual(550);
  });

  it("omikuji render fps limits", () => {
    expect(meanFps([])).toBe(0);
    expect(meanFps([100])).toBe(0);
    expect(meanFps([0, 50, 100])).toBe(20);
    expect(meanFps(frames(24, 0, 600))).toBeCloseTo(24, 6);
    // 준비 구간 하한 24: 24fps 는 미달이 아니고 23fps 는 미달이다.
    expect(meanFps(frames(24, 0, 600)) < 24 - 1e-9).toBe(false);
    expect(meanFps(frames(23, 0, 600)) < 24).toBe(true);
    // 창이 덜 찼으면 느리다고 하지 않는다.
    expect(isSlow(frames(5, 500, 2000), 2000, 2000, 20)).toBe(false);
    expect(isSlow([], 5000, 2000, 20)).toBe(false);
    // 창이 차면 창 안 프레임 수로 본다. 20fps 는 하한 그대로, 19fps 는 미달이다.
    expect(isSlow(frames(20, 0, 3000), 3000, 2000, 20)).toBe(false);
    expect(isSlow(frames(19, 0, 3000), 3000, 2000, 20)).toBe(true);
    expect(isSlow(frames(60, 0, 3000), 3000, 2000, 20)).toBe(false);
    // 창 밖 옛 프레임은 세지 않는다: 앞 1초만 빨랐고 그 뒤 2초가 느리면 느리다.
    expect(isSlow([...frames(60, 0, 1000), ...frames(10, 1100, 3000)], 3000, 2000, 20)).toBe(true);
  });

  it("omikuji sticks roll poses", () => {
    expect(STICKS_ROLL.LAG_RATIO).toHaveLength(7);
    for (let index = 0; index < 7; index += 1) {
      for (let elapsed = 0; elapsed <= 2000; elapsed += 7) {
        const pose = shakeStickPose(index, elapsed);
        expect(pose.leanDeg).toBeGreaterThanOrEqual(-12);
        expect(pose.leanDeg).toBeLessThanOrEqual(16);
        expect(pose.liftPx).toBeGreaterThanOrEqual(0);
        expect(pose.liftPx).toBeLessThanOrEqual(14);
      }
      // 280ms 주기다.
      expect(shakeStickPose(index, 300).leanDeg).toBeCloseTo(shakeStickPose(index, 20).leanDeg, 6);
      // 통이 기운 반대쪽으로 눕고 크기는 0.4~0.8 배 안이다.
      for (const tilt of [-14, -3, 3, 14]) {
        const pose = liveStickPose(index, tilt);
        expect(Math.sign(pose.leanDeg)).toBe(-Math.sign(tilt));
        expect(Math.abs(pose.leanDeg)).toBeGreaterThanOrEqual(0.4 * Math.abs(tilt) - 1e-9);
        expect(Math.abs(pose.leanDeg)).toBeLessThanOrEqual(0.8 * Math.abs(tilt) + 1e-9);
        expect(pose.liftPx).toBeGreaterThanOrEqual(0);
        expect(pose.liftPx).toBeLessThanOrEqual(6);
      }
      expect(liveStickPose(index, 0)).toEqual({ leanDeg: 0, liftPx: 0 });
    }
    // 막대마다 위상이 달라 같은 시각에 모두 같은 자세가 아니다.
    expect(new Set([0, 1, 2, 3, 4, 5, 6].map((index) => shakeStickPose(index, 100).leanDeg.toFixed(3))).size).toBeGreaterThan(1);
    // 등급 일곱이 서로 다른 0~6 이다.
    const indexes = OMIKUJI_GRADES.map((grade) => pulledStickIndex(grade));
    expect([...indexes].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    // 막대 궤적: 0 → 18(140ms) → 멈춤(200ms) → 58 → 52(660ms 이상).
    expect(stickPullOffsetPx(0)).toBe(0);
    expect(stickPullOffsetPx(-10)).toBe(0);
    expect(stickPullOffsetPx(140)).toBeCloseTo(18, 6);
    for (const t of [160, 240, 340]) expect(stickPullOffsetPx(t)).toBeCloseTo(18, 6);
    expect(stickPullOffsetPx(580)).toBeCloseTo(58, 6);
    expect(stickPullOffsetPx(660)).toBe(52);
    expect(stickPullOffsetPx(5000)).toBe(52);
  });

  it("omikuji 3d palette from design tokens", () => {
    // DESIGN.md colors 의 값 출처는 globals.css @theme 이다. 다섯 칸이 각 토큰 값과 같아야 한다.
    const css = readFileSync(path.join(WEB_ROOT, "app/globals.css"), "utf8");
    const token = (name: string): string | null => new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(css)?.[1]?.toLowerCase() ?? null;
    expect(BUCKET_3D_COLORS).toEqual({
      body: token("card"),
      band: token("line"),
      stick: token("ink-soft"),
      stickTip: token("gold-soft"),
      shadow: token("text"),
    });
    // DESIGN.md 사본(brief 4.6)의 값이다.
    expect(Object.values(BUCKET_3D_COLORS)).toEqual(["#ffffff", "#ece2da", "#f5eee8", "#8f3550", "#2e2530"]);
    // 파일 안에 다른 색 리터럴이 없다.
    const source = readFileSync(path.join(WEB_ROOT, "components/omikuji/bucket-3d/palette.ts"), "utf8");
    expect(source.match(/#[0-9a-fA-F]{3,8}\b/g)?.sort()).toEqual(["#2e2530", "#8f3550", "#ece2da", "#f5eee8", "#ffffff"]);
  });

  it("omikuji render event params", () => {
    for (const render of ["webgl", "fallback", "svg_control", "svg_only"] as const) {
      expect(sanitizeEventParams("omikuji_render", { render })).toEqual({ render });
    }
    // 다른 키는 실리지 않는다.
    expect(sanitizeEventParams("omikuji_render", { render: "webgl", fps: "60", reason: "slow" } as never)).toEqual({ render: "webgl" });
    // 허용 값 밖이면 보내지 않는다.
    expect(sanitizeEventParams("omikuji_render", { render: "pending" } as never)).toBeNull();
    expect(ANALYTICS_EVENT_PARAMS.omikuji_render).toEqual(["render"]);
    // omikuji_draw 는 키 다섯이고 render 도 같은 허용 값을 받는다.
    expect([...ANALYTICS_EVENT_PARAMS.omikuji_draw].sort()).toEqual(["draw_index", "grade", "input", "render", "visit"]);
    const draw = { grade: "daeun", draw_index: "1", input: "shake", visit: "first" } as const;
    expect(sanitizeEventParams("omikuji_draw", { ...draw, render: "fallback" })).toEqual({ ...draw, render: "fallback" });
    expect(sanitizeEventParams("omikuji_draw", { ...draw, render: "pending" } as never)).toBeNull();
    expect(sanitizeEventParams("omikuji_draw", draw as never)).toBeNull();
  });

  it("three only behind dynamic import", () => {
    // 첫 화면·뽑기 화면 라우트(페이지·레이아웃)의 정적 import 닫힘에 three 가 없다.
    const routes = ["app/layout.tsx", "app/[locale]/layout.tsx", "app/[locale]/page.tsx", "app/[locale]/omikuji/page.tsx", "app/[locale]/omikuji/layout.tsx"]
      .map((relative) => path.join(WEB_ROOT, relative))
      .filter((file) => {
        try {
          return statSync(file).isFile();
        } catch {
          return false;
        }
      });
    expect(routes.map((file) => path.relative(WEB_ROOT, file))).toEqual(expect.arrayContaining(["app/[locale]/page.tsx", "app/[locale]/omikuji/page.tsx", "app/[locale]/layout.tsx"]));
    expect(staticThreeReach(routes)).toEqual([]);
    // three 를 정적으로 부르는 소스는 scene.ts 하나다.
    const sources = webSources();
    const threeImporters = sources.filter((file) => moduleRefs(file).staticRefs.some(isThree)).map((file) => path.relative(WEB_ROOT, file));
    expect(threeImporters).toEqual(["components/omikuji/bucket-3d/scene.ts"]);
    // scene 모듈을 부르는 곳은 load.ts 의 import() 하나다.
    const sceneFile = path.join(WEB_ROOT, "components/omikuji/bucket-3d/scene.ts");
    const callers: string[] = [];
    for (const file of sources) {
      const refs = moduleRefs(file);
      for (const ref of refs.staticRefs) if (resolveRef(file, ref) === sceneFile) callers.push(`static ${path.relative(WEB_ROOT, file)}`);
      for (const ref of refs.dynamicRefs) if (resolveRef(file, ref) === sceneFile) callers.push(`dynamic ${path.relative(WEB_ROOT, file)}`);
    }
    expect(callers).toEqual(["dynamic components/omikuji/bucket-3d/load.ts"]);
  });

  it("webgl support check without three", () => {
    const canvasDoc = (getContext: () => unknown): Document => ({ createElement: () => ({ getContext }) }) as unknown as Document;
    const withGl2 = { WebGL2RenderingContext: function WebGL2RenderingContext() {} } as unknown as Window;
    const withoutGl2 = {} as unknown as Window;
    expect(canUseWebGL2(canvasDoc(() => ({})), withGl2)).toBe(true);
    expect(canUseWebGL2(canvasDoc(() => ({})), withoutGl2)).toBe(false);
    expect(canUseWebGL2(canvasDoc(() => null), withGl2)).toBe(false);
    expect(
      canUseWebGL2(
        canvasDoc(() => {
          throw new Error("막힘");
        }),
        withGl2,
      ),
    ).toBe(false);
    // getContext 에 webgl2 를 묻는다.
    const asked: unknown[] = [];
    canUseWebGL2(canvasDoc((...args: unknown[]) => (asked.push(...args), {})) as Document, withGl2);
    expect(asked[0]).toBe("webgl2");
    // 판별 파일은 three 를 부르지 않는다.
    const refs = moduleRefs(path.join(WEB_ROOT, "components/omikuji/webgl-support.ts"));
    expect([...refs.staticRefs, ...refs.dynamicRefs].filter(isThree)).toEqual([]);
    // 문서가 없는 곳(서버 렌더)에서는 false 다.
    expect(canUseWebGL2(undefined, undefined)).toBe(false);
  });
});

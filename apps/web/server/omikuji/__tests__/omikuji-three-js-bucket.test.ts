// @vitest-environment node
/**
 * 육각 상자 장면의 필수 게이트 시험이다 (ADR-0069 2.1·2.7·7절, CIC-0001 둘째 명령 안에서 돈다).
 * 앞 증분(ADR-0057)의 원통 장면 시험은 상자 장면으로 바뀌며 걷었다. 판 상태 기계는 `render-variant.test.ts` 가 본다.
 * 기대값은 ADR 글을 시험 안에 따로 적은 것이다. 구현 상수를 읽어 기대값을 만들지 않는다.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { canUseWebGL2, releaseWebGL2Canvas, takeWebGL2Canvas } from "@/components/omikuji/webgl-support";
import { ANALYTICS_EVENT_PARAMS, sanitizeEventParams } from "@/lib/analytics/events";

import { WEB_ROOT } from "./import-graph";

// 웹 소스 전체의 import 를 훑어 CI 에서 3초쯤 걸린다. 느린 실행기에서 기본 한도 5초를 넘긴 적이 있다.
vi.setConfig({ testTimeout: 60_000 });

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

/** 장면 전용 무거운 패키지다. three 와 그 addons·Rapier 를 함께 센다. */
const isHeavy = (ref: string): boolean => ref === "three" || ref.startsWith("three/") || ref.startsWith("@dimforge/");

/** 시작 파일에서 정적 import 만 따라간 닫힘 안에서 무거운 패키지를 부르는 (파일, 경로) 를 모은다. */
function staticHeavyReach(starts: readonly string[]): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const queue = [...starts];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const ref of moduleRefs(file).staticRefs) {
      if (isHeavy(ref)) found.push(`${path.relative(WEB_ROOT, file)} -> ${ref}`);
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

const SCENE = "components/omikuji/box-3d/scene.ts";
const SIMULATION = "components/omikuji/santong-scene.ts";

describe("ADR-0069 상자 장면 게이트", () => {
  it("omikuji render event params", () => {
    for (const render of ["webgl", "fallback", "svg_only"] as const) {
      expect(sanitizeEventParams("omikuji_render", { render })).toEqual({ render });
    }
    // 앞 증분의 대조군 판과 불러오는 중 값은 보내지 않는다.
    expect(sanitizeEventParams("omikuji_render", { render: "svg_control" } as never)).toBeNull();
    expect(sanitizeEventParams("omikuji_render", { render: "pending" } as never)).toBeNull();
    // 다른 키는 실리지 않는다.
    expect(sanitizeEventParams("omikuji_render", { render: "webgl", fps: "60", reason: "slow" } as never)).toEqual({ render: "webgl" });
    expect(ANALYTICS_EVENT_PARAMS.omikuji_render).toEqual(["render"]);
    // 물러서기 이벤트는 매개변수가 없다.
    expect(ANALYTICS_EVENT_PARAMS.omikuji_fallback).toEqual([]);
    expect(sanitizeEventParams("omikuji_fallback", { reason: "low_fps" } as never)).toEqual({});
  });

  it("three and rapier only behind box-3d dynamic import", () => {
    // 첫 화면·뽑기 화면 라우트(페이지·레이아웃)의 정적 import 닫힘에 three·addons·Rapier 가 없다.
    const routes = ["app/layout.tsx", "app/[locale]/layout.tsx", "app/[locale]/page.tsx", "app/[locale]/santong/page.tsx", "app/[locale]/santong/layout.tsx"]
      .map((relative) => path.join(WEB_ROOT, relative))
      .filter((file) => {
        try {
          return statSync(file).isFile();
        } catch {
          return false;
        }
      });
    expect(routes.map((file) => path.relative(WEB_ROOT, file))).toEqual(expect.arrayContaining(["app/[locale]/page.tsx", "app/[locale]/santong/page.tsx", "app/[locale]/layout.tsx"]));
    expect(staticHeavyReach(routes)).toEqual([]);

    // 무거운 패키지를 정적으로 부르는 소스는 산통 장면 하나다.
    // Rapier 는 1.5MB 라 정적으로 부르지 않는다. 장면(통을 그린 뒤)과 뽑기 검사(`simulateDraw`) 두 곳이 동적으로 부른다.
    const sources = webSources();
    const importers = (kind: "staticRefs" | "dynamicRefs"): string[] =>
      sources.filter((file) => moduleRefs(file)[kind].some(isHeavy)).map((file) => path.relative(WEB_ROOT, file));
    expect(importers("staticRefs")).toEqual([SCENE]);
    expect(importers("dynamicRefs")).toEqual([SCENE, SIMULATION]);
    for (const source of [SCENE, SIMULATION]) {
      expect(moduleRefs(path.join(WEB_ROOT, source)).dynamicRefs.filter(isHeavy)).toEqual(["@dimforge/rapier3d-compat"]);
    }

    // 장면이 정적으로 부르는 무거운 경로는 three·GLTFLoader·meshopt 해독기 셋뿐이다(ADR-0069 2.1).
    const sceneRefs = moduleRefs(path.join(WEB_ROOT, SCENE)).staticRefs.filter(isHeavy).sort();
    expect(sceneRefs).toEqual([
      "three",
      "three/examples/jsm/libs/meshopt_decoder.module.js",
      "three/examples/jsm/loaders/GLTFLoader.js",
    ]);

    // 장면 모듈을 부르는 곳은 load.ts 의 import() 하나다.
    const sceneFile = path.join(WEB_ROOT, SCENE);
    const callers: string[] = [];
    for (const file of sources) {
      const refs = moduleRefs(file);
      for (const ref of refs.staticRefs) if (resolveRef(file, ref) === sceneFile) callers.push(`static ${path.relative(WEB_ROOT, file)}`);
      for (const ref of refs.dynamicRefs) if (resolveRef(file, ref) === sceneFile) callers.push(`dynamic ${path.relative(WEB_ROOT, file)}`);
    }
    expect(callers).toEqual(["dynamic components/omikuji/box-3d/load.ts"]);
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
    expect([...refs.staticRefs, ...refs.dynamicRefs].filter(isHeavy)).toEqual([]);
    // 문서가 없는 곳(서버 렌더)에서는 false 다.
    expect(canUseWebGL2(undefined, undefined)).toBe(false);
  });

  describe("판별에 쓴 캔버스", () => {
    const withGl2 = { WebGL2RenderingContext: function WebGL2RenderingContext() {} } as unknown as Window;
    const probe = (gl: unknown) => {
      const canvas = { getContext: () => gl };
      return { canvas, doc: { createElement: () => canvas } as unknown as Document };
    };

    it("장면이 한 번만 이어받는다", () => {
      const { canvas, doc } = probe({});
      canUseWebGL2(doc, withGl2);
      expect(takeWebGL2Canvas()).toBe(canvas);
      expect(takeWebGL2Canvas()).toBeNull();
    });

    it("WebGL2 를 못 쓰면 남기지 않는다", () => {
      canUseWebGL2(probe(null).doc, withGl2);
      expect(takeWebGL2Canvas()).toBeNull();
    });

    it("장면이 이어받지 않았으면 문맥을 돌려주고 이어받은 뒤에는 건드리지 않는다", () => {
      let lost = 0;
      const gl = { getExtension: (name: string) => (name === "WEBGL_lose_context" ? { loseContext: () => (lost += 1) } : null) };
      canUseWebGL2(probe(gl).doc, withGl2);
      releaseWebGL2Canvas();
      expect(lost).toBe(1);
      expect(takeWebGL2Canvas()).toBeNull();

      canUseWebGL2(probe(gl).doc, withGl2);
      takeWebGL2Canvas();
      releaseWebGL2Canvas();
      expect(lost).toBe(1);
    });

    it("장면이 새 캔버스보다 남은 캔버스를 먼저 쓴다", () => {
      expect(readFileSync(path.join(WEB_ROOT, SCENE), "utf8")).toMatch(/takeWebGL2Canvas\(\) \?\? document\.createElement\("canvas"\)/);
    });
  });
});

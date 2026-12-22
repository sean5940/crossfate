import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const WEB = fileURLToPath(new URL("../../..", import.meta.url));
const NEWYEAR_DIRS = ["app/[locale]/newyear", "components/newyear"];

/** 시험을 뺀 신년 화면 소스다. */
function sourcesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : sourcesIn(path);
    return /\.(tsx?|css|mjs)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const SOURCES = NEWYEAR_DIRS.flatMap((dir) => sourcesIn(join(WEB, dir)));

/** 정적·동적 가져오기와 다시 내보내기의 대상이다. 타입만 가져오는 줄은 번들에 남지 않아 뺀다. */
function importsOf(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const statements = code.matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^;"']*?\bfrom\s*)?["']([^"']+)["']/gm);
  const calls = code.matchAll(/\b(?:import|require)\(\s*["']([^"']+)["']/g);
  return [...statements, ...calls].map(([, specifier]) => specifier!);
}

function filesMatching(pattern: RegExp): string[] {
  return SOURCES.filter((path) => pattern.test(readFileSync(path, "utf8"))).map((path) => relative(WEB, path));
}

/** 저장소 안 모듈의 실제 파일이다. 바깥 패키지는 null 이다. */
function resolveLocal(specifier: string, from: string): string | null {
  const base = specifier.startsWith("@/")
    ? join(WEB, specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(dirname(from), specifier)
      : null;
  if (base === null) return null;
  const found = [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find(
    (path) => existsSync(path) && statSync(path).isFile(),
  );
  if (found === undefined) throw new Error(`${from} 가 가져오는 ${specifier} 를 찾지 못했다`);
  return found;
}

/** `entry` 에서 이어지는 가져오기를 끝까지 따라가 바깥 패키지 이름을 모은다. */
function packagesReachedFrom(entry: string): Set<string> {
  const packages = new Set<string>();
  const seen = new Set<string>();
  const queue = [entry];
  for (let path = queue.pop(); path !== undefined; path = queue.pop()) {
    if (seen.has(path)) continue;
    seen.add(path);
    for (const specifier of importsOf(readFileSync(path, "utf8"))) {
      const local = resolveLocal(specifier, path);
      if (local === null) packages.add(specifier);
      else queue.push(local);
    }
  }
  return packages;
}

describe("신년 화면 소스", () => {
  it("두 디렉토리의 소스를 실제로 읽는다", () => {
    const names = SOURCES.map((path) => relative(WEB, path));
    expect(names).toContain("app/[locale]/newyear/layout.tsx");
    expect(names).toContain("components/newyear/fonts.ts");
    expect(names.length).toBeGreaterThan(12);
  });

  it("글꼴을 바깥에서 받지 않는다", () => {
    // 이 저장소의 점검이 같은 글자를 찾으므로 나눠 적는다.
    const hosts = ["googleapis", "gstatic"].map((host) => ["fonts", host].join("\\."));
    expect(filesMatching(new RegExp([["next/font", "google"].join("/"), ...hosts].join("|")))).toEqual([]);
  });

  it("3D 를 가져오지 않는다", () => {
    const three = SOURCES.filter((path) =>
      importsOf(readFileSync(path, "utf8")).some((specifier) => /^(three|@react-three)(\/|$)/.test(specifier)),
    );
    expect(three.map((path) => relative(WEB, path))).toEqual([]);
    expect(filesMatching(/\.glb\b/)).toEqual([]);
  });
});

describe("브라우저에 실리는 그림 이름 모듈", () => {
  it("kit-names 는 요청 문맥에 닿는 모듈을 어디서도 가져오지 않는다", () => {
    const packages = packagesReachedFrom(join(WEB, "server/newyear/kit-names.ts"));
    expect([...packages].filter((name) => /^(next|node:|server-only)/.test(name))).toEqual([]);
    // 같은 따라가기가 kit.ts 에서는 찾아낸다.
    expect(packagesReachedFrom(join(WEB, "server/newyear/kit.ts"))).toContain("next/headers");
  });

  it.each(["KitFigure", "JagaeBand", "JagaeHero", "JogakHeroDay"])("%s 도 요청 문맥에 닿지 않는다", (name) => {
    const packages = packagesReachedFrom(join(WEB, `components/newyear/${name}.tsx`));
    expect([...packages].filter((specifier) => /^(next|node:|server-only)/.test(specifier))).toEqual([]);
  });
});

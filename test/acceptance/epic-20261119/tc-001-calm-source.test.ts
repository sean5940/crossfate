// @vitest-environment node
/**
 * 차분한 뽑기 화면의 소스 검사 인수 시험이다. TC-epic-20261119-001 을 다룬다(oracle: integration).
 * 세 화면의 소스에 고정 폭 클래스와 색 리터럴이 없는지 본다.
 * 세 라우트 틀에 data-calm 표시가 있는지 본다.
 * 클래스 묶음 상수 셋과 calm 반경 토큰이 있는지 본다.
 *
 * 관측 항목 (1)~(5) 는 `it` 하나 안에서 `runSteps` 로 차례로 돈다.
 * 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 앱 소스는 읽기만 한다. import 하는 구현은 클래스 묶음 상수 셋뿐이다.
 */

import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { CALM_OUTLINE, CALM_PRIMARY, CALM_TOGGLE } from "@/components/omikuji/calm";

import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const COMPONENT_DIR = join(REPO_ROOT, "apps/web/components/omikuji");
const ROUTE_DRAW = join(REPO_ROOT, "apps/web/app/[locale]/omikuji/page.tsx");
const ROUTE_RESULT = join(REPO_ROOT, "apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx");
const ROUTE_SHARE = join(REPO_ROOT, "apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx");
const ROUTES = [ROUTE_DRAW, ROUTE_RESULT, ROUTE_SHARE];

/** 테마 파일 후보다. Tailwind 4 는 설정 파일 없이 `globals.css` 의 `@theme` 에 토큰을 둔다. */
const THEME_CANDIDATES = [
  ...["ts", "js", "mjs", "cjs"].map((ext) => join(REPO_ROOT, `apps/web/tailwind.config.${ext}`)),
  join(REPO_ROOT, "apps/web/app/globals.css"),
];

const FIXED_WIDTH = /\bw-\[[0-9.]+px\]|\bmin-w-\[[0-9.]+px\]|\bmax-w-\[[0-9.]+px\]/;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;
const ROUNDED_FULL = /\brounded-full\b/;

/** 컴포넌트 폴더의 `.ts`·`.tsx` 정규 파일 경로다. `__tests__` 폴더와 `ux-key.ts` 는 뺀다. */
function componentFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.isDirectory()) {
      if (name !== "__tests__") found.push(...componentFiles(path));
    } else if (stat.isFile() && /\.(ts|tsx)$/.test(name) && name !== "ux-key.ts") {
      found.push(path);
    }
  }
  return found;
}

/** 블록 주석과 줄 주석을 뺀다. 문자열 안의 `//`(주소)는 앞이 `:` 라서 남긴다. */
function stripComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, "$1"))
    .join("\n");
}

function read(path: string): string {
  return readFileSync(path, "utf8");
}

function rel(path: string): string {
  return relative(REPO_ROOT, path);
}

/** 정규식이 일치하는 파일의 저장소 상대 경로 목록이다. */
function filesMatching(files: readonly string[], pattern: RegExp, strip: boolean): string[] {
  return files.filter((path) => pattern.test(strip ? stripComments(read(path)) : read(path))).map(rel);
}

describe("epic-20261119 차분한 뽑기 소스", () => {
  it("TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없고 세 라우트 틀에 data-calm 표시와 calm 반경 토큰이 있다", async () => {
    const components = existsSync(COMPONENT_DIR) ? componentFiles(COMPONENT_DIR) : [];
    const existingRoutes = ROUTES.filter((path) => existsSync(path));
    const themeFile = THEME_CANDIDATES.find((path) => existsSync(path));

    await runSteps([
      [
        "(0) 읽을 파일이 있다",
        () => {
          expect(components.length, "컴포넌트 파일이 없다").toBeGreaterThan(0);
          expect(ROUTES.filter((path) => !existsSync(path)).map(rel), "없는 라우트 파일").toEqual([]);
          expect(themeFile, "테마 파일(tailwind.config.* 또는 app/globals.css)이 없다").toBeDefined();
        },
      ],
      [
        "(1) 고정 폭 px 클래스 0건",
        () => {
          expect(filesMatching(components, FIXED_WIDTH, false), "고정 폭 px 클래스가 든 컴포넌트 파일").toEqual([]);
        },
      ],
      [
        "(2) 색 리터럴 0건",
        () => {
          expect(filesMatching([...components, ...existingRoutes], COLOR_LITERAL, true), "색 리터럴이 든 파일").toEqual([]);
        },
      ],
      [
        '(3) 세 라우트 모두 data-calm="true" 가 1번 이상',
        () => {
          const counts = ROUTES.map((path) => [rel(path), existsSync(path) ? (read(path).match(/data-calm="true"/g) ?? []).length : 0] as const);
          expect(counts.filter(([, count]) => count < 1).map(([path]) => path), 'data-calm="true" 가 없는 라우트').toEqual([]);
        },
      ],
      [
        "(4) 클래스 묶음 상수 셋이 비어 있지 않다",
        () => {
          for (const [name, value] of [
            ["CALM_PRIMARY", CALM_PRIMARY],
            ["CALM_OUTLINE", CALM_OUTLINE],
            ["CALM_TOGGLE", CALM_TOGGLE],
          ] as const) {
            expect(typeof value, `${name} 의 형`).toBe("string");
            expect(String(value).trim().length, `${name} 길이`).toBeGreaterThan(0);
          }
        },
      ],
      [
        "(4) rounded-full 0번",
        () => {
          const inConstants = [CALM_PRIMARY, CALM_OUTLINE, CALM_TOGGLE].filter((value) => ROUNDED_FULL.test(String(value))).map(() => "calm 상수");
          expect([...inConstants, ...filesMatching(components, ROUNDED_FULL, true)], "rounded-full 이 나오는 곳").toEqual([]);
        },
      ],
      [
        "(5) 테마 파일에 rounded 아래 calm 토큰이 8px 로 있다",
        () => {
          expect(themeFile, "테마 파일").toBeDefined();
          const lines = read(themeFile as string).split("\n");
          const hit = lines.some((line, index) => {
            if (!/calm/.test(line)) return false;
            const near = [lines[index - 1], line, lines[index + 1]].some((text) => text !== undefined && /\b8px\b/.test(text));
            const scope = lines.slice(Math.max(0, index - 3), index + 1).join("\n");
            return near && /rounded|radius|borderRadius/i.test(scope);
          });
          expect(hit, "rounded(radius) 아래 calm 토큰 8px 줄").toBe(true);
        },
      ],
    ]);
  });
});

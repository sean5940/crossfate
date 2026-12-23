// @vitest-environment node
/**
 * 뽑기 화면의 소스 검사 인수 시험이다. TC-epic-20261119-001 을 다룬다(oracle: integration).
 * 세 화면의 소스에 고정 폭 클래스와 색 리터럴이 없는지 본다.
 * calm 표시·상수·반경 토큰은 에픽 crossfate-s3-design-md 가 공통 부품으로 바꿔 TC-crossfate-s3-design-md-009·010 이 본다.
 *
 * 관측 항목 (0)~(2) 는 `it` 하나 안에서 `runSteps` 로 차례로 돈다.
 * 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 앱 소스는 읽기만 하고 import 하지 않는다.
 */

import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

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

const FIXED_WIDTH = /\bw-\[[0-9.]+px\]|\bmin-w-\[[0-9.]+px\]|\bmax-w-\[[0-9.]+px\]/;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;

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
  it("TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없다", async () => {
    const components = existsSync(COMPONENT_DIR) ? componentFiles(COMPONENT_DIR) : [];
    const existingRoutes = ROUTES.filter((path) => existsSync(path));

    await runSteps([
      [
        "(0) 읽을 파일이 있다",
        () => {
          expect(components.length, "컴포넌트 파일이 없다").toBeGreaterThan(0);
          expect(ROUTES.filter((path) => !existsSync(path)).map(rel), "없는 라우트 파일").toEqual([]);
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
    ]);
  });
});

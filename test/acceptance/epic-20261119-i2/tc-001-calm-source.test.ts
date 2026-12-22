// @vitest-environment node
/**
 * 넘침 위험 클래스 소스 검사 인수 시험이다. TC-epic-20261119-i2-001 을 다룬다(oracle: integration).
 * 뽑기 화면 컴포넌트와 세 라우트 소스에 고정 px 너비·음수 margin·인라인 px 너비·색 리터럴이 없는지 본다.
 * calm 상수와 `whitespace-nowrap` 자리는 에픽 crossfate-s3-design-md 가 공통 부품으로 바꿔 더 보지 않는다.
 * calm 부품 0개는 TC-crossfate-s3-design-md-010, 실제 가로 넘침은 TC-crossfate-s3-design-md-015 가 본다.
 *
 * 관측 항목 (0)~(4) 는 `it` 하나 안에서 `runSteps` 로 차례로 돈다.
 * 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 파일은 `REPO_ROOT` 아래만 읽고 구현을 import 하지 않는다.
 */

import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const COMPONENT_DIR = join(REPO_ROOT, "apps/web/components/omikuji");
const ROUTES = [
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/page.tsx"),
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx"),
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx"),
];

/** 관측 항목 (1)~(4) 의 정규식이다. (2) 는 여러 줄 텍스트라 줄 머리도 `^` 로 잡도록 `m` 을 붙였다. */
const FIXED_WIDTH = /\b(?:min-|max-)?w-\[[0-9.]+px\]/;
const NEGATIVE_MARGIN = /(?:^|[\s"'`])-m[xytblr]?-[0-9\[]/m;
const INLINE_WIDTH_PX = /(?:min-|max-)?[wW]idth\s*:\s*['"]?[0-9.]+px/;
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

function rel(path: string): string {
  return relative(REPO_ROOT, path);
}

/** 주석을 뺀 텍스트에서 `pattern` 이 맞는 파일마다 `경로: 맞은 글` 을 낸다. */
function hits(sources: ReadonlyMap<string, string>, pattern: RegExp): string[] {
  const found: string[] = [];
  for (const [path, text] of sources) {
    const match = pattern.exec(text);
    if (match !== null) found.push(`${rel(path)}: ${match[0].trim()}`);
  }
  return found;
}

/** 목록이 비어 있어야 한다. 실패하면 목록 전체를 메시지 글로 낸다(배열 요약으로 잘리지 않게). */
function expectNone(list: readonly string[], label: string): void {
  expect(list.length, `${label} ${list.length}건: ${list.join(" | ")}`).toBe(0);
}

describe("epic-20261119-i2 넘침 위험 소스", () => {
  it("TC-epic-20261119-i2-001 화면 컴포넌트와 세 라우트의 소스에 넘침 위험 클래스가 없다", async () => {
    const missingRoutes = ROUTES.filter((path) => !existsSync(path)).map(rel);
    const components = existsSync(COMPONENT_DIR) ? componentFiles(COMPONENT_DIR) : [];
    const files = [...components, ...ROUTES.filter((path) => existsSync(path))];
    const sources = new Map(files.map((path) => [path, stripComments(readFileSync(path, "utf8"))] as const));

    await runSteps([
      [
        "(0) 전제: 읽을 파일이 있다",
        () => {
          expectNone(missingRoutes, "없는 라우트 파일");
          expect(components.length, "컴포넌트 파일 수").toBeGreaterThan(0);        },
      ],
      [
        "(1) 고정 px 너비 클래스 0건",
        () => {
          expectNone(hits(sources, FIXED_WIDTH), "고정 px 너비 클래스가 든 파일");
        },
      ],
      [
        "(2) 음수 margin 0건",
        () => {
          expectNone(hits(sources, NEGATIVE_MARGIN), "음수 margin 이 든 파일");
        },
      ],
      [
        "(3) 인라인 style 의 px 너비 0건",
        () => {
          expectNone(hits(sources, INLINE_WIDTH_PX), "인라인 px 너비가 든 파일");
        },
      ],
      [
        "(4) 색 리터럴 0건",
        () => {
          // three-js-bucket: palette.ts 색은 design_color_drift 와 게이트 시험이 DESIGN.md 와 대조한다(ADR-0057 7절 (7))
          const colorSources = new Map([...sources].filter(([path]) => !path.endsWith("apps/web/components/omikuji/bucket-3d/palette.ts")));
          expectNone(hits(colorSources, COLOR_LITERAL), "색 리터럴이 든 파일");
        },
      ],
    ]);
  });
});

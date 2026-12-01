// @vitest-environment node
/**
 * 넘침 위험 클래스 소스 검사 인수 시험이다. TC-epic-20261119-i2-001 을 다룬다(oracle: integration).
 * 뽑기 화면 컴포넌트와 세 라우트 소스에 고정 px 너비·음수 margin·인라인 px 너비·색 리터럴이 없는지 본다.
 * `whitespace-nowrap` 은 calm.ts 의 `CALM_URL_LINE` 정의 한 곳에만 있어야 한다.
 * calm 공통 상수 셋(`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`)이 정해진 낱말을 모두 담는지도 본다.
 *
 * 관측 항목 (1)~(6) 은 `it` 하나 안에서 `runSteps` 로 차례로 돈다.
 * 앞 항목이 실패해도 뒤 항목이 돌고 하나라도 실패하면 AssertionError 로 끝난다.
 * 파일은 `REPO_ROOT` 아래만 읽는다. import 하는 구현은 calm 상수 셋뿐이다.
 */

import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { CALM_CAPTURE_HOLDER, CALM_URL_LINE, CALM_WRAP } from "@/components/omikuji/calm";

import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const COMPONENT_DIR = join(REPO_ROOT, "apps/web/components/omikuji");
const CALM_FILE = join(COMPONENT_DIR, "calm.ts");
const ROUTES = [
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/page.tsx"),
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx"),
  join(REPO_ROOT, "apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx"),
];

/** 원문 동작 (1)~(5) 의 정규식이다. (2) 는 여러 줄 텍스트라 줄 머리도 `^` 로 잡도록 `m` 을 붙였다. */
const FIXED_WIDTH = /\b(?:min-|max-)?w-\[[0-9.]+px\]/;
const NEGATIVE_MARGIN = /(?:^|[\s"'`])-m[xytblr]?-[0-9\[]/m;
const NOWRAP = /whitespace-nowrap/g;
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

/**
 * `parts` 가운데 `value` 의 클래스 낱말에 없는 것이다. 문자열이 아니면 전부 빠진 것으로 본다.
 * `w-0` 이 `min-w-0` 에 글자로 걸리지 않게 낱말째 견준다. `overflow-wrap:anywhere` 는 임의 값 꼴 `[overflow-wrap:anywhere]` 도 받는다.
 */
function missingParts(value: unknown, parts: readonly string[]): string[] {
  if (typeof value !== "string") return [...parts];
  const words = value.split(/\s+/).filter((word) => word !== "");
  return parts.filter((part) => !words.includes(part) && !words.includes(`[${part}]`));
}

describe("epic-20261119-i2 넘침 위험 소스", () => {
  it("TC-epic-20261119-i2-001 화면 컴포넌트와 세 라우트의 소스에 넘침 위험 클래스가 없고 calm 공통 상수 셋이 있다", async () => {
    const missingRoutes = ROUTES.filter((path) => !existsSync(path)).map(rel);
    const components = existsSync(COMPONENT_DIR) ? componentFiles(COMPONENT_DIR) : [];
    const files = [...components, ...ROUTES.filter((path) => existsSync(path))];
    const sources = new Map(files.map((path) => [path, stripComments(readFileSync(path, "utf8"))] as const));

    await runSteps([
      [
        "(0) 전제: 읽을 파일이 있다",
        () => {
          expectNone(missingRoutes, "없는 라우트 파일");
          expect(components.length, "컴포넌트 파일 수").toBeGreaterThan(0);
          expect(sources.has(CALM_FILE), "calm.ts 를 읽었다").toBe(true);
        },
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
        "(3) whitespace-nowrap 은 calm.ts 의 CALM_URL_LINE 정의 한 곳에만 있다",
        () => {
          const counts = [...sources]
            .map(([path, text]) => [rel(path), (text.match(NOWRAP) ?? []).length] as const)
            .filter(([, count]) => count > 0);
          const listed = counts.map(([path, count]) => `${path}=${count}`);
          expect(listed.join(" | "), "whitespace-nowrap 이 든 파일과 횟수").toBe(`${rel(CALM_FILE)}=1`);
          const calmText = sources.get(CALM_FILE) ?? "";
          const definition = /\bCALM_URL_LINE\b[^=;]*=[^;]*;?/.exec(calmText)?.[0] ?? "";
          expect((definition.match(NOWRAP) ?? []).length, "CALM_URL_LINE 정의 안의 whitespace-nowrap 횟수").toBe(1);
        },
      ],
      [
        "(4) 인라인 style 의 px 너비 0건",
        () => {
          expectNone(hits(sources, INLINE_WIDTH_PX), "인라인 px 너비가 든 파일");
        },
      ],
      [
        "(5) 색 리터럴 0건",
        () => {
          // three-js-bucket: palette.ts 색은 design_color_drift 와 게이트 시험이 DESIGN.md 와 대조한다(ADR-0057 7절 (7))
          const colorSources = new Map([...sources].filter(([path]) => !path.endsWith("apps/web/components/omikuji/bucket-3d/palette.ts")));
          expectNone(hits(colorSources, COLOR_LITERAL), "색 리터럴이 든 파일");
        },
      ],
      [
        "(6) calm 상수 셋이 비어 있지 않고 정해진 낱말을 모두 담는다",
        () => {
          const table = [
            ["CALM_WRAP", CALM_WRAP as unknown, ["min-w-0", "break-keep", "overflow-wrap:anywhere"]],
            ["CALM_URL_LINE", CALM_URL_LINE as unknown, ["min-w-0", "overflow-hidden", "text-ellipsis", "whitespace-nowrap"]],
            ["CALM_CAPTURE_HOLDER", CALM_CAPTURE_HOLDER as unknown, ["absolute", "overflow-hidden", "h-0", "w-0"]],
          ] as const;
          for (const [name, value, parts] of table) {
            expect(typeof value, `${name} 의 형`).toBe("string");
            expect(String(value).trim().length, `${name} 길이`).toBeGreaterThan(0);
            expectNone(missingParts(value, parts), `${name} 에 빠진 낱말`);
          }
        },
      ],
    ]);
  });
});

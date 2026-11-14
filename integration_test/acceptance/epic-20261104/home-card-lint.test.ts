// @vitest-environment node
/**
 * TASK-28 몫 TC-039 다. 홈 카드 컴포넌트 파일 글에 `ui_lint` 의 `raw_color`·`ai_tell_hex` 위반이 없는지 본다.
 *
 * - 테스트 계획이 이 TC 에 `baseline: green` 을 달았다. 홈 카드가 이미 테마 변수만 써서 작성 직후 통과가 정상이다.
 * - `ui_lint` 는 ai-config 도구라 CI checkout 에 없다. 같은 두 규칙을 이 파일 안 판정 함수 `uiLintColorViolations` 로 옮겨 건다.
 *   규칙 정본은 `scripts/sdlc/ui_lint.py`(에픽 context/TASK-24.md 3절 사본)다. 실제 도구와 갈리면 이 함수를 도구에 맞춘다.
 * - 도구와 같게 주석 줄은 두 규칙 모두 건너뛰고 import 줄은 `raw_color` 만 건너뛴다(`ai_tell_hex` 는 import 줄도 본다).
 * - 판정 견본 넷을 먼저 봐서 판정 함수가 늘 0건을 내는 거짓 통과를 막는다.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** 홈 기능 카드 컴포넌트 파일(Source 루트 기준). TASK-0a 대응표 22행. */
const HOME_CARD_FILES = [
  "apps/web/components/home/HomeCardLink.tsx",
  "apps/web/components/home/HomeDashboard.tsx",
] as const;

type ColorRule = "raw_color" | "ai_tell_hex";
type ColorViolation = { line: number; rule: ColorRule; text: string };

// Python `re` 의 `\w`·`\b` 는 한글 같은 유니코드 글자도 단어 문자로 본다. JS 의 `\w` 는 ASCII 만 봐서 `u` 플래그와
// `[\p{L}\p{N}_]` 로 도구와 같은 경계를 쓴다(안 그러면 `색#3a3a3a` 를 도구는 넘기고 이 함수만 잡는다).
const HEX_RE = /(?<![\p{L}\p{N}_&])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\p{L}\p{N}_-])/gu;
const NEXT_RAW_RE = /(?<![\p{L}\p{N}_])rgba?\(/u;
const IMPORT_RE = /^\s*(?:import\b|export\s+(?:\*|\{[^}]*\})\s+from\b|part\b)/;
const COMMENT_PREFIXES = ["//", "/*", "*", "{/*"] as const;
const AI_TELL_HEX = ["F4F1EA", "D97757", "0B0B0B", "111111"] as const;
const AI_TELL_TOLERANCE = 8;
const SKIP_DIRS = new Set(["node_modules", ".next", "out", "build", "dist", ".dart_tool", ".git", "test", "tests", "__tests__"]);

function rgbOf(hex6: string): [number, number, number] {
  return [0, 2, 4].map((i) => parseInt(hex6.slice(i, i + 2), 16)) as [number, number, number];
}

const AI_TELL_RGB = AI_TELL_HEX.map(rgbOf);

/** 3·4 자리는 앞 세 글자를 두 번씩 늘려 6자리로, 6·8 자리는 앞 6자리로 본다. */
function isAiTell(digits: string): boolean {
  const hex6 = digits.length <= 4 ? [...digits.slice(0, 3)].map((c) => c + c).join("") : digits.slice(0, 6);
  const rgb = rgbOf(hex6);
  return AI_TELL_RGB.some((ref) => rgb.every((v, i) => Math.abs(v - (ref[i] ?? 0)) <= AI_TELL_TOLERANCE));
}

function isComment(line: string): boolean {
  const s = line.trimStart();
  return COMMENT_PREFIXES.some((p) => s.startsWith(p));
}

/** 이름이 `tailwind.config.`·`theme.` 로 시작하거나 `app/globals.css` 인 파일. `raw_color` 를 면제받는다. */
function isNextTheme(path: string): boolean {
  const name = path.split("/").pop() ?? "";
  return name.startsWith("tailwind.config.") || name.startsWith("theme.") || path === "app/globals.css" || path.endsWith("/app/globals.css");
}

/** `ui_lint` 가 걷지 않는 디렉터리를 경로에 품었는가. */
function inSkippedDir(path: string): boolean {
  return path.split("/").slice(0, -1).some((d) => SKIP_DIRS.has(d));
}

/** `ui_lint` 의 `raw_color`(`.tsx`·`.jsx`)·`ai_tell_hex` 두 규칙. 같은 규칙·줄은 한 번만 낸다. */
function uiLintColorViolations(path: string, text: string): ColorViolation[] {
  const out: ColorViolation[] = [];
  const textExt = /\.(tsx|jsx)$/.test(path);
  const theme = isNextTheme(path);
  text.split(/\r?\n/).forEach((raw, idx) => {
    const line = idx + 1;
    if (isComment(raw)) return;
    const digits = [...raw.matchAll(HEX_RE)].map((m) => m[1] ?? "");
    if (digits.some(isAiTell)) out.push({ line, rule: "ai_tell_hex", text: raw.trim().slice(0, 120) });
    if (!textExt || theme || IMPORT_RE.test(raw)) return;
    if (digits.length > 0 || NEXT_RAW_RE.test(raw)) out.push({ line, rule: "raw_color", text: raw.trim().slice(0, 120) });
  });
  return out;
}

function rulesOf(found: ColorViolation[]): string[] {
  return found.map((v) => v.rule).sort();
}

describe("epic-20261104 홈 카드 색 리터럴", () => {
  it("TC-epic-20261104-039 판정 견본 넷이 ui_lint 두 규칙대로 나온다", () => {
    expect(uiLintColorViolations("x.tsx", "className='bg-card'")).toEqual([]);
    expect(uiLintColorViolations("x.tsx", "color: '#3a3a3a'")).toEqual([{ line: 1, rule: "raw_color", text: "color: '#3a3a3a'" }]);
    expect(rulesOf(uiLintColorViolations("x.tsx", "background: '#F3F0EA'"))).toEqual(["ai_tell_hex", "raw_color"]);
    expect(rulesOf(uiLintColorViolations("x.tsx", "rgb(1,2,3)"))).toEqual(["raw_color"]);  });

  it("TC-epic-20261104-039 홈 카드 컴포넌트 파일에 raw_color·ai_tell_hex 위반이 0 이다", () => {
    expect(HOME_CARD_FILES.length).toBeGreaterThan(0);
    const problems: string[] = [];
    const violations: string[] = [];
    for (const rel of HOME_CARD_FILES) {
      const abs = resolve(ROOT, rel);
      const isFile = existsSync(abs) && statSync(abs).isFile();
      if (!isFile) problems.push(`${rel}: 파일 없음`);
      if (!/\.(tsx|jsx)$/.test(rel)) problems.push(`${rel}: .tsx·.jsx 가 아님`);
      if (isNextTheme(rel) || inSkippedDir(rel)) problems.push(`${rel}: ui_lint 가 건너뛰는 자리`);
      const text = isFile ? readFileSync(abs, "utf8") : "";
      for (const v of uiLintColorViolations(rel, text)) violations.push(`${rel}:${v.line} ${v.rule} ${v.text}`);
    }
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
  });
});

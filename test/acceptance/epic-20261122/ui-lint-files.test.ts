// @vitest-environment node
/**
 * TC-epic-20261122-008. 공유 이미지 코드와 이 에픽이 고친 화면 코드 파일에 색 리터럴이 없고 공유 이미지의 띠·바탕이 `OgTypeArt` 와 `PASTEL_TOKENS` 에서만 오는지 본다.
 *
 * - `ui_lint` 는 ai-config 도구라 CI checkout 에 없다. 그래서 두 판정 함수를 이 파일 안에 복사해 건다.
 *   `uiLintColorViolations` 는 `integration_test/acceptance/epic-20261104/home-card-lint.test.ts`(TC-039),
 *   `colorLiterals` 는 `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`(TC-037)의 판정이다.
 *   다른 시험 파일을 import 하지 않는다(그 파일들은 다른 task 가 고친다). 실제 `ui_lint` 와 갈리면 이 함수를 도구에 맞춘다.
 * - 판정 견본을 먼저 봐서 판정 함수가 늘 0건을 내는 거짓 통과를 막는다.
 * - 위반은 `problems` 에 모아 마지막에 한 번 견준다.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_ART_SCREEN_FILES } from "@/test-support/type-art";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SCAN_ROOTS = ["apps/web/app", "apps/web/components"] as const;
const OG_IMAGE_SUFFIX = "opengraph-image.tsx";
const OG_TYPE_ART_FILE = "og-type-art.tsx";

type ColorRule = "raw_color" | "ai_tell_hex";
type ColorViolation = { line: number; rule: ColorRule; text: string };

// Python `re` 의 `\w`·`\b` 는 한글 같은 유니코드 글자도 단어 문자로 본다. 도구와 같은 경계를 쓰려고 `u` 플래그와 `[\p{L}\p{N}_]` 를 쓴다.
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

const CSS_NAMED_COLORS = [
  "white", "black", "navy", "red", "green", "blue", "gray", "grey", "silver", "gold", "yellow", "orange", "purple", "pink", "brown",
  "teal", "maroon", "olive", "lime", "aqua", "cyan", "magenta", "fuchsia", "indigo", "violet", "coral", "salmon", "crimson", "tomato",
  "ivory", "beige", "khaki", "lavender", "orchid", "plum", "tan", "turquoise", "skyblue", "darkblue", "lightgray", "lightgrey", "darkgray", "darkgrey",
];

const COLOR_ATTRIBUTES = "color|background|background-color|backgroundColor|border-color|borderColor|fill|stroke";

/** 블록 주석과 줄 주석을 걷어 낸다. 줄 주석은 `https://` 처럼 `//` 앞에 `:` 나 따옴표가 붙은 것을 주소로 보고 둔다. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(?<![:"'`])\/\/[^\n]*/g, "");
}

/**
 * 색 리터럴을 찾는다. 주석을 걷어 낸 뒤 16진(3·4·6·8자리), rgb·rgba·hsl·hsla·oklch 호출, 색 속성 값으로 쓴 CSS 이름 색을 센다.
 * 이름 색은 `fill: white`·`color: 'red'` 같은 `:` 꼴과 `fill="white"`·`stroke='red'` 같은 JSX 속성 꼴 둘을 잡는다.
 */
function colorLiterals(rawSource: string): string[] {
  const source = stripComments(rawSource);
  const hex = source.match(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g) ?? [];
  const functions = source.match(/\b(?:rgba?|hsla?|oklch)\(/g) ?? [];
  const names = CSS_NAMED_COLORS.join("|");
  const colonForm = source.match(new RegExp(`(?<![\\w-])(?:${COLOR_ATTRIBUTES})\\s*:\\s*["'\`]?(?:${names})(?![\\w-])`, "gi")) ?? [];
  const attributeForm = source.match(new RegExp(`(?<![\\w-])(?:${COLOR_ATTRIBUTES})\\s*=\\s*\\{?\\s*["'\`](?:${names})["'\`]`, "gi")) ?? [];
  return [...hex, ...functions, ...colonForm, ...attributeForm];
}

/** 판정 견본이 어긋난 곳을 낸다. 비면 두 함수가 견본대로 판정한다. */
function sampleMismatches(): string[] {
  const problems: string[] = [];
  const expectRules = (label: string, actual: ColorViolation[], rules: string[]) => {
    if (JSON.stringify(rulesOf(actual)) !== JSON.stringify(rules)) problems.push(`견본 ${label}: 기대 ${JSON.stringify(rules)} / 실제 ${JSON.stringify(rulesOf(actual))}`);
  };
  expectRules("className='bg-card'", uiLintColorViolations("x.tsx", "className='bg-card'"), []);
  expectRules("color: '#3a3a3a'", uiLintColorViolations("x.tsx", "color: '#3a3a3a'"), ["raw_color"]);
  expectRules("background: '#F3F0EA'", uiLintColorViolations("x.tsx", "background: '#F3F0EA'"), ["ai_tell_hex", "raw_color"]);
  const mustCatch = ["background: 'rgb(1,2,3)'", "color: 'white'", "color: 'oklch(0.5 0.1 20)'"];
  for (const sample of mustCatch) {
    if (colorLiterals(sample).length < 1) problems.push(`견본 ${sample} 를 colorLiterals 가 못 잡았다`);
  }
  const mustSkip = ["className='bg-card'", "// 옛 색 #123 은 걷었다\nconst a = 1;", "{ color: PASTEL_TOKENS.text, fill: 'currentColor' }"];
  for (const sample of mustSkip) {
    if (colorLiterals(sample).length !== 0) problems.push(`견본 ${JSON.stringify(sample)} 를 colorLiterals 가 색 리터럴로 잡았다`);
  }
  return problems;
}

function textOrNull(relative: string): string | null {
  const path = resolve(REPO_ROOT, relative);
  try {
    return statSync(path).isFile() ? readFileSync(path, "utf8") : null;
  } catch {
    return null;
  }
}

/** 이 에픽 흔적(Key 접두나 `type-art` 모듈 이름)이 든 화면 코드 파일이다(`TOUCHED`). 저장소 기준 경로를 낸다. */
function touchedScreenFiles(): string[] {
  const touched: string[] = [];
  for (const root of SCAN_ROOTS) {
    const base = resolve(REPO_ROOT, root);
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base, { recursive: true, encoding: "utf8" })) {
      const relative = `${root}/${entry}`;
      if (!relative.endsWith(".tsx") || /\.(test|spec)\.tsx$/.test(relative) || inSkippedDir(relative)) continue;
      const text = textOrNull(relative);
      if (text !== null && (text.includes("ux.epic_20261122.") || text.includes("type-art"))) touched.push(relative);
    }
  }
  return touched.sort();
}

describe("공유 이미지·화면 코드의 색 리터럴", () => {
  it("TC-epic-20261122-008 공유 이미지 코드와 이 에픽이 고친 화면 코드 파일에 색 리터럴이 없고 공유 이미지의 띠·바탕은 OgTypeArt 와 PASTEL_TOKENS 에서만 온다", () => {
    // (1) 판정 견본이 서야 아래 0건이 의미를 갖는다.
    expect(sampleMismatches(), "판정 견본").toEqual([]);

    const problems: string[] = [];
    const files = [...TYPE_ART_SCREEN_FILES];

    // (2) 목록이 비지 않고 파일마다 있으며 ui_lint 가 건너뛰지 않는 .tsx 이고 필요한 이름을 담는다. 고친 파일이 모두 목록 안에 있다.
    expect(files.length, "TYPE_ART_SCREEN_FILES 길이").toBeGreaterThan(0);
    for (const file of files) {
      if (textOrNull(file) === null) problems.push(`(2) 목록의 ${file} 가 파일로 없다`);
      if (!file.endsWith(".tsx")) problems.push(`(2) 목록의 ${file} 가 .tsx 가 아니다`);
      if (isNextTheme(file) || inSkippedDir(file)) problems.push(`(2) 목록의 ${file} 는 ui_lint 가 건너뛰는 자리다`);
    }
    const nameOf = (file: string) => file.split("/").pop() ?? "";
    if (files.filter((file) => nameOf(file) === "TypeArt.tsx").length !== 1) problems.push("(2) 목록에 TypeArt.tsx 가 정확히 1개 있어야 한다");
    if (files.filter((file) => nameOf(file) === OG_TYPE_ART_FILE).length !== 1) problems.push(`(2) 목록에 ${OG_TYPE_ART_FILE} 가 정확히 1개 있어야 한다`);
    const ogImageFiles = files.filter((file) => file.endsWith(OG_IMAGE_SUFFIX));
    if (ogImageFiles.length !== 2) problems.push(`(2) 목록에 ${OG_IMAGE_SUFFIX} 로 끝나는 파일이 ${ogImageFiles.length}개다(2개여야 한다)`);
    for (const touched of touchedScreenFiles()) {
      if (!files.includes(touched)) problems.push(`(2) ${touched} 에 이 에픽 흔적이 있는데 TYPE_ART_SCREEN_FILES 에 없다`);
    }

    // (3) 목록 파일에 raw_color·ai_tell_hex 위반이 없다.
    for (const file of files) {
      const text = textOrNull(file);
      if (text === null) continue;
      for (const violation of uiLintColorViolations(file, text)) problems.push(`(3) ${file}:${violation.line} ${violation.rule} ${violation.text}`);
    }

    // (4) 공유 이미지 코드 셋은 색 리터럴이 없고 띠·바탕은 OgTypeArt 와 PASTEL_TOKENS 에서만 온다.
    const shareFiles = files.filter((file) => file.endsWith(OG_IMAGE_SUFFIX) || nameOf(file) === OG_TYPE_ART_FILE);
    for (const file of shareFiles) {
      const text = textOrNull(file);
      if (text === null) continue;
      for (const literal of colorLiterals(text)) problems.push(`(4) ${file} 에 색 리터럴 ${literal}`);
      const code = stripComments(text);
      if (nameOf(file) === OG_TYPE_ART_FILE && !/\bPASTEL_TOKENS\b/.test(code)) problems.push(`(4) ${file} 가 PASTEL_TOKENS 를 쓰지 않는다`);
      if (file.endsWith(OG_IMAGE_SUFFIX) && !/\bOgTypeArt\b/.test(code)) problems.push(`(4) ${file} 가 OgTypeArt 를 쓰지 않는다`);
    }

    expect(problems, "색 리터럴·공유 이미지 코드 위반").toEqual([]);
  });
});

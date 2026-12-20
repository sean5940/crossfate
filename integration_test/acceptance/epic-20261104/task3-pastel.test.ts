// @vitest-environment node
/**
 * TASK-3(파스텔 2단계) 몫 TC-036·037 이다. 공유 이미지를 그리는 코드의 색이 파스텔 토큰에서만 오는지 본다.
 *
 * - TC-036: 전역 CSS 테마 변수와 `PASTEL_TOKENS` 가 같은지 본다.
 *   유형 그림 파일의 색·해시·매니페스트 단언은 그림이 예전 일러스트로 돌아가며 걷었다(에픽 epic-20261122).
 * - TC-037: 공유 이미지 응답 모양과, 그리는 두 파일의 색 리터럴·import 를 본다. 리터럴 검사는 견본 둘을 먼저 잡는지 본다.
 *   두 파일이 그림을 `typeArtDataUri` 로 받는지도 본다(에픽 epic-20261122, 앞서는 옛 그림 경로 함수를 import 하는지 봤다).
 * - CSS 변수 이름은 앞 `--`·`color-` 를 떼고 `-` 를 지운 소문자로 견준다. `--color-ink-soft` 와 열 이름 `inkSoft` 가 `inksoft` 로 만난다.
 * - 이 파일의 시험은 TASK-3 가 구현하기 전에는 모두 실패하는 것이 정상이다.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PASTEL_TOKENS, cssThemeTokens } from "@/lib/design/pastel-tokens";

import { resetEpicContext } from "./support/context";
import { createLockedMatch, resetFixtureWorld } from "./support/fixtures";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
// beforeEach 의 resetFixtureWorld 가 첫 시험에서 시험 진입점 전체를 import 한다. 병렬 부하에서 기본 hook 한도 10초를 넘기면 TC-036 이 단언과 무관하게 red 가 된다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const GLOBALS_CSS = "apps/web/app/globals.css";
const OG_FILES = {
  result: "apps/web/app/[locale]/result/[id]/opengraph-image.tsx",
  match: "apps/web/app/[locale]/match/[id]/opengraph-image.tsx",
} as const;

/** 저장소 기준 경로의 파일 글이다. 파일이 아니거나 없으면 빈 문자열이다. */
function textOrEmpty(relative: string): string {
  const path = resolve(ROOT, relative);
  return existsSync(path) && statSync(path).isFile() ? readFileSync(path, "utf8") : "";
}

function normalizeTokenName(name: string): string {
  return name.replace(/^--/, "").replace(/^color-/, "").replace(/-/g, "").toLowerCase();
}

describe("유형 그림과 파스텔 토큰", () => {
  it("TC-epic-20261104-036 PASTEL_TOKENS 의 열마다 전역 CSS 테마 변수의 값이 같다", () => {
    const css = textOrEmpty(GLOBALS_CSS);
    expect(css, "전역 CSS 파일 글").not.toBe("");
    const theme = new Map(Object.entries(cssThemeTokens(css)).map(([name, value]) => [normalizeTokenName(name), value.toLowerCase()]));

    const mismatches = Object.entries(PASTEL_TOKENS).flatMap(([column, expected]) => {
      const actual = theme.get(normalizeTokenName(column));
      return actual === expected ? [] : [`${column}: 기대 ${expected} / 실제 ${actual ?? "변수 없음"}`];
    });

    expect(mismatches, "테마 변수와 다른 열").toEqual([]);
  });
});

const CSS_NAMED_COLORS = [
  "white", "black", "navy", "red", "green", "blue", "gray", "grey", "silver", "gold", "yellow", "orange", "purple", "pink", "brown",
  "teal", "maroon", "olive", "lime", "aqua", "cyan", "magenta", "fuchsia", "indigo", "violet", "coral", "salmon", "crimson", "tomato",
  "ivory", "beige", "khaki", "lavender", "orchid", "plum", "tan", "turquoise", "skyblue", "darkblue", "lightgray", "lightgrey", "darkgray", "darkgrey",
];

/** 블록 주석과 줄 주석을 걷어 낸다. 줄 주석은 `https://` 처럼 `//` 앞에 `:` 나 따옴표가 붙은 것을 주소로 보고 둔다. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(?<![:"'`])\/\/[^\n]*/g, "");
}

const COLOR_ATTRIBUTES = "color|background|background-color|backgroundColor|border-color|borderColor|fill|stroke";

/**
 * 색 리터럴을 찾는다. 주석을 걷어 낸 뒤 16진(3·4·6·8자리), rgb·rgba·hsl·hsla 호출, 색 속성 값으로 쓴 CSS 이름 색을 센다.
 * 이름 색은 `fill: white`·`color: 'red'` 같은 `:` 꼴과 `fill="white"`·`stroke='red'` 같은 JSX 속성 꼴 둘을 잡는다.
 */
function findColorLiterals(rawSource: string): string[] {
  const source = stripComments(rawSource);
  const hex = source.match(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g) ?? [];
  const functions = source.match(/\b(?:rgba?|hsla?)\(/g) ?? [];
  const names = CSS_NAMED_COLORS.join("|");
  const colonForm = source.match(new RegExp(`(?<![\\w-])(?:${COLOR_ATTRIBUTES})\\s*:\\s*["'\`]?(?:${names})(?![\\w-])`, "gi")) ?? [];
  const attributeForm = source.match(new RegExp(`(?<![\\w-])(?:${COLOR_ATTRIBUTES})\\s*=\\s*\\{?\\s*["'\`](?:${names})["'\`]`, "gi")) ?? [];
  return [...hex, ...functions, ...colonForm, ...attributeForm];
}

/** 리터럴 검사가 견본을 잡고 토큰·주석 속 값은 안 잡는지 본다. 검사가 늘 0개를 내 거짓 통과하는 일을 막는다. */
function finderMismatches(): string[] {
  const problems: string[] = [];
  const mustCatch: ReadonlyArray<readonly [string, string]> = [
    ["{ color: '#ffffff' }", "color: '#ffffff'"],
    ["{ background: 'rgb(1,2,3)' }", "background: 'rgb(1,2,3)'"],
    ['<path fill="white" />', 'fill="white"'],
    ["<path stroke='red' />", "stroke='red'"],
    ["const css = `fill: white;`", "fill: white"],
  ];
  for (const [sample, label] of mustCatch) {
    if (findColorLiterals(sample).length !== 1) problems.push(`견본 ${label} 를 1개로 못 잡았다`);
  }
  const mustSkip: ReadonlyArray<readonly [string, string]> = [
    ["{ color: PASTEL_TOKENS.text, fill: 'currentColor' }", "토큰을 쓴 견본"],
    ["// 옛 색 #123 은 걷었다\nconst a = 1;", "줄 주석 속 #123"],
    ["/* fill=\"white\" 는 쓰지 않는다 */\nconst a = 1;", "블록 주석 속 fill=\"white\""],
  ];
  for (const [sample, label] of mustSkip) {
    if (findColorLiterals(sample).length !== 0) problems.push(`${label} 를 색 리터럴로 잡았다`);
  }
  return problems;
}

function importsFrom(source: string, name: string, moduleTail: string): boolean {
  return new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*["'][^"']*${moduleTail}["']`).test(source);
}

describe("결과·궁합 공유 이미지", () => {
  it("TC-epic-20261104-037 결과·궁합 공유 이미지 응답이 상태 200 이고 image/png 이며 1200 x 630 이다", async () => {
    expect(finderMismatches(), "색 리터럴 검사 견본").toEqual([]);
    const { resultId, matchId } = await createLockedMatch();
    const { fetchOgImageForTest } = await import("@/test-support/epic-20261104");

    const [result, match] = [await fetchOgImageForTest("result", resultId), await fetchOgImageForTest("match", matchId)];

    const shape = (response: typeof result) => ({ status: response.status, contentType: response.contentType.split(";")[0], width: response.width, height: response.height });
    const expected = { status: 200, contentType: "image/png", width: 1200, height: 630 };
    expect({ result: shape(result), match: shape(match) }).toEqual({ result: expected, match: expected });
  });

  it("TC-epic-20261104-037 공유 이미지를 그리는 두 파일은 색 리터럴이 0개이고 PASTEL_TOKENS 를 import 하고 typeArtDataUri 를 쓴다", () => {
    expect(finderMismatches(), "색 리터럴 검사 견본").toEqual([]);

    const problems = Object.entries(OG_FILES).flatMap(([kind, file]) => {
      const source = textOrEmpty(file);
      if (source === "") return [`${kind}: ${file} 를 읽지 못했다`];
      return [
        ...findColorLiterals(source).map((literal) => `${kind}: 색 리터럴 ${literal}`),
        ...(importsFrom(source, "PASTEL_TOKENS", "pastel-tokens") ? [] : [`${kind}: PASTEL_TOKENS 를 import 하지 않는다`]),
        ...(importsFrom(source, "typeArtDataUri", "type-art-server") ? [] : [`${kind}: typeArtDataUri 를 import 하지 않는다`]),
      ];
    });

    expect(problems, "공유 이미지 코드가 토큰 밖에서 색을 가져오는 곳").toEqual([]);
  });
});

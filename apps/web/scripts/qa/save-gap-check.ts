/**
 * 저장 영역 간격 측정 스크립트 (ADR-0048 6절). 운영 번들과 CI 밖이다.
 *
 * 결과 화면에서 「이미지로 저장」 버튼 아래 가장자리와 저장 안내 위 가장자리 사이를 요소 상자
 * (`getBoundingClientRect`)로 재어 폭 375·390·1280 에서 8px(허용 1px)이고 가로로 넘치지 않는지 본다.
 * 글자 윗면이 아니라 요소 상자 기준이라 안내가 줄을 바꿔도 값은 같다.
 *
 * 사용법: `node apps/web/scripts/qa/save-gap-check.ts [--base http://localhost:3000] [--seed <JSON 경로>]`
 * 폭마다 `width=<n> gap=<px> overflow=<true|false>` 한 줄을 낸다. 위반이 있으면 종료 코드 1, 측정을 시작하지 못하면 2 다.
 *
 * 결과 화면에 닿는 길: 시드 JSON 에 `omikujiResultPath`(예: `/ko/omikuji/result/2026-11-21/1`)가 있으면 그 주소를 연다.
 * 그 화면이 뽑기 쿠키를 요구하면 같은 JSON 의 `drawCookie`(`Cookie` 헤더 값)를 함께 넘긴다.
 * 시드가 없으면 개발 서버의 뽑기 주소(`POST /api/omikuji/draws`)로 새 브라우저가 직접 한 번 뽑아 그 결과 주소를 연다.
 * 하루 세 번을 다 썼다면 마지막 결과 주소(`lastResultPath`)를 연다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 는 개발 의존성이라 이름을 변수에 담아 동적으로 불러온다.
 * 불러 들이는 것만으로 브라우저를 띄우거나 서버를 열지 않는다.
 */

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { SAVE_GAP_PX } from "../../components/omikuji/save-gap.ts";
import { uxKeyI4, uxKeyI6 } from "../../components/omikuji/ux-key.ts";
import { AuditSetupError, parseSeedOutput } from "./contrast-audit.ts";
import type { ModuleLoader } from "./contrast-audit.ts";

export interface SaveGapRow {
  width: number;
  gap: number;
  overflow: boolean;
}

export interface SaveGapVerdict {
  ok: boolean;
  violations: string[];
}

/** 허용 오차(px)다. 기준 8px 에서 이만큼까지 통과다. */
export const SAVE_GAP_TOLERANCE_PX = 1;

/** 측정하는 화면 폭이다(ADR-0048 6절). 높이는 결과 화면을 한 번에 담지 못해도 상관없어 폭마다 800 으로 둔다. */
export const SAVE_GAP_WIDTHS: readonly number[] = [375, 390, 1280];

/** 위 요소의 아래 끝과 아래 요소의 위 끝 사이 간격이다. */
export function gapBetween(upperBottom: number, lowerTop: number): number {
  return lowerTop - upperBottom;
}

/**
 * 폭별 측정 행을 판정한다. 모든 행이 `|gap − 8| ≤ 1` 이고 가로로 넘치지 않을 때만 통과다.
 * 위반은 폭마다 한 줄이고 줄 머리에 폭 숫자를 담는다. 행이 하나도 없으면 아무것도 재지 않은 것이라 통과가 아니다.
 */
export function saveGapVerdict(rows: readonly SaveGapRow[]): SaveGapVerdict {
  if (rows.length === 0) return { ok: false, violations: ["잰 폭이 하나도 없다"] };
  const violations: string[] = [];
  for (const row of rows) {
    const reasons: string[] = [];
    if (!Number.isFinite(row.gap) || Math.abs(row.gap - SAVE_GAP_PX) > SAVE_GAP_TOLERANCE_PX) {
      reasons.push(`간격 ${row.gap}px 이 기준 ${SAVE_GAP_PX}px 에서 ${SAVE_GAP_TOLERANCE_PX}px 넘게 벗어났다`);
    }
    if (row.overflow) reasons.push("화면이 가로로 넘친다");
    if (reasons.length > 0) violations.push(`width=${row.width} ${reasons.join(", ")}`);
  }
  return { ok: violations.length === 0, violations };
}

/** 버튼과 저장 안내를 찾는 선택자다. 요소 이름은 화면 명세 UX Key 레지스트리 값이다. */
export const SAVE_BUTTON_SELECTOR = `[data-ux-key="${uxKeyI4("02", "save_image")}"]`;
export const SAVE_NOTE_SELECTOR = `[data-ux-key="${uxKeyI6("02", "save_note")}"]`;

/** 브라우저 안에서 도는 측정 값이다. `null` 이면 그 요소가 화면에 없다. */
interface RawMeasure {
  buttonBottom: number | null;
  noteTop: number | null;
  overflow: boolean;
}

interface PwPage {
  goto(url: string, options?: { waitUntil?: "load"; timeout?: number }): Promise<{ ok(): boolean; status(): number } | null>;
  evaluate<Arg, Result>(fn: (arg: Arg) => Result | Promise<Result>, arg: Arg): Promise<Result>;
  setViewportSize(size: { width: number; height: number }): Promise<void>;
  locator(selector: string): {
    first(): { waitFor(options: { state: "visible"; timeout: number }): Promise<void> };
  };
}
interface PwBrowser {
  newContext(options?: { viewport?: { width: number; height: number }; extraHTTPHeaders?: Record<string, string> }): Promise<{
    newPage(): Promise<PwPage>;
    close(): Promise<void>;
  }>;
  close(): Promise<void>;
}

/** 요소가 그려지기를 기다리는 한도(ms)다. 스트리밍 렌더가 load 뒤에도 잠깐 로딩 표시만 보이는 경우가 있다. */
export const SAVE_GAP_WAIT_MS = 10_000;

/** 화면을 여는 한도(ms)다. 개발 서버는 처음 여는 경로를 컴파일하느라 Playwright 기본 30초를 넘길 수 있다. */
export const SAVE_GAP_GOTO_MS = 180_000;

/** 브라우저 안에서 요소 상자를 읽는다. `window`·`document` 는 이 파일의 타입 범위(node)에 없어 `globalThis` 로 읽는다. */
function readBoxes(selectors: { button: string; note: string }): RawMeasure {
  interface Dom {
    document: {
      querySelector(selector: string): { getBoundingClientRect(): { top: number; bottom: number } } | null;
      documentElement: { scrollWidth: number; clientWidth: number };
    };
  }
  const { document } = globalThis as unknown as Dom;
  const button = document.querySelector(selectors.button);
  const note = document.querySelector(selectors.note);
  return {
    buttonBottom: button === null ? null : button.getBoundingClientRect().bottom,
    noteTop: note === null ? null : note.getBoundingClientRect().top,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
}

/** 결과 화면을 한 폭으로 맞춰 간격과 가로 넘침을 잰다. 요소가 없으면 `null` 이다. */
export async function measureSaveGap(page: PwPage, width: number): Promise<SaveGapRow | null> {
  await page.setViewportSize({ width, height: 800 });
  for (const selector of [SAVE_BUTTON_SELECTOR, SAVE_NOTE_SELECTOR]) {
    await page
      .locator(selector)
      .first()
      .waitFor({ state: "visible", timeout: SAVE_GAP_WAIT_MS })
      .catch(() => undefined);
  }
  const raw = await page.evaluate(readBoxes, { button: SAVE_BUTTON_SELECTOR, note: SAVE_NOTE_SELECTOR });
  if (raw.buttonBottom === null || raw.noteTop === null) return null;
  return { width, gap: gapBetween(raw.buttonBottom, raw.noteTop), overflow: raw.overflow };
}

// 이름을 변수로 넘겨 tsc 가 모듈을 해석하지 않게 한다.
const defaultLoader: ModuleLoader = (name) => import(name);

async function launchChromium(load: ModuleLoader): Promise<PwBrowser> {
  let playwright: { chromium?: { launch(): Promise<PwBrowser> }; default?: { chromium?: { launch(): Promise<PwBrowser> } } };
  try {
    playwright = (await load("playwright")) as typeof playwright;
  } catch (error) {
    throw new AuditSetupError(`playwright 를 불러오지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  const chromium = playwright.chromium ?? playwright.default?.chromium;
  if (chromium === undefined) throw new AuditSetupError("playwright 에서 chromium 을 찾지 못했다");
  try {
    return await chromium.launch();
  } catch (error) {
    throw new AuditSetupError(
      `Chromium 을 띄우지 못했다(브라우저가 없으면 \`corepack pnpm exec playwright install chromium\`): ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** 브라우저 안에서 뽑기 주소를 불러 결과 화면 경로를 받는다. 쿠키는 응답의 `Set-Cookie` 로 이 브라우저에 남는다. */
async function drawInBrowser(requestKey: string): Promise<string | null> {
  const response = await (globalThis as unknown as { fetch: (url: string, init: object) => Promise<{ json(): Promise<unknown> }> }).fetch(
    "/api/omikuji/draws",
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey }) },
  );
  const body = (await response.json()) as { resultPath?: unknown; lastResultPath?: unknown };
  if (typeof body.resultPath === "string") return body.resultPath;
  return typeof body.lastResultPath === "string" ? body.lastResultPath : null;
}

export interface SaveGapMainResult {
  exitCode: 0 | 1 | 2;
  stdout: string[];
  stderr: string[];
}

const USAGE = "사용법: node apps/web/scripts/qa/save-gap-check.ts [--base http://localhost:3000] [--seed <JSON 경로>]";

export async function main(
  argv: readonly string[],
  deps: { loadModule?: ModuleLoader; readFile?: (path: string) => string; newRequestKey?: () => string } = {},
): Promise<SaveGapMainResult> {
  let values: { seed?: string; base?: string };
  try {
    values = parseArgs({ args: [...argv], options: { seed: { type: "string" }, base: { type: "string" } }, strict: true }).values;
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  let browser: PwBrowser | undefined;
  try {
    const baseUrl = values.base ?? "http://localhost:3000";
    const seed: Record<string, string> = values.seed === undefined ? {} : parseSeedOutput((deps.readFile ?? ((path) => readFileSync(path, "utf8")))(values.seed));
    browser = await launchChromium(deps.loadModule ?? defaultLoader);
    const context = await browser.newContext({
      viewport: { width: SAVE_GAP_WIDTHS[0] ?? 375, height: 800 },
      ...(seed.drawCookie === undefined ? {} : { extraHTTPHeaders: { cookie: seed.drawCookie } }),
    });
    try {
      const page = await context.newPage();
      let resultPath = seed.omikujiResultPath;
      if (resultPath === undefined) {
        // 결과 화면을 열려면 뽑기 쿠키가 필요하다. 같은 출처에서 한 번 뽑아 받는다.
        await page.goto(new URL("/ko/omikuji", baseUrl).href, { waitUntil: "load", timeout: SAVE_GAP_GOTO_MS });
        const requestKey = (deps.newRequestKey ?? (() => `save-gap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`))();
        const drawn = await page.evaluate(drawInBrowser, requestKey);
        if (drawn === null) throw new AuditSetupError("뽑기 주소가 결과 주소를 돌려주지 않았다");
        resultPath = drawn;
      }
      const response = await page.goto(new URL(resultPath, baseUrl).href, { waitUntil: "load", timeout: SAVE_GAP_GOTO_MS });
      if (response === null || !response.ok()) {
        throw new AuditSetupError(`결과 화면을 열지 못했다: ${resultPath} ${response === null ? "응답이 없다" : `HTTP ${response.status()}`}`);
      }
      const rows: SaveGapRow[] = [];
      const stdout: string[] = [];
      for (const width of SAVE_GAP_WIDTHS) {
        const row = await measureSaveGap(page, width);
        if (row === null) throw new AuditSetupError(`폭 ${width} 에서 저장 버튼이나 저장 안내를 찾지 못했다: ${resultPath}`);
        rows.push(row);
        stdout.push(`width=${row.width} gap=${row.gap} overflow=${row.overflow}`);
      }
      const verdict = saveGapVerdict(rows);
      return { exitCode: verdict.ok ? 0 : 1, stdout, stderr: verdict.violations };
    } finally {
      await context.close();
    }
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [error instanceof Error ? error.message : String(error)] };
  } finally {
    await browser?.close();
  }
}

if (process.argv[1]?.endsWith("save-gap-check.ts")) {
  main(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}

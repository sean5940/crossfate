/**
 * 첫 화면 점검 스크립트 (ADR-0029 2.10).
 * Playwright(Chromium)로 결과 화면과 받은 사람 초대 화면을 375x667·1280x800 에서 열어
 * `scrollY` 가 0 인지, Key 요소의 테두리 상자가 화면 안인지 낸다. 하나라도 어긋나면 종료 코드 1, 점검을 시작하지 못하면 2 다.
 *
 * 사용법: `node apps/web/scripts/qa/first-view-check.ts --seed <시드 출력 JSON> [--base http://localhost:3000]`
 * 시드 출력은 `seed-fixtures.ts` 가 표준 출력에 내는 JSON 이다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 는 개발 의존성이라 이름을 변수에 담아 동적으로 불러온다.
 */

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { AuditSetupError, fillPathPlaceholders, parseSeedOutput } from "./contrast-audit.ts";
import type { ModuleLoader } from "./contrast-audit.ts";

export const FIRST_VIEW_SIZES = [
  { width: 375, height: 667 },
  { width: 1280, height: 800 },
] as const;

export interface FirstViewTarget {
  id: string;
  /** `{p1ResultId}` 같은 자리표시를 담을 수 있다. 값은 시드 출력에서 채운다. */
  path: string;
  /** 첫 화면 안에 들어야 하는 Key(`data-ux-key`) 목록이다. */
  keys: readonly string[];
}

/** 점검할 첫 화면이다. P1·P2 결과 화면과 소유 쿠키 없이 여는 받은 사람 초대 화면이다. */
export const FIRST_VIEW_TARGETS: readonly FirstViewTarget[] = [
  {
    id: "result-p1",
    path: "/result/{p1ResultId}",
    keys: ["ux.result_expectation_gap.01.type_image", "ux.result_expectation_gap.01.type_name"],
  },
  {
    id: "result-p2",
    path: "/result/{p2ResultId}",
    keys: ["ux.result_expectation_gap.01.type_image", "ux.result_expectation_gap.01.type_name"],
  },
  {
    id: "invite",
    path: "/invite/{inviteId}",
    keys: ["ux.epic_20261104.06.form_title", "ux.epic_20261104.06.birth_field"],
  },
];

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 테두리 상자가 화면 안에 완전히 드는가. 끝이 화면 끝에 닿는 것은 안이고 1px 넘으면 밖이다. 상자가 없으면(그려지지 않음) 밖이다. */
export function isBoxInViewport(box: Box | null, size: { width: number; height: number }): boolean {
  if (box === null) return false;
  return box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height;
}

export interface FirstViewResult {
  scrollY: number;
  inViewport: Readonly<Record<string, boolean>>;
  /** 화면이 열리지 않았을 때(응답 없음·404·오류)의 까닭이다. 있으면 그 측정은 실패다. */
  httpError?: string;
}

/** 화면이 열렸고 스크롤이 0 이고 Key 가 모두 화면 안일 때만 통과다. 점검한 Key 가 하나도 없으면 아무것도 확인하지 않은 것이라 통과가 아니다. */
export function firstViewPassed(result: FirstViewResult): boolean {
  const flags = Object.values(result.inViewport);
  return result.httpError === undefined && result.scrollY === 0 && flags.length > 0 && flags.every((inside) => inside);
}

/**
 * Key 가 그려지기를 기다리는 한도(ms)다. React 19.2 서버 렌더는 스트리밍 Suspense 경계(`loading.tsx`)의 본문 공개를
 * 애니메이션 프레임 단위로 늦춰 load 이벤트 뒤에도 잠깐 로딩 표시만 보인다. load 직후 한 번만 재면 아직 없는 Key 를
 * 첫 화면 밖으로 적는다(S5 기기 서명에서 48건 중 20건이 load 직후 상자 없음, 1초 뒤 모두 화면 안).
 */
export const KEY_WAIT_MS = 10_000;

interface PwPage {
  goto(url: string, options?: { waitUntil?: "load" }): Promise<{ ok(): boolean; status(): number } | null>;
  evaluate<T>(fn: () => T): Promise<T>;
  locator(selector: string): {
    count(): Promise<number>;
    first(): {
      waitFor(options: { state: "visible"; timeout: number }): Promise<void>;
      boundingBox(): Promise<Box | null>;
    };
  };
}
interface PwBrowser {
  newContext(options: { viewport: { width: number; height: number }; extraHTTPHeaders?: Record<string, string> }): Promise<{
    newPage(): Promise<PwPage>;
    close(): Promise<void>;
  }>;
  close(): Promise<void>;
}

/** 한 화면을 한 크기로 열어 `scrollY` 와 Key 별 화면 안 여부를 잰다. */
export async function checkFirstView(input: {
  baseUrl: string;
  path: string;
  keys: readonly string[];
  size: { width: number; height: number };
  cookie?: string;
  loadModule?: ModuleLoader;
  browser?: PwBrowser;
}): Promise<FirstViewResult> {
  const own = input.browser === undefined;
  const browser = input.browser ?? (await launchChromium(input.loadModule ?? defaultLoader));
  try {
    const context = await browser.newContext({
      viewport: input.size,
      ...(input.cookie === undefined ? {} : { extraHTTPHeaders: { cookie: input.cookie } }),
    });
    try {
      const page = await context.newPage();
      const response = await page.goto(new URL(input.path, input.baseUrl).href, { waitUntil: "load" });
      if (response === null || !response.ok()) {
        // 404·오류 화면에는 Key 가 없어 재도 의미가 없다. 열리지 않은 화면은 실패로 남긴다.
        return { scrollY: 0, inViewport: {}, httpError: response === null ? "응답이 없다" : `HTTP ${response.status()}` };
      }
      // 모든 Key 가 그려질 때까지 먼저 기다린다. 한도 안에 안 그려진 Key 는 아래에서 첫 화면 밖으로 적힌다.
      for (const key of input.keys) {
        await page
          .locator(`[data-ux-key="${key}"]`)
          .first()
          .waitFor({ state: "visible", timeout: KEY_WAIT_MS })
          .catch(() => undefined);
      }
      // 라이브 DOM 을 읽는 함수라 브라우저 안에서 돈다. `window` 는 이 파일의 타입 범위(node)에 없다.
      // 스크롤은 Key 를 기다린 뒤에 읽는다. 본문이 그려진 뒤의 스크롤 위치가 사람이 보는 첫 화면이다.
      const scrollY = await page.evaluate(() => (globalThis as unknown as { scrollY: number }).scrollY);
      const inViewport: Record<string, boolean> = {};
      for (const key of input.keys) {
        const locator = page.locator(`[data-ux-key="${key}"]`);
        // 요소가 없으면 boundingBox() 가 기본 30초를 기다리다 던지므로 먼저 세어 첫 화면 밖으로 기록한다.
        inViewport[key] = (await locator.count()) > 0 && isBoxInViewport(await locator.first().boundingBox(), input.size);
      }
      return { scrollY, inViewport };
    } finally {
      await context.close();
    }
  } finally {
    if (own) await browser.close();
  }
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

export interface FirstViewMainResult {
  exitCode: 0 | 1 | 2;
  stdout: string[];
  stderr: string[];
}

const USAGE = "사용법: node apps/web/scripts/qa/first-view-check.ts --seed <시드 출력 JSON 경로> [--base http://localhost:3000]";

export async function main(
  argv: readonly string[],
  deps: { loadModule?: ModuleLoader; readFile?: (path: string) => string } = {},
): Promise<FirstViewMainResult> {
  let values: { seed?: string; base?: string };
  try {
    values = parseArgs({ args: [...argv], options: { seed: { type: "string" }, base: { type: "string" } }, strict: true }).values;
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (values.seed === undefined) return { exitCode: 2, stdout: [], stderr: ["--seed 가 필요하다.", USAGE] };

  let browser: PwBrowser | undefined;
  try {
    const ids = parseSeedOutput((deps.readFile ?? ((path) => readFileSync(path, "utf8")))(values.seed));
    const baseUrl = values.base ?? "http://localhost:3000";
    browser = await launchChromium(deps.loadModule ?? defaultLoader);
    const stdout: string[] = [];
    let failed = 0;
    for (const target of FIRST_VIEW_TARGETS) {
      const path = fillPathPlaceholders(target.path, ids);
      for (const size of FIRST_VIEW_SIZES) {
        const result = await checkFirstView({ baseUrl, path, keys: target.keys, size, browser });
        const passed = firstViewPassed(result);
        if (!passed) failed += 1;
        const keys = Object.entries(result.inViewport).map(([key, inside]) => `${key}=${inside}`);
        const opened = result.httpError === undefined ? "" : ` ${result.httpError}`;
        stdout.push(`${target.id} ${size.width}x${size.height} scrollY=${result.scrollY} ${keys.join(" ")}${opened} ${passed ? "통과" : "실패"}`);
      }
    }
    return { exitCode: failed === 0 ? 0 : 1, stdout, stderr: [`${stdout.length}개 측정, 실패 ${failed}개`] };
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [error instanceof Error ? error.message : String(error)] };
  } finally {
    await browser?.close();
  }
}

if (process.argv[1]?.endsWith("first-view-check.ts")) {
  main(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}

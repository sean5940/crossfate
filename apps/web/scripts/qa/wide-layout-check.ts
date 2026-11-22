/**
 * 폭 1024 이상 배치 실측 스크립트 (UXDR-0043, ADR-0016 2절, UX-result-expectation-gap-01 1절 「폭 1280 구성」).
 * Playwright(Chromium)로 두 단(split) 결과와 한 단(single) 결과를 폭 1024·1280·1440 에서 열어
 * 머리줄·본문 왼쪽 끝, 두 칸 폭, 오른쪽 단 윗끝, 왼쪽 덩어리 간격, 가로 넘침을 재고 JSON 한 줄로 낸다.
 * 판정 기준에 어긋난 칸이 있으면 종료 코드 1, 측정을 시작하지 못하면 2 다. CI 에서 돌지 않고 저장소를 쓰지 않는다.
 *
 * 사용법은 USAGE 를 본다. 시드 출력은 `seed-fixtures.ts` 가 표준 출력에 내는 JSON 이고 `p2ResultId`(사지 않음)를 두 단 결과로 쓴다.
 * 시드는 열린 결과를 만들지 않는다. 한 단 결과는 운영자가 P1 을 열어 만든 뒤 `--single-id` 로 넘긴다. 없으면 한 단 측정을 건너뛴다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 는 개발 의존성이라 이름을 변수에 담아 동적으로 불러온다.
 */

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { RESULT_LAYOUT_WIDTHS } from "../../components/result-layout/layout.ts";
import type { ResultBodyLayout } from "../../components/result-layout/layout.ts";
import { AuditSetupError, parseSeedOutput } from "./contrast-audit.ts";
import type { ModuleLoader } from "./contrast-audit.ts";

export const WIDE_LAYOUT_WIDTHS = [1024, 1280, 1440] as const;
const VIEWPORT_HEIGHT = 900;
/** 위치·폭 차이의 허용 폭(px)이다. 화면 명세 판정 기준의 「1px 이하」 다. */
export const TOLERANCE_PX = 1;
/** 왼쪽 단 덩어리 사이 세로 간격이다. 폭 390 의 `space-y-8` 과 같은 값이다(ADR-0016 2절). */
export const LEFT_GAP_PX = 32;
/** 본문이 그려지기를 기다리는 한도(ms)다. 스트리밍 경계가 load 뒤에 풀리는 화면이 있다(`first-view-check.ts` 의 같은 이름 상수). */
const KEY_WAIT_MS = 10_000;

const KEY = {
  body: "ux.result_expectation_gap.01.result_body",
  paidSlot: "ux.result_expectation_gap.01.paid_slot",
  fortuneSummary: "ux.result_expectation_gap.01.fortune_summary",
} as const;

export interface PaidSlotOverflow {
  tag: string;
  scrollWidth: number;
  clientWidth: number;
}

/** 브라우저 안에서 잰 값이다. 요소가 없으면 그 칸은 null 이다. */
export interface PageMeasure {
  layout: string | null;
  headerLeft: number | null;
  bodyLeft: number | null;
  columnLeft: number | null;
  columnRight: number | null;
  paidSlotTop: number | null;
  fortuneSummaryTop: number | null;
  leftGaps: number[];
  scrollWidth: number;
  innerWidth: number;
  /** 유료 안내 자리 안에서 `clientWidth` 가 0 이 아닌 요소 수다. 0 이면 넘침 판정을 아무것도 하지 않은 것이다. */
  paidSlotInnerChecked: number;
  paidSlotOverflows: PaidSlotOverflow[];
}

export interface WideLayoutRow extends PageMeasure {
  kind: ResultBodyLayout;
  id: string;
  width: number;
  /** 화면이 열리지 않았을 때(응답 없음·404·오류)의 까닭이다. 있으면 그 칸은 실패다. */
  httpError?: string;
}

function near(a: number, b: number): boolean {
  return Math.abs(a - b) <= TOLERANCE_PX;
}

/** 한 칸을 화면 명세 1절 판정 기준으로 본다. 어긋난 항목마다 한 줄을 돌려주고 빈 배열이면 통과다. */
export function judgeRow(row: WideLayoutRow): string[] {
  const at = `${row.kind} ${row.width}`;
  if (row.httpError !== undefined) return [`${at}: 화면이 열리지 않았다(${row.httpError})`];
  const failures: string[] = [];
  if (row.layout !== row.kind) failures.push(`${at}: data-result-layout 이 ${row.layout ?? "없음"} 이다(기대 ${row.kind})`);
  if (row.headerLeft === null || row.bodyLeft === null) failures.push(`${at}: 머리줄 h1 이나 결과 본문을 찾지 못했다`);
  else if (!near(row.headerLeft, row.bodyLeft)) failures.push(`${at}: bodyLeft ${row.bodyLeft} 와 headerLeft ${row.headerLeft} 차가 1px 를 넘는다`);
  if (row.scrollWidth > row.innerWidth) failures.push(`${at}: scrollWidth ${row.scrollWidth} 가 innerWidth ${row.innerWidth} 보다 크다`);
  if (row.kind !== "split") return failures;

  if (row.width === 1280) {
    const { columnLeft: left, columnRight: right } = RESULT_LAYOUT_WIDTHS;
    if (row.columnLeft === null || row.columnRight === null || !near(row.columnLeft, left) || !near(row.columnRight, right)) {
      failures.push(`${at}: 두 칸이 ${row.columnLeft ?? "없음"}·${row.columnRight ?? "없음"} 이다(기대 ${left}·${right})`);
    }
  }
  if (row.paidSlotTop === null || row.fortuneSummaryTop === null) failures.push(`${at}: 유료 안내 자리나 운세 요약을 찾지 못했다`);
  else if (!near(row.paidSlotTop, row.fortuneSummaryTop)) {
    failures.push(`${at}: paidSlotTop ${row.paidSlotTop} 와 fortuneSummaryTop ${row.fortuneSummaryTop} 차가 1px 를 넘는다`);
  }
  const offGaps = row.leftGaps.filter((gap) => !near(gap, LEFT_GAP_PX));
  if (offGaps.length > 0) failures.push(`${at}: 왼쪽 덩어리 간격 ${offGaps.join("·")} 이 ${LEFT_GAP_PX} 와 다르다`);
  if (row.width === 1024) {
    if (row.paidSlotInnerChecked === 0) failures.push(`${at}: 유료 안내 자리 안에 잴 요소가 없다`);
    for (const over of row.paidSlotOverflows) {
      failures.push(`${at}: 유료 안내 자리 안 ${over.tag} 의 scrollWidth ${over.scrollWidth} 가 clientWidth ${over.clientWidth} 보다 크다`);
    }
  }
  return failures;
}

/**
 * 라이브 DOM 을 읽는 함수라 브라우저 안에서 돈다. Playwright 가 함수 글을 그대로 보내므로 바깥 이름을 쓰지 않는다.
 * 왼쪽 덩어리 간격은 유료 안내 자리를 뺀 결과 본문 직계 자식을 윗끝 순으로 세워 앞 덩어리 아래끝과 다음 덩어리 윗끝 사이를 잰다.
 */
function measureInPage(keys: { body: string; paidSlot: string; fortuneSummary: string }): PageMeasure {
  const byKey = (key: string) => document.querySelector(`[data-ux-key="${key}"]`);
  const body = byKey(keys.body);
  const slot = byKey(keys.paidSlot);
  const summary = byKey(keys.fortuneSummary);
  const heading = document.querySelector('[data-result-part="header"] h1') ?? document.querySelector("main h1");
  const left = (element: Element | null) => (element === null ? null : Math.round(element.getBoundingClientRect().left * 10) / 10);
  const top = (element: Element | null) => (element === null ? null : Math.round(element.getBoundingClientRect().top * 10) / 10);

  let columnLeft: number | null = null;
  let columnRight: number | null = null;
  if (body !== null && getComputedStyle(body).display === "grid") {
    const columns = getComputedStyle(body).gridTemplateColumns.split(" ").map((value) => Number.parseFloat(value));
    columnLeft = columns[0] ?? null;
    columnRight = columns[1] ?? null;
  }

  const leftChildren = body === null ? [] : Array.from(body.children).filter((child) => child !== slot);
  const boxes = leftChildren.map((child) => child.getBoundingClientRect()).sort((a, b) => a.top - b.top);
  const leftGaps: number[] = [];
  for (let index = 1; index < boxes.length; index += 1) {
    const previous = boxes[index - 1];
    const current = boxes[index];
    if (previous !== undefined && current !== undefined) leftGaps.push(Math.round((current.top - previous.bottom) * 10) / 10);
  }

  const inner = slot === null ? [] : Array.from(slot.querySelectorAll("*")).filter((element) => element.clientWidth > 0);
  const paidSlotOverflows = inner
    .filter((element) => element.scrollWidth > element.clientWidth)
    .map((element) => ({ tag: element.tagName.toLowerCase(), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));

  return {
    layout: body?.getAttribute("data-result-layout") ?? null,
    headerLeft: left(heading),
    bodyLeft: left(body),
    columnLeft,
    columnRight,
    paidSlotTop: top(slot),
    fortuneSummaryTop: top(summary),
    leftGaps,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    paidSlotInnerChecked: inner.length,
    paidSlotOverflows,
  };
}

interface PwPage {
  goto(url: string, options?: { waitUntil?: "load" }): Promise<{ ok(): boolean; status(): number } | null>;
  evaluate<T, A>(fn: (arg: A) => T, arg: A): Promise<T>;
  locator(selector: string): { first(): { waitFor(options: { state: "visible"; timeout: number }): Promise<void> } };
}
interface PwBrowser {
  newContext(options: { viewport: { width: number; height: number } }): Promise<{ newPage(): Promise<PwPage>; close(): Promise<void> }>;
  close(): Promise<void>;
}

const EMPTY_MEASURE: PageMeasure = {
  ...{ layout: null, headerLeft: null, bodyLeft: null, columnLeft: null, columnRight: null, paidSlotTop: null, fortuneSummaryTop: null },
  ...{ leftGaps: [], scrollWidth: 0, innerWidth: 0, paidSlotInnerChecked: 0, paidSlotOverflows: [] },
};

/** 한 결과를 한 폭으로 열어 잰다. */
export async function measureRow(input: {
  browser: PwBrowser;
  baseUrl: string;
  kind: ResultBodyLayout;
  id: string;
  width: number;
}): Promise<WideLayoutRow> {
  const head = { kind: input.kind, id: input.id, width: input.width };
  const context = await input.browser.newContext({ viewport: { width: input.width, height: VIEWPORT_HEIGHT } });
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL(`/result/${input.id}`, input.baseUrl).href, { waitUntil: "load" });
    if (response === null || !response.ok()) {
      return { ...EMPTY_MEASURE, ...head, httpError: response === null ? "응답이 없다" : `HTTP ${response.status()}` };
    }
    // 본문이 안 그려지면 아래 측정이 null 로 남아 judgeRow 가 실패로 적는다.
    await page
      .locator(`[data-ux-key="${KEY.body}"]`)
      .first()
      .waitFor({ state: "visible", timeout: KEY_WAIT_MS })
      .catch(() => undefined);
    // 측정값이 어떤 칸을 내더라도 이 칸의 종류·id·폭은 요청한 값이다.
    return { ...(await page.evaluate(measureInPage, KEY)), ...head };
  } finally {
    await context.close();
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

export interface WideLayoutMainResult {
  exitCode: 0 | 1 | 2;
  stdout: string[];
  stderr: string[];
}

export const USAGE = [
  "사용법: node apps/web/scripts/qa/wide-layout-check.ts (--seed <시드 출력 JSON 경로> | --split-id <결과 id>) [--single-id <열린 결과 id>] [--base http://localhost:3000]",
  "  --seed       seed-fixtures.ts 출력. p2ResultId 를 두 단 결과로 쓴다",
  "  --split-id   두 단 결과 id. --seed 보다 앞선다",
  "  --single-id  한 단 결과 id(연 구매). 없으면 한 단 측정을 건너뛴다",
  "  --base       개발 서버 주소. 기본 http://localhost:3000",
  "출력: 표준 출력에 JSON 한 줄 { base, rows, skipped, failures }. 종료 코드 0 통과 · 1 기준 어긋남 · 2 시작 못 함",
].join("\n");

export async function main(
  argv: readonly string[],
  deps: { loadModule?: ModuleLoader; readFile?: (path: string) => string } = {},
): Promise<WideLayoutMainResult> {
  const text = { type: "string" } as const;
  const options = { help: { type: "boolean" }, seed: text, "split-id": text, "single-id": text, base: text } as const;
  let values: { help?: boolean; seed?: string; "split-id"?: string; "single-id"?: string; base?: string };
  try {
    values = parseArgs({ args: [...argv], options, strict: true }).values;
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (values.help === true) return { exitCode: 0, stdout: [USAGE], stderr: [] };

  let browser: PwBrowser | undefined;
  try {
    let splitId = values["split-id"];
    if (splitId === undefined && values.seed !== undefined) {
      splitId = parseSeedOutput((deps.readFile ?? ((path) => readFileSync(path, "utf8")))(values.seed)).p2ResultId;
      if (splitId === undefined || splitId === "") throw new AuditSetupError("시드 출력에 p2ResultId 가 없다. seed-fixtures.ts 를 먼저 돌린다");
    }
    if (splitId === undefined) return { exitCode: 2, stdout: [], stderr: ["--seed 나 --split-id 가 필요하다.", USAGE] };

    const singleId = values["single-id"];
    const targets: { kind: ResultBodyLayout; id: string }[] = [{ kind: "split", id: splitId }];
    const skipped: ResultBodyLayout[] = [];
    if (singleId === undefined) skipped.push("single");
    else targets.push({ kind: "single", id: singleId });

    const baseUrl = values.base ?? "http://localhost:3000";
    browser = await launchChromium(deps.loadModule ?? defaultLoader);
    const rows: WideLayoutRow[] = [];
    for (const target of targets) {
      for (const width of WIDE_LAYOUT_WIDTHS) rows.push(await measureRow({ browser, baseUrl, ...target, width }));
    }
    const failures = rows.flatMap(judgeRow);
    const stderr = [`${rows.length}개 측정, 어긋남 ${failures.length}개`];
    if (skipped.length > 0) stderr.push("--single-id 가 없어 한 단 측정을 건너뛰었다");
    return { exitCode: failures.length === 0 ? 0 : 1, stdout: [JSON.stringify({ base: baseUrl, rows, skipped, failures })], stderr };
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [error instanceof Error ? error.message : String(error)] };
  } finally {
    await browser?.close();
  }
}

if (process.argv[1]?.endsWith("wide-layout-check.ts")) {
  main(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}

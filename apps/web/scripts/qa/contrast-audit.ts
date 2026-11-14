/**
 * 화면 대비 점검 스크립트 (ADR-0029 2.10).
 * Playwright(Chromium)로 개발 서버의 화면을 `SITE_THEMES` 마다 열어 `@axe-core/playwright` 의 `color-contrast` 규칙만 돌리고
 * 화면·테마마다 미달 요소 수를 낸다. 화면에 짚을 자리(`watch`)가 있으면 그 자리가 통과·미달 노드 가운데 하나로 나왔는지도 낸다.
 * 미달이 하나라도 있거나 짚은 자리를 재지 못했으면 종료 코드 1, 점검을 시작하지 못하면 2 다.
 *
 * 사용법: `node apps/web/scripts/qa/contrast-audit.ts --seed <시드 출력 JSON> [--base http://localhost:3000]`
 * 시드 출력은 `seed-fixtures.ts` 가 표준 출력에 내는 JSON 이다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 와 `@axe-core/playwright` 는 개발 의존성이라
 * 이름을 변수에 담아 동적으로 불러온다(`tsc`·ESLint·Next 빌드가 모듈을 해석하지 않는다).
 * `@axe-core/playwright` 가 아직 설치돼 있지 않으면 설치 안내와 함께 종료 코드 2 로 끝낸다.
 */

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

export interface AuditScreen {
  id: string;
  /** `{p1ResultId}` 같은 자리표시를 담을 수 있다. 값은 시드 출력에서 채운다. */
  path: string;
  /** 결과를 만든 브라우저의 소유 쿠키를 실어 연다(영수증은 소유자에게만 보인다). */
  asOwner?: boolean;
  /** 처음 접힌 구획 하나를 펼친 판도 한 번 잰다. */
  expandFirstSection?: boolean;
  /** 측정표에 따로 짚을 자리다. 검사 결과의 통과·미달 노드 가운데 하나로 나와야 그 자리를 잰 것이다. */
  watch?: readonly WatchedSpot[];
}

/** 대비 검사가 덮었는지 따로 확인할 자리다(TC-epic-20261104-047 「측정 범위 확인」). */
export interface WatchedSpot {
  id: string;
  /** 자리 요소를 찾는 CSS 선택자다. 검사 노드가 이 요소이거나 그 안에 있으면 이 자리의 노드로 센다. */
  selector: string;
  /** 있으면 선택자에 맞는 요소 가운데 글(앞뒤 공백 뺌)이 이 값과 같은 것만 자리로 본다. */
  text?: string;
}

/** 통과·미달이면 그 자리를 잰 것이다. 요소가 없거나 판정 보류 노드뿐이면 재지 못한 것이라 실패로 본다. */
export type SpotStatus = "통과" | "미달" | "요소 없음" | "재지 못함";

export interface SpotCoverage {
  spot: string;
  /** 화면에서 찾은 자리 요소 수다. */
  found: number;
  passes: number;
  violations: number;
  /** axe 가 대비를 정하지 못한 노드 수다(겹친 배경·투명도 등). */
  incomplete: number;
  status: SpotStatus;
}

export interface AuditRow {
  screen: string;
  theme: string;
  violations: number;
  nodes: readonly string[];
  spots?: readonly SpotCoverage[];
}

/** 시험이 가짜 모듈을 끼울 수 있게 모듈 불러오기를 인자로 받는다. */
export type ModuleLoader = (name: string) => Promise<unknown>;

/** 점검을 시작하기 전에 막힌 경우다(패키지 없음·브라우저 없음·자리표시 값 없음). 종료 코드 2 로 끝난다. */
export class AuditSetupError extends Error {}

/** 결과 화면 다음 행동 덩어리의 결과 공유 상자 보조 버튼 「공유」 글자다(ADR-0029 2.1). */
export const RESULT_SHARE_SPOT: WatchedSpot = {
  id: "result-share-button",
  selector: '[data-ux-key="ux.epic_20261104.03.next_actions"] button',
  text: "공유",
};

/** 결제 화면 미리보기 카드 안 글이다(제목·`04.preview_desc`·리포트 첫 장 일부, ADR-0029 2.4). */
export const PREVIEW_CARD_SPOT: WatchedSpot = {
  id: "preview-card",
  selector: '[data-ux-key="ux.epic_20261104.04.preview_card"]',
};

/** 점검할 화면 목록이다. 홈, 생년월일, 결과, 결제(luck-deep·match-deep 둘), 받은 사람 초대, 잠긴 궁합, 유형 해설, 그룹, 영수증이다. */
export const AUDIT_SCREENS: readonly AuditScreen[] = [
  { id: "home", path: "/" },
  { id: "birth", path: "/birth" },
  { id: "result", path: "/result/{p1ResultId}", expandFirstSection: true },
  // 시드가 P1 에 열기 전 luck-deep 구매를 넣어 P1 의 결제 주소는 결과 화면으로 넘어간다. 구매 없는 P2 로 결제 화면을 연다.
  { id: "checkout-luck-deep", path: "/result/{p2ResultId}/checkout" },
  { id: "checkout-match-deep", path: "/match/{matchId}/checkout" },
  { id: "invite", path: "/invite/{inviteId}" },
  { id: "match-locked", path: "/match/{matchId}" },
  { id: "type", path: "/type/구름을-딛는-매" },
  { id: "group", path: "/group/{groupId}" },
  { id: "receipt", path: "/result/{p1ResultId}", asOwner: true },
];

/** 기본 점검에서 화면 id 마다 짚을 자리다. 결과 화면은 공유 버튼을, 결제 두 화면은 미리보기 카드를 짚는다. */
export const AUDIT_WATCH: Readonly<Record<string, readonly WatchedSpot[]>> = {
  result: [RESULT_SHARE_SPOT],
  "checkout-luck-deep": [PREVIEW_CARD_SPOT],
  "checkout-match-deep": [PREVIEW_CARD_SPOT],
};

/** 화면 목록을 넘기지 않았을 때 쓰는 기본 점검 목록이다. `AUDIT_SCREENS` 에 `AUDIT_WATCH` 의 자리를 붙였다. */
export const WATCHED_AUDIT_SCREENS: readonly AuditScreen[] = AUDIT_SCREENS.map((screen) => {
  const watch = AUDIT_WATCH[screen.id];
  return watch === undefined ? screen : { ...screen, watch };
});

/**
 * 사이트 테마 목록이다. 지금 사이트는 밝은 파스텔 한 벌이다(`app/globals.css` 의 `color-scheme: light`, 다크 분기 없음).
 * 다크 테마를 더하는 task 가 이 값을 같이 고친다.
 */
export const SITE_THEMES: readonly string[] = ["light"];

const AXE_PACKAGE = "@axe-core/playwright";
const INSTALL_HINT = "`corepack pnpm add -D -w @axe-core/playwright` 를 먼저 돌린다";

// 이름을 변수로 넘겨 tsc 가 모듈을 해석하지 않게 한다.
const defaultLoader: ModuleLoader = (name) => import(name);

/** 주소의 `{이름}` 자리표시를 시드 값으로 채운다. 값이 없는 자리표시가 있으면 던진다. */
export function fillPathPlaceholders(path: string, ids: Readonly<Record<string, string>>): string {
  return path.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = ids[name];
    if (value === undefined || value === "") {
      throw new AuditSetupError(`주소 ${path} 의 {${name}} 값이 시드 출력에 없다. seed-fixtures.ts 를 먼저 돌린다`);
    }
    return value;
  });
}

interface AxeNode {
  target: readonly unknown[];
}
interface AxeViolation {
  id: string;
  nodes: readonly AxeNode[];
}

/** axe 위반 목록에서 `color-contrast` 규칙의 미달 요소만 센다. */
export function summarizeContrast(violations: readonly AxeViolation[]): { violations: number; nodes: string[] } {
  const nodes = violations
    .filter((violation) => violation.id === "color-contrast")
    .flatMap((violation) => violation.nodes.map((node) => node.target.map(String).join(" ")));
  return { violations: nodes.length, nodes };
}

interface AxeResults {
  violations: readonly AxeViolation[];
  passes?: readonly AxeViolation[];
  incomplete?: readonly AxeViolation[];
}

/** 한 결과 묶음에서 `color-contrast` 노드의 선택자를 모은다. 틀·그림자 DOM 을 거치는(여러 단계) 선택자는 문서에서 바로 찾을 수 없어 뺀다. */
export function contrastTargets(groups: readonly AxeViolation[] | undefined): string[] {
  return (groups ?? [])
    .filter((group) => group.id === "color-contrast")
    .flatMap((group) => group.nodes)
    .flatMap((node) => (node.target.length === 1 && typeof node.target[0] === "string" ? [node.target[0]] : []));
}

export interface SpotHits {
  found: number;
  passes: number;
  violations: number;
  incomplete: number;
}

/** 찾은 요소 수와 노드 수로 자리 상태를 정한다. 미달이 하나라도 있으면 미달, 통과 노드만 있으면 통과다. */
export function classifySpot(hits: SpotHits): SpotStatus {
  if (hits.found === 0) return "요소 없음";
  if (hits.violations > 0) return "미달";
  if (hits.passes > 0) return "통과";
  return "재지 못함";
}

/**
 * 브라우저 안에서 도는 함수다(`page.evaluate`). 바깥 변수를 쓰지 않는다.
 * 자리 요소를 찾고 묶음마다 선택자가 가리키는 요소가 그 자리이거나 그 안에 있는 노드 수를 센다.
 */
export function countSpotHitsInPage(arg: {
  selector: string;
  text: string | null;
  groups: { passes: string[]; violations: string[]; incomplete: string[] };
}): SpotHits {
  const spots = Array.from(document.querySelectorAll(arg.selector)).filter(
    (element) => arg.text === null || (element.textContent ?? "").trim() === arg.text,
  );
  const count = (targets: string[]) =>
    targets.filter((target) => {
      let element: Element | null = null;
      try {
        element = document.querySelector(target);
      } catch {
        return false;
      }
      return element !== null && spots.some((spot) => spot === element || spot.contains(element));
    }).length;
  return {
    found: spots.length,
    passes: count(arg.groups.passes),
    violations: count(arg.groups.violations),
    incomplete: count(arg.groups.incomplete),
  };
}

/** 미달이 하나도 없고 짚은 자리가 모두 통과일 때만 0 이다. 잰 행이 하나도 없으면 아무것도 확인하지 않은 것이라 1 이다. */
export function auditExitCode(rows: readonly AuditRow[]): 0 | 1 {
  return rows.length > 0 &&
    rows.every((row) => row.violations === 0 && (row.spots ?? []).every((spot) => spot.status === "통과"))
    ? 0
    : 1;
}

/** 시드 출력 JSON 에서 글자 값만 모은다. `ownerCookie` 도 같은 모음에 든다. */
export function parseSeedOutput(text: string): Record<string, string> {
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== "object" || parsed === null) throw new AuditSetupError("시드 출력이 JSON 객체가 아니다");
  return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

interface PwElement {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string, options?: { timeout?: number }): Promise<string | null>;
  isVisible(): Promise<boolean>;
}
interface PwLocator {
  first(): PwElement;
  count(): Promise<number>;
}
interface PwPage {
  goto(url: string, options?: { waitUntil?: "load" }): Promise<{ ok(): boolean; status(): number } | null>;
  /** 넘겨받기(redirect)를 거친 뒤 지금 열린 주소다. */
  url(): string;
  locator(selector: string): PwLocator;
  waitForSelector(selector: string, options?: { state?: "visible"; timeout?: number }): Promise<unknown>;
  evaluate<Arg, Result>(fn: (arg: Arg) => Result, arg: Arg): Promise<Result>;
}

/**
 * 펼칠 접힌 구획을 찾는 선택자다.
 * 결과 화면 구획은 `details` 가 아니라 `aria-expanded`·`aria-controls` 를 단 제목 버튼이다(`FoldedSectionList`).
 * 보이는 버튼만 고른다. 접힌 본문(`hidden`) 안의 요소를 집으면 클릭이 끝나지 않는다.
 */
export const CLOSED_SECTION_SELECTOR = 'button[aria-expanded="false"][aria-controls]:visible';

/** 하이드레이션 전 클릭은 버려질 수 있어서 펼침이 안 보이면 한 번 더 누른다. */
const EXPAND_ATTEMPTS = 2;
const EXPAND_WAIT_MS = 5_000;

/** 속성 선택자의 따옴표 안에 넣을 값이다. */
function attrValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/**
 * 처음 접힌 구획 하나를 펼친다. 펼친 본문이 보일 때까지 기다린다.
 * 펼친 판을 재지 못한 까닭을 돌려주고, 펼쳤으면 null 이다.
 */
export async function expandFirstClosedSection(page: Pick<PwPage, "locator" | "waitForSelector">): Promise<string | null> {
  const closed = page.locator(CLOSED_SECTION_SELECTOR);
  if ((await closed.count()) === 0) return "펼칠 접힌 구획을 찾지 못했다";
  const controls = await closed.first().getAttribute("aria-controls", { timeout: EXPAND_WAIT_MS });
  if (controls === null || controls === "") return "접힌 구획 버튼에 aria-controls 값이 없다";
  // 펼치면 버튼이 `aria-expanded="false"` 선택자에서 빠지므로 처음 고른 버튼은 aria-controls 값으로 붙잡아 둔다.
  const toggle = page.locator(`button[aria-controls="${attrValue(controls)}"]`).first();
  const bodySelector = `[id="${attrValue(controls)}"]`;
  const body = page.locator(bodySelector).first();
  for (let attempt = 0; attempt < EXPAND_ATTEMPTS; attempt += 1) {
    try {
      // 앞선 클릭이 늦게 먹어 본문이 이미 보이면 다시 누르지 않는다(다시 누르면 도로 접힌다).
      if (attempt > 0 && (await body.isVisible())) return null;
      await toggle.click({ timeout: EXPAND_WAIT_MS });
      await page.waitForSelector(bodySelector, { state: "visible", timeout: EXPAND_WAIT_MS });
      return null;
    } catch {
      // 다음 시도로 넘어간다.
    }
  }
  return "접힌 구획 버튼을 눌렀지만 펼친 본문이 보이지 않는다";
}
interface PwContext {
  newPage(): Promise<PwPage>;
  close(): Promise<void>;
}
interface PwBrowser {
  newContext(options: { colorScheme: "light" | "dark"; extraHTTPHeaders?: Record<string, string> }): Promise<PwContext>;
  close(): Promise<void>;
}
type AxeBuilderCtor = new (options: { page: PwPage }) => {
  withRules(rules: string[]): { analyze(): Promise<AxeResults> };
};

/** 짚은 자리마다 검사 결과의 통과·미달·판정 보류 노드 가운데 그 자리 안에 있는 것을 센다. */
export async function measureSpots(page: PwPage, results: AxeResults, spots: readonly WatchedSpot[]): Promise<SpotCoverage[]> {
  const groups = {
    passes: contrastTargets(results.passes),
    violations: contrastTargets(results.violations),
    incomplete: contrastTargets(results.incomplete),
  };
  const coverage: SpotCoverage[] = [];
  for (const spot of spots) {
    const hits = await page.evaluate(countSpotHitsInPage, { selector: spot.selector, text: spot.text ?? null, groups });
    coverage.push({ spot: spot.id, ...hits, status: classifySpot(hits) });
  }
  return coverage;
}

/** 두 패키지를 불러온다. 없으면 설치 안내를 단 `AuditSetupError` 를 던진다. */
export async function loadBrowserTools(load: ModuleLoader): Promise<{
  chromium: { launch(): Promise<PwBrowser> };
  AxeBuilder: AxeBuilderCtor;
}> {
  let playwright: { chromium?: unknown; default?: { chromium?: unknown } };
  try {
    playwright = (await load("playwright")) as typeof playwright;
  } catch (error) {
    throw new AuditSetupError(`playwright 를 불러오지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  let axe: { AxeBuilder?: unknown; default?: unknown };
  try {
    axe = (await load(AXE_PACKAGE)) as typeof axe;
  } catch {
    throw new AuditSetupError(`${AXE_PACKAGE} 가 설치돼 있지 않다. ${INSTALL_HINT}`);
  }
  const chromium = playwright.chromium ?? playwright.default?.chromium;
  if (chromium === undefined) throw new AuditSetupError("playwright 에서 chromium 을 찾지 못했다");
  // 가정: `@axe-core/playwright` 는 `AxeBuilder` 를 이름 있는 내보내기 또는 기본 내보내기로 낸다(버전마다 다르다).
  const candidates = [axe.AxeBuilder, (axe.default as { AxeBuilder?: unknown } | undefined)?.AxeBuilder, axe.default];
  const AxeBuilder = candidates.find((candidate): candidate is AxeBuilderCtor => typeof candidate === "function");
  if (AxeBuilder === undefined) throw new AuditSetupError(`${AXE_PACKAGE} 에서 AxeBuilder 를 찾지 못했다`);
  return { chromium: chromium as { launch(): Promise<PwBrowser> }, AxeBuilder };
}

/** 화면마다 테마별로 열어 `color-contrast` 미달 요소를 센다. 점검 도구를 불러오는 일이 주소를 채우는 일보다 먼저다. */
export async function auditContrast(input: {
  baseUrl: string;
  screens?: typeof AUDIT_SCREENS;
  themes?: readonly string[];
  ids?: Readonly<Record<string, string>>;
  loadModule?: ModuleLoader;
}): Promise<readonly AuditRow[]> {
  const screens = input.screens ?? WATCHED_AUDIT_SCREENS;
  const themes = input.themes ?? SITE_THEMES;
  const ids = input.ids ?? {};
  const { chromium, AxeBuilder } = await loadBrowserTools(input.loadModule ?? defaultLoader);

  let browser: PwBrowser;
  try {
    browser = await chromium.launch();
  } catch (error) {
    throw new AuditSetupError(
      `Chromium 을 띄우지 못했다(브라우저가 없으면 \`corepack pnpm exec playwright install chromium\`): ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const rows: AuditRow[] = [];
  try {
    for (const theme of themes) {
      for (const screen of screens) {
        const url = new URL(fillPathPlaceholders(screen.path, ids), input.baseUrl).href;
        const cookie = screen.asOwner ? ids.ownerCookie : undefined;
        if (screen.asOwner && (cookie === undefined || cookie === "")) {
          throw new AuditSetupError(`화면 ${screen.id} 는 소유 쿠키가 있어야 한다. 시드 출력에 ownerCookie 가 없다`);
        }
        const context = await browser.newContext({
          colorScheme: theme === "dark" ? "dark" : "light",
          ...(cookie === undefined ? {} : { extraHTTPHeaders: { cookie } }),
        });
        try {
          const page = await context.newPage();
          const response = await page.goto(url, { waitUntil: "load" });
          if (response === null || !response.ok()) {
            // 404·오류 화면의 대비만 재면 미달 0 으로 거짓 통과한다. 화면이 열리지 않았으면 그 화면은 미달 1 로 센다.
            const reason = response === null ? "응답이 없다" : `HTTP ${response.status()}`;
            rows.push({ screen: screen.id, theme, violations: 1, nodes: [reason] });
            continue;
          }
          // 다른 주소로 넘어갔으면 이 화면이 아니라 넘어간 화면을 재게 된다. 그 화면은 재지 못한 것이라 미달 1 로 센다.
          const landed = new URL(page.url());
          if (landed.pathname !== new URL(url).pathname) {
            rows.push({ screen: screen.id, theme, violations: 1, nodes: [`다른 주소로 넘어갔다: ${landed.pathname}`] });
            continue;
          }
          const measure = async () => summarizeContrast((await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze()).violations);
          rows.push({ screen: screen.id, theme, ...(await measure()) });
          const watched = screen.watch ?? [];
          const measuredRow = rows[rows.length - 1];
          if (watched.length > 0 && measuredRow !== undefined) {
            // 짚은 자리는 통과 노드까지 봐야 해서 한 번 더 잰다. 그사이 화면을 건드리지 않아 위 행과 같은 판을 잰다.
            const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
            measuredRow.spots = await measureSpots(page, results, watched);
          }
          if (screen.expandFirstSection) {
            const failure = await expandFirstClosedSection(page);
            // 펼치지 못했으면 그 판은 재지 못한 것이다. 통과로 세지 않는다.
            rows.push(
              failure === null
                ?{ screen: `${screen.id}+펼침`, theme, ...(await measure()) }
                : { screen: `${screen.id}+펼침`, theme, violations: 1, nodes: [failure] },
            );
          }
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  return rows;
}

export interface AuditMainResult {
  exitCode: 0 | 1 | 2;
  stdout: string[];
  stderr: string[];
}

export interface AuditMainDeps {
  loadModule?: ModuleLoader;
  readFile?: (path: string) => string;
}

const USAGE = "사용법: node apps/web/scripts/qa/contrast-audit.ts --seed <시드 출력 JSON 경로> [--base http://localhost:3000]";

export async function main(argv: readonly string[], deps: AuditMainDeps = {}): Promise<AuditMainResult> {
  let values: { seed?: string; base?: string };
  try {
    values = parseArgs({ args: [...argv], options: { seed: { type: "string" }, base: { type: "string" } }, strict: true }).values;
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  try {
    const ids = values.seed === undefined ? {} : parseSeedOutput((deps.readFile ?? ((path) => readFileSync(path, "utf8")))(values.seed));
    const rows = await auditContrast({
      baseUrl: values.base ?? "http://localhost:3000",
      ids,
      ...(deps.loadModule === undefined ? {} : { loadModule: deps.loadModule }),
    });
    const stdout = rows.flatMap((row) => [
      `${row.screen} ${row.theme} 미달 ${row.violations}개`,
      ...row.nodes.map((node) => `  ${node}`),
      ...(row.spots ?? []).map(
        (spot) =>
          `  측정 자리 ${spot.spot}: ${spot.status} (요소 ${spot.found}개, 통과 노드 ${spot.passes}개, 미달 노드 ${spot.violations}개, 판정 보류 노드 ${spot.incomplete}개)`,
      ),
    ]);
    const failed = rows.filter((row) => row.violations > 0).length;
    const spots = rows.flatMap((row) => row.spots ?? []);
    const unmeasured = spots.filter((spot) => spot.status === "요소 없음" || spot.status === "재지 못함").length;
    return {
      exitCode: auditExitCode(rows),
      stdout,
      stderr: [`${rows.length}개 측정, 미달이 있는 측정 ${failed}개, 짚은 자리 ${spots.length}개 가운데 재지 못한 자리 ${unmeasured}개`],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { exitCode: 2, stdout: [], stderr: [message] };
  }
}

if (process.argv[1]?.endsWith("contrast-audit.ts")) {
  main(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}

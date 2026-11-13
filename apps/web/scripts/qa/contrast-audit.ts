/**
 * 화면 대비 점검 스크립트 (ADR-0029 2.10).
 * Playwright(Chromium)로 개발 서버의 화면을 `SITE_THEMES` 마다 열어 `@axe-core/playwright` 의 `color-contrast` 규칙만 돌리고
 * 화면·테마마다 미달 요소 수를 낸다. 미달이 하나라도 있으면 종료 코드 1, 점검을 시작하지 못하면 2 다.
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
}

export interface AuditRow {
  screen: string;
  theme: string;
  violations: number;
  nodes: readonly string[];
}

/** 시험이 가짜 모듈을 끼울 수 있게 모듈 불러오기를 인자로 받는다. */
export type ModuleLoader = (name: string) => Promise<unknown>;

/** 점검을 시작하기 전에 막힌 경우다(패키지 없음·브라우저 없음·자리표시 값 없음). 종료 코드 2 로 끝난다. */
export class AuditSetupError extends Error {}

/** 점검할 화면 목록이다. 홈, 생년월일, 결과, 결제(luck-deep·match-deep 둘), 받은 사람 초대, 잠긴 궁합, 유형 해설, 그룹, 영수증이다. */
export const AUDIT_SCREENS: readonly AuditScreen[] = [
  { id: "home", path: "/" },
  { id: "birth", path: "/birth" },
  { id: "result", path: "/result/{p1ResultId}", expandFirstSection: true },
  { id: "checkout-luck-deep", path: "/result/{p1ResultId}/checkout" },
  { id: "checkout-match-deep", path: "/match/{matchId}/checkout" },
  { id: "invite", path: "/invite/{inviteId}" },
  { id: "match-locked", path: "/match/{matchId}" },
  { id: "type", path: "/type/구름을-딛는-매" },
  { id: "group", path: "/group/{groupId}" },
  { id: "receipt", path: "/result/{p1ResultId}", asOwner: true },
];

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

/** 미달이 하나도 없을 때만 0 이다. 잰 행이 하나도 없으면 아무것도 확인하지 않은 것이라 1 이다. */
export function auditExitCode(rows: readonly AuditRow[]): 0 | 1 {
  return rows.length > 0 && rows.every((row) => row.violations === 0) ? 0 : 1;
}

/** 시드 출력 JSON 에서 글자 값만 모은다. `ownerCookie` 도 같은 모음에 든다. */
export function parseSeedOutput(text: string): Record<string, string> {
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== "object" || parsed === null) throw new AuditSetupError("시드 출력이 JSON 객체가 아니다");
  return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

/** 브라우저 점검은 다음 커밋에서 채운다. */
export async function auditContrast(input: {
  baseUrl: string;
  screens?: typeof AUDIT_SCREENS;
  themes?: readonly string[];
  ids?: Readonly<Record<string, string>>;
  loadModule?: ModuleLoader;
}): Promise<readonly AuditRow[]> {
  void input;
  void defaultLoader;
  void INSTALL_HINT;
  void AXE_PACKAGE;
  throw new AuditSetupError("대비 점검은 아직 구현되지 않았다");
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
    ]);
    const failed = rows.filter((row) => row.violations > 0).length;
    return { exitCode: auditExitCode(rows), stdout, stderr: [`${rows.length}개 측정, 미달이 있는 측정 ${failed}개`] };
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

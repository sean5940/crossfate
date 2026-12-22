/**
 * 운영 스크립트 셋(`backfill-opened-at`·`unopened-rate`·`refunded-after-open`)이 같이 쓰는 인자 해석과 실행 뼈대다.
 *
 * 인자 해석은 `node:util` 의 `parseArgs`(strict)로 한다. `--local` 과 `--remote` 는 정확히 하나를 꼭 받고 기본값이 없다.
 * 기본 대상을 두면 로컬을 운영으로 착각하거나 운영 기록을 실수로 바꾸는 사고가 나기 때문이다(`scripts/ops/refund.mjs` 와 같은 규칙).
 * `runOps` 는 저장소를 열고 스크립트별 본문을 부른다. 던진 오류는 한 줄로 바꿔 종료 코드 1 로 끝낸다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/ops/<이름>.ts`). Node 는 타입만 지우고 돌리므로
 * 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다. 타입만 가져올 때는 `import type` 으로 적는다.
 * `enum`·`namespace`·매개변수 속성·최상위 `await` 도 쓰지 않는다. 지워도 남는 문법만 쓴다.
 */

import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { createWranglerD1 } from "../../../../scripts/ops/refund-adapters.mjs";
import { parseIsoWithOffset } from "../../server/time.ts";
import { createWranglerPurchaseStore } from "./ops-store.ts";
import type { OpsStore } from "./ops-store.ts";

export type OpsTarget = "local" | "remote";

export interface OpsArgs {
  deployedAt: Date;
  target: OpsTarget;
  /** `--env` 로 받은 wrangler 환경 이름이다. 주지 않으면 null 이다. */
  wranglerEnv: string | null;
}

export type ParseOutcome<Value> = { ok: true; value: Value } | { ok: false; message: string };

export interface OpsResult {
  exitCode: 0 | 1 | 2 | 3;
  lines: string[];
}

export interface OpsDeps {
  /** 시험이 메모리 저장소를 넘긴다. 기본값은 wrangler 로 부르는 D1 위의 저장소다. */
  openStore?: (target: OpsTarget, wranglerEnv: string | null) => OpsStore;
  now?: () => Date;
}

const OPTIONS = {
  "deployed-at": { type: "string" },
  "measured-at": { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
} as const;

const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
const TIME_EXAMPLE = "2026-12-01T00:00:00+09:00";

/** 시각 인자 하나를 읽는다. 틀리면 입력 원문을 담은 오류 메시지 한 줄을 돌려준다. */
function readTimeArg(flag: string, raw: string | undefined): ParseOutcome<Date> {
  if (raw === undefined) {
    return { ok: false, message: `${flag} 이 필요하다. 오프셋이 든 시각을 적는다 (예: ${flag} ${TIME_EXAMPLE}).` };
  }
  try {
    return { ok: true, value: parseIsoWithOffset(raw) };
  } catch {
    return {
      ok: false,
      message: `${flag} 값 "${raw}" 을 읽을 수 없다. 오프셋이 든 실제 시각이어야 한다 (예: ${flag} ${TIME_EXAMPLE}).`,
    };
  }
}

/** `unopened-rate` 만 `--measured-at` 을 받는다. 다른 스크립트에 주면 오류다. */
export function parseOpsArgs(argv: string[], withMeasuredAt: true): ParseOutcome<OpsArgs & { measuredAt: Date }>;
export function parseOpsArgs(argv: string[], withMeasuredAt: false): ParseOutcome<OpsArgs>;
export function parseOpsArgs(argv: string[], withMeasuredAt: boolean): ParseOutcome<OpsArgs & { measuredAt?: Date }> {
  let values;
  try {
    values = parseArgs({ args: argv, options: OPTIONS, strict: true }).values;
  } catch (error) {
    return { ok: false, message: `인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}` };
  }

  if (Boolean(values.local) === Boolean(values.remote)) {
    return { ok: false, message: "--local 과 --remote 중 정확히 하나를 줘야 한다." };
  }
  if (values.env !== undefined && !ENV_NAME_PATTERN.test(values.env)) {
    return { ok: false, message: "--env 이름 형식이 맞지 않는다." };
  }
  const deployedAt = readTimeArg("--deployed-at", values["deployed-at"]);
  if (!deployedAt.ok) return deployedAt;

  const common: OpsArgs = {
    deployedAt: deployedAt.value,
    target: values.local ? "local" : "remote",
    wranglerEnv: values.env ?? null,
  };
  if (!withMeasuredAt) {
    if (values["measured-at"] !== undefined) {
      return { ok: false, message: "--measured-at 은 이 스크립트가 받지 않는 인자다." };
    }
    return { ok: true, value: common };
  }
  const measuredAt = readTimeArg("--measured-at", values["measured-at"]);
  if (!measuredAt.ok) return measuredAt;
  return { ok: true, value: { ...common, measuredAt: measuredAt.value } };
}

function openWranglerStore(target: OpsTarget, wranglerEnv: string | null): OpsStore {
  // `refund-adapters.mjs` 의 기본값 `wranglerEnv = null` 을 타입 추론이 null 만 받는 것으로 읽는다. 실제로는 환경 이름 문자열도 받는다.
  return createWranglerPurchaseStore(createWranglerD1({ target, wranglerEnv: wranglerEnv as null }));
}

/**
 * 인자 오류면 오류 한 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝낸다. 이때 저장소는 열지 않는다.
 * 인자가 맞으면 저장소를 열어 `body` 를 부른다. `body` 가 돌려준 줄이 출력이고 던진 오류는 `실패:` 한 줄이다.
 */
export async function runOps<Args extends OpsArgs>(
  usage: string,
  parsed: ParseOutcome<Args>,
  deps: OpsDeps,
  body: (args: Args, store: OpsStore, now: Date) => Promise<string[]>,
): Promise<OpsResult> {
  if (!parsed.ok) return { exitCode: 1, lines: [parsed.message, usage] };

  const { openStore = openWranglerStore, now = () => new Date() } = deps;
  try {
    const store = openStore(parsed.value.target, parsed.value.wranglerEnv);
    return { exitCode: 0, lines: await body(parsed.value, store, now()) };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

function isEntryFile(moduleUrl: string): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

/**
 * 이 파일을 Node 로 직접 실행했을 때만 `main` 을 돌려 줄을 출력하고 종료 코드를 정한다.
 * 시험이 모듈을 import 할 때는 아무 일도 하지 않는다. 정상 줄과 실패 줄은 모두 표준 출력에 낸다.
 * `process.argv[1]` 은 심볼릭 링크를 풀지 않은 경로이고 `import.meta.url` 은 실경로다. 링크를 낀 경로로 부르면 둘이 달라
 * 아무 출력 없이 종료 코드 0 으로 끝나므로 양쪽을 `realpathSync` 로 맞춰 견준다. 경로를 읽을 수 없으면 실행하지 않는다.
 */
export function runAsEntry(moduleUrl: string, main: (argv: string[]) => Promise<OpsResult>): void {
  if (!isEntryFile(moduleUrl)) return;
  main(process.argv.slice(2)).then(({ exitCode, lines }) => {
    for (const line of lines) console.log(line);
    process.exitCode = exitCode;
  });
}

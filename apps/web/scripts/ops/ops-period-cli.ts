/**
 * 기간을 받는 운영 집계 스크립트(`reaction-tally`·`conversion-rate`)가 같이 쓰는 인자 해석과 실행 뼈대다.
 *
 * 인자는 `--from`·`--to`(오프셋이 든 ISO 8601)·`--local` 또는 `--remote`·`--env` 다.
 * `--local` 과 `--remote` 는 정확히 하나를 꼭 받고 기본값이 없다(`ops-cli.ts` 와 같은 규칙).
 * 기간은 시작 포함·끝 제외이고 시작이 끝보다 앞서야 한다.
 * D1 은 wrangler 로 부르되 읽기 전용으로 감싼다(`ops-readonly-d1.ts`).
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 타입만 `import type` 으로 가져온다.
 */

import { parseArgs } from "node:util";

import { createWranglerD1 } from "../../../../scripts/ops/refund-adapters.mjs";
import type { D1Database } from "../../lib/db/d1.ts";
import { parsePeriod } from "../../server/metrics/period.ts";
import type { Period } from "../../server/metrics/period.ts";
import type { OpsResult, OpsTarget, ParseOutcome } from "./ops-cli.ts";
import { createReadonlyD1 } from "./ops-readonly-d1.ts";

export interface PeriodArgs {
  period: Period;
  target: OpsTarget;
  /** `--env` 로 받은 wrangler 환경 이름이다. 주지 않으면 null 이다. */
  wranglerEnv: string | null;
}

export interface PeriodOpsDeps {
  /** 시험이 메모리 DB 를 넘긴다. 기본값은 wrangler 로 부르는 읽기 전용 D1 이다. */
  openDb?: (target: OpsTarget, wranglerEnv: string | null) => D1Database;
}

const OPTIONS = {
  from: { type: "string" },
  to: { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
} as const;

const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
const TIME_EXAMPLE = "2026-11-02T00:00:00+09:00";

export function parsePeriodArgs(argv: string[]): ParseOutcome<PeriodArgs> {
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
  if (values.from === undefined || values.to === undefined) {
    return { ok: false, message: `--from 과 --to 가 모두 필요하다. 오프셋이 든 시각을 적는다 (예: --from ${TIME_EXAMPLE}).` };
  }

  let period: Period;
  try {
    period = parsePeriod(values.from, values.to);
  } catch (error) {
    return { ok: false, message: `기간을 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}` };
  }
  return { ok: true, value: { period, target: values.local ? "local" : "remote", wranglerEnv: values.env ?? null } };
}

function openWranglerReadonlyDb(target: OpsTarget, wranglerEnv: string | null): D1Database {
  // `refund-adapters.mjs` 의 기본값 `wranglerEnv = null` 을 타입 추론이 null 만 받는 것으로 읽는다. 실제로는 환경 이름 문자열도 받는다.
  return createReadonlyD1(createWranglerD1({ target, wranglerEnv: wranglerEnv as null }).query);
}

/**
 * 인자 오류면 오류 한 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝낸다. 이때 DB 는 열지 않는다.
 * 인자가 맞으면 DB 를 열어 `body` 를 부른다. `body` 가 돌려준 줄이 출력이고 던진 오류는 `실패:` 한 줄이다.
 */
export async function runPeriodOps(
  usage: string,
  parsed: ParseOutcome<PeriodArgs>,
  deps: PeriodOpsDeps,
  body: (period: Period, db: D1Database) => Promise<string[]>,
): Promise<OpsResult> {
  if (!parsed.ok) return { exitCode: 1, lines: [parsed.message, usage] };

  const { openDb = openWranglerReadonlyDb } = deps;
  try {
    const db = openDb(parsed.value.target, parsed.value.wranglerEnv);
    return { exitCode: 0, lines: await body(parsed.value.period, db) };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

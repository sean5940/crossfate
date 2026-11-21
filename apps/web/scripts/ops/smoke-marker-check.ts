/**
 * 연기 테스트 실행이 표지 없이 남긴 결과를 세는 운영 스크립트 진입점이다 (ADR-0031 2.5·6절, ADR-0038 2.3).
 *
 * 실행 예(저장소 뿌리에서)
 *   node scripts/smoke.mjs https://crossfate.app | tee smoke-run.txt
 *   node apps/web/scripts/ops/smoke-marker-check.ts --summary smoke-run.txt --remote
 *   node apps/web/scripts/ops/smoke-marker-check.ts --window --from 2026-11-15T10:00:00+09:00 --to 2026-11-15T10:20:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자(두 모드 가운데 하나)
 *   --summary <파일>   연기 테스트 출력 글이 든 파일이다. 마지막 `smoke_run_summary` 줄을 읽는다.
 *   --window --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> [--run-id <실행 아이디>]
 *                     요약이 없는 실행을 센다. 시작부터 끝 뒤 15분 미만에 만든 개인 결과 가운데 표지 없는 것을 낸다.
 *                     실행 아이디를 알면 `--run-id` 로 기록에 싣는다.
 *   두 모드를 섞거나 둘 다 없으면 종료 코드 1 이다.
 *
 * 공통 인자
 *   --local 또는 --remote   둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>            wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * `--local`·`--remote`·`--env` 는 ADR-0038 6절 인자 목록에 없지만 더했다. 안 주면 Node 직접 실행에서 D1 에 닿을 길이 없다.
 * 과거분 표지 스크립트(`backfill-smoke-markers`)도 같은 까닭으로 같은 세 인자를 받는다.
 *
 * 종료 코드
 *   0  표지 없는 결과 0건
 *   2  표지 없는 결과 1건 이상
 *   1  인자 오류, 파일 오류, 요약 줄 없음·꼴 오류, 저장소 오류
 *
 * 두 모드 모두 읽기만 한다. 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 */

import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { createWranglerD1 } from "../../../../scripts/ops/refund-adapters.mjs";
import type { D1Database } from "../../lib/db/d1.ts";
import { createD1ResultCreatedSource } from "../../server/metrics/result-created-source.ts";
import {
  checkSmokeRun,
  checkSmokeWindow,
  formatSmokeRunCheck,
  parseSmokeRunSummary,
} from "../../server/metrics/smoke-run-check.ts";
import type { SmokeRunCheckResult, SmokeRunWindow } from "../../server/metrics/smoke-run-check.ts";
import { SMOKE_RUN_ID_PATTERN } from "../../server/smoke-marker/marker.ts";
import { createD1SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import { parseIsoWithOffset } from "../../server/time.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult, OpsTarget, ParseOutcome } from "./ops-cli.ts";
import { createReadonlyD1 } from "./ops-readonly-d1.ts";

// `SmokeMarkerCheckDeps` 는 표지 확인 경로(`server/smoke-marker/handle-check.ts`)가 쓰는 이름이라 겹치지 않게 지었다.
export interface SmokeMarkerCheckCliDeps {
  /** 시험이 메모리 DB 를 넘긴다. 기본값은 wrangler 로 부르는 읽기 전용 D1 이다. */
  openDb?: (target: OpsTarget, wranglerEnv: string | null) => D1Database;
  readText?: (path: string) => Promise<string>;
  now?: () => Date;
}

type Mode = { mode: "summary"; summaryPath: string } | { mode: "window"; window: SmokeRunWindow; runId: string | null };

type CheckArgs = Mode & { target: OpsTarget; wranglerEnv: string | null };

const OPTIONS = {
  summary: { type: "string" },
  window: { type: "boolean" },
  from: { type: "string" },
  to: { type: "string" },
  "run-id": { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
} as const;

const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
const SCRIPT = "node apps/web/scripts/ops/smoke-marker-check.ts";
const COMMON = "(--local | --remote) [--env <이름>]";
const USAGE = [
  `사용: ${SCRIPT} --summary <파일> ${COMMON}`,
  `  또는 ${SCRIPT} --window --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> [--run-id <실행 아이디>] ${COMMON}`,
];

function readTime(flag: string, raw: string): ParseOutcome<Date> {
  try {
    return { ok: true, value: parseIsoWithOffset(raw) };
  } catch {
    return { ok: false, message: `${flag} 값 "${raw}" 을 읽을 수 없다. 오프셋이 든 실제 시각이어야 한다.` };
  }
}

function parseCheckArgs(argv: string[]): ParseOutcome<CheckArgs> {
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
  const common = { target: values.local ? ("local" as const) : ("remote" as const), wranglerEnv: values.env ?? null };

  const windowFlags = (["from", "to", "run-id"] as const).filter((flag) => values[flag] !== undefined);
  if (values.summary !== undefined) {
    if (values.window || windowFlags.length > 0) {
      const mixed = [...(values.window ? ["window"] : []), ...windowFlags];
      return { ok: false, message: `--summary 는 ${mixed.map((flag) => `--${flag}`).join(", ")} 와 함께 줄 수 없다.` };
    }
    return { ok: true, value: { mode: "summary", summaryPath: values.summary, ...common } };
  }

  if (!values.window) {
    if (windowFlags.length > 0) return { ok: false, message: "--from, --to, --run-id 는 --window 와 함께 준다." };
    return { ok: false, message: "--summary 와 --window 중 하나를 줘야 한다." };
  }
  if (values.from === undefined || values.to === undefined) {
    return { ok: false, message: "--window 에는 --from 과 --to 가 모두 필요하다." };
  }
  const from = readTime("--from", values.from);
  if (!from.ok) return from;
  const to = readTime("--to", values.to);
  if (!to.ok) return to;
  if (from.value.getTime() > to.value.getTime()) {
    return { ok: false, message: "--from 이 --to 보다 늦다." };
  }
  const runId = values["run-id"] ?? null;
  if (runId !== null && !SMOKE_RUN_ID_PATTERN.test(runId)) {
    return { ok: false, message: `--run-id 값 "${runId}" 이 실행 아이디 꼴이 아니다.` };
  }
  return { ok: true, value: { mode: "window", window: { from: from.value, to: to.value }, runId, ...common } };
}

function openWranglerReadonlyDb(target: OpsTarget, wranglerEnv: string | null): D1Database {
  // `refund-adapters.mjs` 의 기본값 `wranglerEnv = null` 을 타입 추론이 null 만 받는 것으로 읽는다. 실제로는 환경 이름 문자열도 받는다.
  return createReadonlyD1(createWranglerD1({ target, wranglerEnv: wranglerEnv as null }).query);
}

/**
 * 인자 오류면 오류 한 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝내고 저장소는 열지 않는다.
 * 요약 모드는 요약 파일을 먼저 읽어 꼴이 틀리면 저장소를 열지 않고 1 로 끝낸다.
 * 던진 오류는 `실패:` 한 줄과 종료 코드 1 이다.
 */
export async function main(argv: string[], deps: SmokeMarkerCheckCliDeps = {}): Promise<OpsResult> {
  const parsed = parseCheckArgs(argv);
  if (!parsed.ok) return { exitCode: 1, lines: [parsed.message, ...USAGE] };

  const {
    openDb = openWranglerReadonlyDb,
    readText = (path: string) => readFile(path, "utf8"),
    now = () => new Date(),
  } = deps;
  const args = parsed.value;

  try {
    let result: SmokeRunCheckResult;
    if (args.mode === "summary") {
      const summary = parseSmokeRunSummary(await readText(args.summaryPath));
      const db = openDb(args.target, args.wranglerEnv);
      const existing = new Set((await createD1ResultCreatedSource(db).listResultsCreated()).map((row) => row.id));
      result = checkSmokeRun(summary, existing, await createD1SmokeMarkerStore(db).listMarkedResultIds());
    } else {
      const db = openDb(args.target, args.wranglerEnv);
      result = checkSmokeWindow(
        await createD1ResultCreatedSource(db).listResultsCreated(),
        await createD1SmokeMarkerStore(db).listMarkedResultIds(),
        args.window,
        args.runId,
      );
    }
    return { exitCode: result.unmarked > 0 ? 2 : 0, lines: formatSmokeRunCheck(result, now()) };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

runAsEntry(import.meta.url, main);

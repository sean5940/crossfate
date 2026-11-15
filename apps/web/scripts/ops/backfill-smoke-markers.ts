/**
 * 과거분 결과의 표지 후보를 내고 운영자가 고른 목록에만 표지 행을 더하거나 빼는 운영 스크립트 진입점이다 (ADR-0031 6절, ADR-0038 2.4·2.5).
 *
 * 실행 예(저장소 뿌리에서)
 *   node apps/web/scripts/ops/backfill-smoke-markers.ts --from 2026-10-17T00:00:00+09:00 --to 2026-11-16T00:00:00+09:00 --deploys deploys.txt --out candidates.txt --remote
 *   node apps/web/scripts/ops/backfill-smoke-markers.ts --apply candidates.txt --remote
 *   node apps/web/scripts/ops/backfill-smoke-markers.ts --remove candidates.txt --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자(세 모드 가운데 하나)
 *   --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> --deploys <파일> [--out <파일>]  후보를 낸다. 저장소에 쓰지 않는다.
 *                           배포 파일은 한 줄에 배포 시각 하나다(오프셋이 든 ISO 8601, `#` 줄과 빈 줄은 건너뛴다).
 *                           `--out` 을 주면 후보 아이디를 한 줄에 하나씩 그 파일에 쓴다.
 *   --apply <목록 파일>      목록의 아이디에만 표지 행을 더한다. 실행 아이디는 `backfill-<적용 시각>` 이다.
 *   --remove <목록 파일>     목록의 아이디 가운데 과거분 표지(`backfill-` 실행 아이디)만 지운다.
 *   세 모드의 인자를 섞으면 종료 코드 1 이다.
 *
 * 공통 인자
 *   --local 또는 --remote   둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>            wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * `--local`·`--remote`·`--env` 는 ADR-0038 6절 인자 목록에 없지만 더했다. 안 주면 Node 직접 실행에서 D1 바인딩을 못 찾아
 * 파일 저장소로 떨어지고 운영 D1 에 닿을 길이 없다. 다른 쓰기 스크립트(`backfill-opened-at`)도 같은 두 인자를 받는다.
 *
 * 운영 쓰기 길은 한 `db.batch` 가 아니다. wrangler 는 `?` 묶음과 `meta.changes` 를 주지 못해(`ops-store.ts` 머리 주석)
 * 아이디 90개 이하마다 SQL 한 문장에 `returning result_id` 를 붙여 돌아온 행 수로 센다. 목록이 90개 이하면 한 문장이라 원자적이다.
 * 넘으면 문장 사이는 원자적이지 않지만 insert 는 `on conflict do nothing` 이고 delete 는 `backfill-` 조건이 있어 다시 돌려도 안전하다.
 * 이 SQL 은 실물 D1 로 확인하지 못했다. 실물이 다르면 이 파일의 어댑터 문장만 고친다.
 *
 * 종료 코드
 *   0  성공(후보 0건·지운 수 0 이어도 0)
 *   1  인자 오류, 파일 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { createWranglerD1 } from "../../../../scripts/ops/refund-adapters.mjs";
import type { D1Database } from "../../lib/db/d1.ts";
import { parsePeriod } from "../../server/metrics/period.ts";
import type { Period } from "../../server/metrics/period.ts";
import { createD1ResultCreatedSource } from "../../server/metrics/result-created-source.ts";
import {
  applyBackfill,
  createD1SettledPurchaseTargetSource,
  formatBackfillApply,
  formatBackfillCandidates,
  formatBackfillRemove,
  formatCandidateList,
  parseDeployTimes,
  removeBackfill,
  selectBackfillCandidates,
} from "../../server/metrics/smoke-backfill.ts";
import { BACKFILL_RUN_ID_PREFIX, SMOKE_RUN_ID_PATTERN } from "../../server/smoke-marker/marker.ts";
import { createD1SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import type { SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult, OpsTarget, ParseOutcome } from "./ops-cli.ts";
import { createReadonlyD1 } from "./ops-readonly-d1.ts";
import type { QueryableD1 } from "./ops-store.ts";

/** wrangler 문장 하나에 넣는 아이디 수다. 문장 길이를 줄이려고 D1 묶음 한도(100)보다 낮게 잡았다. */
const STATEMENT_CHUNK_SIZE = 90;

function quote(text: string): string {
  return `'${text.replaceAll("'", "''")}'`;
}

function uniqueInOrder(ids: readonly string[]): string[] {
  return [...new Set(ids)];
}

function chunksOf(ids: readonly string[]): string[][] {
  const chunks: string[][] = [];
  for (let start = 0; start < ids.length; start += STATEMENT_CHUNK_SIZE) {
    chunks.push(ids.slice(start, start + STATEMENT_CHUNK_SIZE));
  }
  return chunks;
}

function inList(ids: readonly string[]): string {
  return ids.map((id) => quote(id)).join(", ");
}

/**
 * wrangler 로 부르는 D1 위의 표지 저장소다. 값은 SQL 문자열에 직접 넣는다(작은따옴표는 겹친다).
 * 쓰기 문장은 `returning result_id` 로 바뀐 행을 센다. 실행 아이디 꼴과 시각이 틀리면 문장을 보내지 않고 던진다.
 */
export function createWranglerSmokeMarkerStore(d1: QueryableD1): SmokeMarkerStore {
  const readMarkers = async (ids: readonly string[]) => {
    const rows: Array<{ result_id: string; run_id: string }> = [];
    for (const chunk of chunksOf(ids)) {
      rows.push(
        ...(await d1.query<{ result_id: string; run_id: string }>(
          `select result_id, run_id from smoke_markers where result_id in (${inList(chunk)});`,
        )),
      );
    }
    return rows;
  };

  return {
    async listMarkedResultIds() {
      const rows = await d1.query<{ result_id: string }>("select result_id from smoke_markers;");
      return new Set(rows.map((row) => row.result_id));
    },

    async findUnmarked(resultIds) {
      const ids = uniqueInOrder(resultIds);
      const marked = new Set((await readMarkers(ids)).map((row) => row.result_id));
      return ids.filter((id) => !marked.has(id));
    },

    async addMarkers(resultIds, runId, now) {
      if (!SMOKE_RUN_ID_PATTERN.test(runId)) throw new Error(`실행 아이디 꼴이 맞지 않는다: ${runId}`);
      const markedAt = now.toISOString();
      let added = 0;
      for (const chunk of chunksOf(uniqueInOrder(resultIds))) {
        const values = chunk.map((id) => `(${quote(id)}, ${quote(markedAt)}, ${quote(runId)})`).join(", ");
        const rows = await d1.query(
          `insert into smoke_markers (result_id, marked_at, run_id) values ${values} on conflict (result_id) do nothing returning result_id;`,
        );
        added += rows.length;
      }
      return { added };
    },

    async listMarkers(resultIds) {
      const ids = uniqueInOrder(resultIds);
      const runIds = new Map((await readMarkers(ids)).map((row) => [row.result_id, row.run_id] as const));
      return ids.flatMap((id) => {
        const runId = runIds.get(id);
        return runId === undefined ? [] : [{ resultId: id, runId }];
      });
    },

    async removeBackfillMarkers(resultIds) {
      const removed = new Set<string>();
      for (const chunk of chunksOf(uniqueInOrder(resultIds))) {
        const rows = await d1.query<{ result_id: string }>(
          `delete from smoke_markers where result_id in (${inList(chunk)}) and substr(run_id, 1, ${BACKFILL_RUN_ID_PREFIX.length}) = ${quote(BACKFILL_RUN_ID_PREFIX)} returning result_id;`,
        );
        for (const row of rows) removed.add(row.result_id);
      }
      return { removed: uniqueInOrder(resultIds).filter((id) => removed.has(id)) };
    },
  };
}

export interface BackfillDeps {
  /** 시험이 메모리 DB 를 넘긴다. 기본값은 wrangler 로 부르는 읽기 전용 D1 이다. 후보와 적용이 읽는 데 쓴다. */
  openDb?: (target: OpsTarget, wranglerEnv: string | null) => D1Database;
  /** 적용·빼기가 표지를 쓰는 저장소다. 기본값은 wrangler 어댑터다. */
  openMarkerStore?: (target: OpsTarget, wranglerEnv: string | null) => SmokeMarkerStore;
  readText?: (path: string) => Promise<string>;
  writeText?: (path: string, text: string) => Promise<void>;
  now?: () => Date;
}

type Mode =
  | { mode: "candidates"; period: Period; deploysPath: string; outPath: string | null }
  | { mode: "apply"; listPath: string }
  | { mode: "remove"; listPath: string };

type BackfillArgs = Mode & { target: OpsTarget; wranglerEnv: string | null };

const OPTIONS = {
  from: { type: "string" },
  to: { type: "string" },
  deploys: { type: "string" },
  out: { type: "string" },
  apply: { type: "string" },
  remove: { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
} as const;

const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;
const SCRIPT = "node apps/web/scripts/ops/backfill-smoke-markers.ts";
const COMMON = "(--local | --remote) [--env <이름>]";
const USAGE = [
  `사용: ${SCRIPT} --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> --deploys <파일> [--out <파일>] ${COMMON}`,
  `  또는 ${SCRIPT} --apply <목록 파일> ${COMMON}`,
  `  또는 ${SCRIPT} --remove <목록 파일> ${COMMON}`,
];

type OtherFlag = "from" | "to" | "deploys" | "out" | "apply" | "remove";

function parseBackfillArgs(argv: string[]): ParseOutcome<BackfillArgs> {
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

  const given = (flags: readonly OtherFlag[]) => flags.filter((flag) => values[flag] !== undefined);

  if (values.remove !== undefined) {
    const mixed = given(["apply", "from", "to", "deploys", "out"]);
    if (mixed.length > 0) {
      return { ok: false, message: `--remove 는 ${mixed.map((flag) => `--${flag}`).join(", ")} 와 함께 줄 수 없다.` };
    }
    return { ok: true, value: { mode: "remove", listPath: values.remove, ...common } };
  }
  if (values.apply !== undefined) {
    const mixed = given(["from", "to", "deploys", "out"]);
    if (mixed.length > 0) {
      return { ok: false, message: `--apply 는 ${mixed.map((flag) => `--${flag}`).join(", ")} 와 함께 줄 수 없다.` };
    }
    return { ok: true, value: { mode: "apply", listPath: values.apply, ...common } };
  }

  if (values.from === undefined || values.to === undefined || values.deploys === undefined) {
    return { ok: false, message: "--from, --to, --deploys 가 모두 필요하다(또는 --apply, --remove 중 하나)." };
  }
  let period: Period;
  try {
    period = parsePeriod(values.from, values.to);
  } catch (error) {
    return { ok: false, message: `기간을 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}` };
  }
  return {
    ok: true,
    value: { mode: "candidates", period, deploysPath: values.deploys, outPath: values.out ?? null, ...common },
  };
}

function openWranglerD1(target: OpsTarget, wranglerEnv: string | null) {
  // `refund-adapters.mjs` 의 기본값 `wranglerEnv = null` 을 타입 추론이 null 만 받는 것으로 읽는다. 실제로는 환경 이름 문자열도 받는다.
  return createWranglerD1({ target, wranglerEnv: wranglerEnv as null });
}

function openWranglerReadonlyDb(target: OpsTarget, wranglerEnv: string | null): D1Database {
  return createReadonlyD1(openWranglerD1(target, wranglerEnv).query);
}

function openWranglerMarkerStore(target: OpsTarget, wranglerEnv: string | null): SmokeMarkerStore {
  return createWranglerSmokeMarkerStore(openWranglerD1(target, wranglerEnv));
}

/**
 * 인자 오류면 오류 한 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝내고 저장소는 열지 않는다.
 * 던진 오류는 `실패:` 한 줄과 종료 코드 1 이다.
 */
export async function main(argv: string[], deps: BackfillDeps = {}): Promise<OpsResult> {
  const parsed = parseBackfillArgs(argv);
  if (!parsed.ok) return { exitCode: 1, lines: [parsed.message, ...USAGE] };

  const {
    openDb = openWranglerReadonlyDb,
    openMarkerStore = openWranglerMarkerStore,
    readText = (path: string) => readFile(path, "utf8"),
    writeText = (path: string, text: string) => writeFile(path, text, "utf8"),
    now = () => new Date(),
  } = deps;
  const args = parsed.value;

  try {
    if (args.mode === "remove") {
      const text = await readText(args.listPath);
      return { exitCode: 0, lines: formatBackfillRemove(await removeBackfill(text, openMarkerStore(args.target, args.wranglerEnv))) };
    }

    if (args.mode === "apply") {
      const text = await readText(args.listPath);
      const applied = await applyBackfill(
        text,
        {
          results: createD1ResultCreatedSource(openDb(args.target, args.wranglerEnv)),
          markers: openMarkerStore(args.target, args.wranglerEnv),
        },
        now(),
      );
      return { exitCode: 0, lines: formatBackfillApply(applied) };
    }

    const deploys = parseDeployTimes(await readText(args.deploysPath));
    const db = openDb(args.target, args.wranglerEnv);
    const candidates = selectBackfillCandidates(
      await createD1ResultCreatedSource(db).listResultsCreated(),
      await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(),
      await createD1SmokeMarkerStore(db).listMarkedResultIds(),
      deploys,
      args.period,
    );
    const lines = formatBackfillCandidates(candidates);
    if (args.outPath !== null) {
      await writeText(args.outPath, formatCandidateList(candidates));
      lines.unshift(`후보 목록을 ${args.outPath} 에 썼다.`);
    }
    return { exitCode: 0, lines };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

runAsEntry(import.meta.url, main);

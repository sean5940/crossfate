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

import { BACKFILL_RUN_ID_PREFIX, SMOKE_RUN_ID_PATTERN } from "../../server/smoke-marker/marker.ts";
import type { SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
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

/** CLI 몸체는 다음 커밋이 채운다. */
export async function main(_argv: string[]): Promise<OpsResult> {
  return { exitCode: 1, lines: [] };
}

runAsEntry(import.meta.url, main);

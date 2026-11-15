/**
 * 연기 테스트 표지 저장소 (ADR-0031 6절).
 *
 * 표지 행(`smoke_markers`)만 읽고 쓴다. 결과 표(`readings`)는 건드리지 않고 결과를 지워도 표지는 남긴다.
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 * 파일 저장소 모듈은 쓸 때 늦게 불러온다.
 */
import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";

import { BACKFILL_RUN_ID_PREFIX, type SmokeMarker } from "./marker.ts";

export interface SmokeMarkerRow {
  resultId: string;
  runId: string;
}

export interface SmokeMarkerStore {
  /** `smoke_markers.result_id` 전부. */
  listMarkedResultIds(): Promise<ReadonlySet<string>>;
  /** 받은 순서로 표지 행이 없는 아이디만 낸다. 같은 아이디는 첫 등장만 남긴다. */
  findUnmarked(resultIds: readonly string[]): Promise<string[]>;
  /** 한 번의 쓰기 묶음이다. 이미 표지가 있는 아이디는 건너뛰고 새로 쓴 수만 센다. */
  addMarkers(resultIds: readonly string[], runId: string, now: Date): Promise<{ added: number }>;
  /** 받은 아이디 가운데 표지 행이 있는 것을 받은 순서로 낸다. 읽는 칸은 `result_id`·`run_id` 다. */
  listMarkers(resultIds: readonly string[]): Promise<SmokeMarkerRow[]>;
  /**
   * 실행 아이디가 `backfill-` 로 시작하는 표지만 한 쓰기 묶음으로 지우고 실제로 지운 아이디를 받은 순서로 낸다.
   * 빈 목록이면 저장소를 부르지 않는다. 다른 표는 읽거나 쓰지 않는다.
   */
  removeBackfillMarkers(resultIds: readonly string[]): Promise<{ removed: string[] }>;
}

const INSERT_SQL =
  "insert into smoke_markers (result_id, marked_at, run_id) values (?, ?, ?) on conflict (result_id) do nothing";

/** 과거분 표지만 지운다. 접두 길이와 글자는 `BACKFILL_RUN_ID_PREFIX` 에서 만든다. */
const REMOVE_BACKFILL_SQL = `delete from smoke_markers where result_id = ? and substr(run_id, 1, ${BACKFILL_RUN_ID_PREFIX.length}) = '${BACKFILL_RUN_ID_PREFIX}'`;

/** D1 은 문장 하나에 묶는 값이 100개까지라 `in (...)` 조회를 이 수만큼씩 끊는다. */
const FIND_CHUNK_SIZE = 90;

function uniqueInOrder(ids: readonly string[]): string[] {
  return [...new Set(ids)];
}

/** 결과 insert 와 같은 `db.batch` 에 넣는 표지 insert 문장이다. 표지 시각은 `now` 의 UTC ISO 문자열이다. */
export function smokeMarkerInsertStatement(
  db: D1Database,
  resultId: string,
  marker: SmokeMarker,
  now: Date,
): D1PreparedStatement {
  return db.prepare(INSERT_SQL).bind(resultId, now.toISOString(), marker.runId);
}

export function createD1SmokeMarkerStore(db: D1Database): SmokeMarkerStore {
  return {
    async listMarkedResultIds() {
      const res = await db.prepare("select result_id from smoke_markers").run<{ result_id: string }>();
      return new Set(res.results.map((row) => row.result_id));
    },

    async findUnmarked(resultIds) {
      const ids = uniqueInOrder(resultIds);
      const marked = new Set<string>();
      for (let start = 0; start < ids.length; start += FIND_CHUNK_SIZE) {
        const chunk = ids.slice(start, start + FIND_CHUNK_SIZE);
        const res = await db
          .prepare(`select result_id from smoke_markers where result_id in (${chunk.map(() => "?").join(", ")})`)
          .bind(...chunk)
          .run<{ result_id: string }>();
        for (const row of res.results) marked.add(row.result_id);
      }
      return ids.filter((id) => !marked.has(id));
    },

    async addMarkers(resultIds, runId, now) {
      const ids = uniqueInOrder(resultIds);
      if (ids.length === 0) return { added: 0 };
      const results = await db.batch(ids.map((id) => smokeMarkerInsertStatement(db, id, { runId }, now)));
      return { added: results.reduce((sum, result) => sum + result.meta.changes, 0) };
    },

    async listMarkers(resultIds) {
      const ids = uniqueInOrder(resultIds);
      const runIds = new Map<string, string>();
      for (let start = 0; start < ids.length; start += FIND_CHUNK_SIZE) {
        const chunk = ids.slice(start, start + FIND_CHUNK_SIZE);
        const res = await db
          .prepare(
            `select result_id, run_id from smoke_markers where result_id in (${chunk.map(() => "?").join(", ")})`,
          )
          .bind(...chunk)
          .run<{ result_id: string; run_id: string }>();
        for (const row of res.results) runIds.set(row.result_id, row.run_id);
      }
      return ids.flatMap((id) => {
        const runId = runIds.get(id);
        return runId === undefined ? [] : [{ resultId: id, runId }];
      });
    },

    async removeBackfillMarkers(resultIds) {
      const ids = uniqueInOrder(resultIds);
      if (ids.length === 0) return { removed: [] };
      const results = await db.batch(ids.map((id) => db.prepare(REMOVE_BACKFILL_SQL).bind(id)));
      return { removed: ids.filter((_, index) => (results[index]?.meta.changes ?? 0) > 0) };
    },
  };
}

export function createFileSmokeMarkerStore(dir: string): SmokeMarkerStore {
  const files = () => import("../../lib/db/file.ts");
  const listMarked = async () => {
    const db = await (await files()).loadFileDb(dir);
    return new Set(Object.keys(db.smokeMarkers ?? {}));
  };
  return {
    listMarkedResultIds: listMarked,

    async findUnmarked(resultIds) {
      const marked = await listMarked();
      return uniqueInOrder(resultIds).filter((id) => !marked.has(id));
    },

    async addMarkers(resultIds, runId, now) {
      const { exclusive, loadFileDb, saveFileDb } = await files();
      // 결과 저장·지우기와 같은 파일을 쓰므로 한 번에 하나씩 돈다.
      return exclusive(async () => {
        const db = await loadFileDb(dir);
        const markers = db.smokeMarkers ?? {};
        let added = 0;
        for (const id of uniqueInOrder(resultIds)) {
          if (markers[id] !== undefined) continue;
          markers[id] = { markedAt: now.toISOString(), runId };
          added += 1;
        }
        if (added > 0) await saveFileDb({ ...db, smokeMarkers: markers }, dir);
        return { added };
      });
    },

    async listMarkers(resultIds) {
      const db = await (await files()).loadFileDb(dir);
      const markers = db.smokeMarkers ?? {};
      return uniqueInOrder(resultIds).flatMap((id) => {
        // `constructor` 같은 아이디가 프로토타입 값을 집지 않게 자기 칸만 본다
        const marker = Object.hasOwn(markers, id) ? markers[id] : undefined;
        return marker === undefined ? [] : [{ resultId: id, runId: marker.runId }];
      });
    },

    async removeBackfillMarkers(resultIds) {
      const ids = uniqueInOrder(resultIds);
      if (ids.length === 0) return { removed: [] };
      const { exclusive, loadFileDb, saveFileDb } = await files();
      return exclusive(async () => {
        const db = await loadFileDb(dir);
        const markers = db.smokeMarkers ?? {};
        const removed: string[] = [];
        for (const id of ids) {
          if (!Object.hasOwn(markers, id) || !markers[id]?.runId.startsWith(BACKFILL_RUN_ID_PREFIX)) continue;
          delete markers[id];
          removed.push(id);
        }
        if (removed.length > 0) await saveFileDb({ ...db, smokeMarkers: markers }, dir);
        return { removed };
      });
    },
  };
}

/** D1 바인딩이 있으면 D1 을 쓰고 없으면 `DATA_DIR` 파일을 쓴다. 처음 쓸 때 한 번 고른다. */
export function getSmokeMarkerStore(): SmokeMarkerStore {
  let chosen: Promise<SmokeMarkerStore> | null = null;
  const choose = () => {
    chosen ??= (async () => {
      const binding = (await import("../../lib/db/index.ts")).d1Binding();
      if (binding) return createD1SmokeMarkerStore(binding);
      return createFileSmokeMarkerStore((await import("../../lib/db/file.ts")).DATA_DIR);
    })().catch((error: unknown) => {
      // 고르다 실패한 것을 붙들고 있지 않게 비워 다음 호출이 다시 고른다.
      chosen = null;
      throw error;
    });
    return chosen;
  };
  return {
    listMarkedResultIds: async () => (await choose()).listMarkedResultIds(),
    findUnmarked: async (resultIds) => (await choose()).findUnmarked(resultIds),
    addMarkers: async (resultIds, runId, now) => (await choose()).addMarkers(resultIds, runId, now),
    listMarkers: async (resultIds) => (await choose()).listMarkers(resultIds),
    removeBackfillMarkers: async (resultIds) => (await choose()).removeBackfillMarkers(resultIds),
  };
}

/**
 * 결과를 만든 시각을 읽는 포트다 (ADR-0008 6절 `result-created-source.ts`).
 *
 * `readings(id, nickname, input, created_at)` 의 `created_at text not null` 은 UTC `Z` ISO 문자열이다.
 * `Store` 에 결과 목록을 내는 메서드가 없어 `select id, created_at from readings` 를 여기서 읽는다.
 * 파일 저장소는 `createdAt` 필드다 (`apps/web/lib/db/file.ts:90`). 지워진 결과는 표에 없으니 목록에도 없다.
 *
 * 운영 스크립트가 Node 로 직접 읽으므로 `@/lib/db` 는 getter 안에서만 동적으로 부른다.
 */

import type { D1Database } from "@/lib/db/d1";

export interface ResultCreatedSource {
  /** 기존 결과 표의 만든 시각이다. 지워진 결과는 없다. */
  listResultsCreated(): Promise<Array<{ id: string; createdAt: Date }>>;
}

function toCreated(rows: ReadonlyArray<{ id: string; created_at: string }>): Array<{ id: string; createdAt: Date }> {
  const created: Array<{ id: string; createdAt: Date }> = [];
  for (const row of rows) {
    const createdAt = new Date(row.created_at);
    if (Number.isNaN(createdAt.getTime())) continue;
    created.push({ id: row.id, createdAt });
  }
  return created;
}

export function createD1ResultCreatedSource(db: D1Database): ResultCreatedSource {
  return {
    async listResultsCreated() {
      const result = await db.prepare("select id, created_at from readings").run<{ id: string; created_at: string }>();
      return toCreated(result.results);
    },
  };
}

/** 로컬 `next dev` 전용이다. `.data/store.json` 의 `readings` 를 읽고 파일이 없으면 빈 목록이다. */
async function listFromLocalFile(): Promise<Array<{ id: string; createdAt: Date }>> {
  const { readFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const { DATA_DIR } = await import("@/lib/db/file");
  try {
    const parsed = JSON.parse(await readFile(/*turbopackIgnore: true*/ path.join(DATA_DIR, "store.json"), "utf8")) as {
      readings?: Record<string, { id: string; createdAt: string }>;
    };
    return toCreated(Object.values(parsed.readings ?? {}).map((reading) => ({ id: reading.id, created_at: reading.createdAt })));
  } catch {
    return [];
  }
}

/** 메서드를 부를 때마다 D1 바인딩을 읽는다. 만드는 줄에서는 던지지 않는다. */
export function getResultCreatedSource(): ResultCreatedSource {
  return {
    async listResultsCreated() {
      const { d1Binding } = await import("@/lib/db");
      const db = d1Binding();
      return db === null ? listFromLocalFile() : createD1ResultCreatedSource(db).listResultsCreated();
    },
  };
}

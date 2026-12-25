/**
 * 로컬 개발용 파일 종 저장소다. `store.json` 의 다음 쓰기가 모르는 칸을 버리므로 같은 디렉터리의 `bells.json` 에 따로 쓴다.
 * 임시 파일에 쓴 뒤 이름을 바꿔 쓰다 만 파일을 남기지 않는다. 파일이 없거나 깨졌으면 빈 목록으로 시작한다.
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { BellRecord, BellStore } from "./bell-store";
import { createRowsBellStore } from "./memory-bell-store";

export function createFileBellStore(dir: string): BellStore {
  const file = path.join(/*turbopackIgnore: true*/ dir, "bells.json");
  return createRowsBellStore(
    () => {
      try {
        const rows: unknown = JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
        return Array.isArray(rows) ? (rows as BellRecord[]) : [];
      } catch {
        return [];
      }
    },
    (rows) => {
      mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
      const temp = `${file}.${crypto.randomUUID()}.tmp`;
      writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify(rows, null, 2), "utf8");
      renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
    },
  );
}

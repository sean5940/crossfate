/**
 * 여럿이 이어 치는 종의 저장소 모양이다. 표 `bells` 에는 종의 셈과 시각만 있고 친 사람을 알 수 있는 칸이 없다.
 * `getBellStore` 는 `getDrawStore` 와 같은 꼴로 D1·파일 구현을 고르고 한 번 만든 저장소를 다시 쓴다.
 */
import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";

import { createD1BellStore } from "./d1-bell-store";
import { createFileBellStore } from "./file-bell-store";

export const BELL_RETENTION_DAYS = 130;

export interface BellRecord {
  id: string;
  goal: number;
  strikes: number;
  createdAt: string;
  lastStruckAt: string | null;
  completedAt: string | null;
}

export interface BellStrikeResult {
  goal: number;
  /** 치고 난 뒤의 횟수다. 이번에 친 것이 몇 번째인지이기도 하다. */
  strikes: number;
  /** 거짓이면 이미 다 찬 종이라 횟수가 늘지 않았다. */
  rung: boolean;
}

export interface BellStore {
  createBell(input: { id: string; goal: number; strikes: number; now: Date }): Promise<void>;
  findBell(id: string): Promise<BellRecord | null>;
  /** 한 번 친다. 동시에 쳐도 저마다 다른 번째를 받는다. 없는 종이면 null 이다. */
  strikeBell(id: string, now: Date): Promise<BellStrikeResult | null>;
  /** `since` 부터 만든 종의 수다. */
  countCreatedSince(since: Date): Promise<number>;
  /** `cutoff` 전에 만든 종을 지우고 지운 수를 돌려준다. */
  purgeCreatedBefore(cutoff: Date): Promise<number>;
}

let cached: BellStore | undefined;

export function getBellStore(): BellStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1BellStore(db) : createFileBellStore(DATA_DIR);
  return cached;
}

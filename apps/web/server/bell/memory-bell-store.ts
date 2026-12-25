/** 행 목록 위에 짓는 종 저장소다. 읽기·판정·쓰기 사이에 await 가 없어 한 프로세스 안에서는 겹쳐 치지 않는다. */
import type { BellRecord, BellStore } from "./bell-store";

export function createRowsBellStore(load: () => readonly BellRecord[], save: (rows: readonly BellRecord[]) => void): BellStore {
  return {
    async createBell({ id, goal, strikes, now }) {
      const rows = load();
      if (rows.some((row) => row.id === id)) throw new Error("같은 아이디의 종이 이미 있습니다");
      const createdAt = now.toISOString();
      save([...rows, { id, goal, strikes, createdAt, lastStruckAt: strikes > 0 ? createdAt : null, completedAt: null }]);
    },

    async findBell(id) {
      return load().find((row) => row.id === id) ?? null;
    },

    async strikeBell(id, now) {
      const rows = load();
      const bell = rows.find((row) => row.id === id);
      if (bell === undefined) return null;
      const { goal } = bell;
      if (bell.strikes >= goal) return { goal, strikes: bell.strikes, rung: false };
      const strikes = bell.strikes + 1, at = now.toISOString();
      const next = { ...bell, strikes, lastStruckAt: at, completedAt: strikes === goal ? at : null };
      save(rows.map((row) => (row === bell ? next : row)));
      return { goal, strikes, rung: true };
    },

    async countCreatedSince(since) {
      return load().filter(({ createdAt }) => createdAt >= since.toISOString()).length;
    },

    async purgeCreatedBefore(cutoff) {
      const rows = load();
      const kept = rows.filter(({ createdAt }) => createdAt >= cutoff.toISOString());
      if (kept.length < rows.length) save(kept);
      return rows.length - kept.length;
    },
  };
}

export function createMemoryBellStore(): BellStore {
  let rows: readonly BellRecord[] = [];
  return createRowsBellStore(
    () => rows,
    (next) => {
      rows = next;
    },
  );
}

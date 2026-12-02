/**
 * 로컬 파일 광고로 열기 저장소다 (ADR-0037 2.3·6절). 판정과 쓰기 사이에 await 를 두지 않는다.
 *
 * 기록은 `store.json` 이 아니라 같은 디렉터리의 파일 둘에 쓴다. `loadFileDb` 는 모르는 칸을 버리므로
 * `store.json` 에 얹으면 결과·구매 저장소의 다음 쓰기가 이 기록을 지운다.
 * - `ad-unlocks.json`: 요청 행과 열기 행. 결과 ID·토큰이 든다.
 * - `ad-reward-counts.json`: 건수 행(날짜·상품·언어·건수)뿐이다. 알아볼 수 있는 값을 쓰지 않는다.
 * 읽기·판정·쓰기를 동기 `node:fs` 로 한 번에 끝내서 같은 프로세스의 동시 요청 둘이 같은 요청을 두 번 확정하지 못한다.
 * 쓰는 차례는 요청·열기 파일이 먼저, 건수 파일이 나중이다. 중간에 죽으면 건수가 하나 모자랄 뿐 이중으로 세지 않는다.
 * 파일은 임시 파일에 쓴 뒤 `rename` 으로 바꿔 쓰다 만 파일을 남기지 않는다. 파일이 없거나 JSON 이 깨졌으면 빈 기록으로 시작한다.
 * 판정 순서와 경계는 메모리 저장소(`memory-store.ts`)와 같다. 이 파일과 `store.ts` 가 서로 import 하므로 상수는 함수 본문 안에서만 읽는다.
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import { kstDateKey } from "@/server/fortune-calendar/kst-period";

import { unlockExpiresAt } from "./slot";
import {
  AD_REQUEST_GRANT_WINDOW_MINUTES,
  type AdUnlockRecord,
  type AdUnlockRequestRow,
  type AdUnlockStore,
  type RewardCountRow,
} from "./store";

export const AD_UNLOCK_FILE_NAME = "ad-unlocks.json";
export const AD_REWARD_COUNT_FILE_NAME = "ad-reward-counts.json";

interface StoredRequest extends Omit<AdUnlockRequestRow, "createdAt" | "grantedAt"> {
  createdAt: string;
  grantedAt: string | null;
}

interface StoredUnlock extends Omit<AdUnlockRecord, "unlockedAt" | "expiresAt"> {
  unlockedAt: string;
  expiresAt: string;
}

interface UnlockFile {
  requests: StoredRequest[];
  unlocks: StoredUnlock[];
}

const MS_PER_MINUTE = 60_000;

const toRequest = (row: StoredRequest): AdUnlockRequestRow => ({
  ...row,
  createdAt: new Date(row.createdAt),
  grantedAt: row.grantedAt === null ? null : new Date(row.grantedAt),
});

const toUnlock = (row: StoredUnlock): AdUnlockRecord => ({
  ...row,
  unlockedAt: new Date(row.unlockedAt),
  expiresAt: new Date(row.expiresAt),
});

export function createFileAdUnlockStore(dir: string): AdUnlockStore {
  const unlockFile = path.join(/*turbopackIgnore: true*/ dir, AD_UNLOCK_FILE_NAME);
  const countFile = path.join(/*turbopackIgnore: true*/ dir, AD_REWARD_COUNT_FILE_NAME);

  function readJson(file: string): unknown {
    try {
      return JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
    } catch {
      return null;
    }
  }

  function loadUnlocks(): UnlockFile {
    const parsed = readJson(unlockFile) as Partial<UnlockFile> | null;
    return {
      requests: Array.isArray(parsed?.requests) ? parsed.requests : [],
      unlocks: Array.isArray(parsed?.unlocks) ? parsed.unlocks : [],
    };
  }

  function loadCounts(): RewardCountRow[] {
    const parsed = readJson(countFile) as { counts?: unknown } | null;
    return Array.isArray(parsed?.counts) ? (parsed.counts as RewardCountRow[]) : [];
  }

  function write(file: string, content: unknown): void {
    mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    const temp = `${file}.${crypto.randomUUID()}.tmp`;
    writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify(content, null, 2), "utf8");
    renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
  }

  const windowStart = (now: Date): number => now.getTime() - AD_REQUEST_GRANT_WINDOW_MINUTES * MS_PER_MINUTE;

  return {
    createRequest: async (input) => {
      const data = loadUnlocks();
      data.requests.push({
        ...input,
        createdAt: input.createdAt.toISOString(),
        grantedAt: null,
        transactionId: null,
      });
      write(unlockFile, data);
    },

    requestStatus: async (requestId, token, now) => {
      const row = loadUnlocks().requests.find((request) => request.requestId === requestId);
      if (row === undefined || row.token !== token) return "not_found";
      if (row.grantedAt !== null) return "granted";
      return new Date(row.createdAt).getTime() < windowStart(now) ? "expired" : "pending";
    },

    grant: async ({ requestId, transactionId, now }) => {
      const data = loadUnlocks();
      const row = data.requests.find((request) => request.requestId === requestId);
      if (row === undefined) return "unknown_request";
      if (row.grantedAt !== null) return "duplicate";
      if (new Date(row.createdAt).getTime() < windowStart(now)) return "expired_request";
      if (data.requests.some((other) => other.transactionId === transactionId)) return "duplicate";

      row.grantedAt = now.toISOString();
      row.transactionId = transactionId;

      const unlock: StoredUnlock = {
        token: row.token,
        product: row.product,
        subjectId: row.subjectId,
        unlockedAt: now.toISOString(),
        expiresAt: unlockExpiresAt(now).toISOString(),
      };
      const existing = data.unlocks.findIndex(
        (record) => record.token === unlock.token && record.product === unlock.product && record.subjectId === unlock.subjectId,
      );
      if (existing === -1) data.unlocks.push(unlock);
      else data.unlocks[existing] = unlock;

      const counts = loadCounts();
      const kstDay = kstDateKey(now);
      const count = counts.find((c) => c.kstDay === kstDay && c.product === row.product && c.locale === row.locale);
      if (count === undefined) counts.push({ kstDay, product: row.product, locale: row.locale, count: 1 });
      else count.count += 1;

      write(unlockFile, data);
      write(countFile, { counts });
      return "granted";
    },

    findActiveUnlock: async (token, product, subjectId, now) => {
      const found = loadUnlocks().unlocks.find(
        (record) =>
          record.token === token &&
          record.product === product &&
          record.subjectId === subjectId &&
          new Date(record.expiresAt).getTime() > now.getTime(),
      );
      return found === undefined ? null : toUnlock(found);
    },

    purgeRequestsCreatedBefore: async (cutoff) => {
      const data = loadUnlocks();
      const kept = data.requests.filter((row) => new Date(row.createdAt).getTime() >= cutoff.getTime());
      if (kept.length !== data.requests.length) write(unlockFile, { ...data, requests: kept });
      return data.requests.length - kept.length;
    },

    purgeUnlocksExpiredBefore: async (cutoff) => {
      const data = loadUnlocks();
      const kept = data.unlocks.filter((row) => new Date(row.expiresAt).getTime() >= cutoff.getTime());
      if (kept.length !== data.unlocks.length) write(unlockFile, { ...data, unlocks: kept });
      return data.unlocks.length - kept.length;
    },

    purgeCountsBefore: async (kstDay) => {
      const counts = loadCounts();
      const kept = counts.filter((row) => row.kstDay >= kstDay);
      if (kept.length !== counts.length) write(countFile, { counts: kept });
      return counts.length - kept.length;
    },

    listRequestRows: async () => loadUnlocks().requests.map(toRequest),

    listUnlockRows: async () => loadUnlocks().unlocks.map(toUnlock),

    listRewardCounts: async () => loadCounts().map((row) => ({ ...row })),
    // 대조 건수는 TASK-1 이 채운다. 지금은 세지 않는다.
    countAdUnitMismatch: async () => {},
    readAdUnitMismatchCount: async () => 0,
  };
}

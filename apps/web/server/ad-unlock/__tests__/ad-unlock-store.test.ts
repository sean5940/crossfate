// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";

import { createD1AdUnlockStore } from "../d1-store";
import { AD_REWARD_COUNT_FILE_NAME, AD_UNLOCK_FILE_NAME, createFileAdUnlockStore } from "../file-store";
import { createMemoryAdUnlockStore } from "../memory-store";
import { AD_REWARD_COUNT_COLUMNS, type AdUnlockStore, type GrantResult, type RewardCountRow } from "../store";

const TOKEN_A = "a".repeat(32);
const TOKEN_B = "b".repeat(32);
const SUBJECT = "reading-subject-1";
const T0 = new Date("2026-12-01T00:00:00.000Z");
const MINUTE = 60_000;
const DAY = 86_400_000;

const after = (base: Date, ms: number): Date => new Date(base.getTime() + ms);

/** 메모리 저장소는 넣은 차례로, D1 은 키 차례로 건수를 내므로 견줄 때 키 차례로 맞춘다. */
const sortedCounts = (rows: RewardCountRow[]): RewardCountRow[] =>
  [...rows].sort((a, b) => `${a.kstDay}/${a.product}/${a.locale}`.localeCompare(`${b.kstDay}/${b.product}/${b.locale}`));

const tempDirs: string[] = [];

/** 시험마다 새 임시 디렉터리를 만든다. `apps/web/.data` 는 건드리지 않는다. */
function newTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "ad-unlock-file-store-"));
  tempDirs.push(dir);
  return dir;
}

afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

const implementations:[string, () => AdUnlockStore][] = [
  ["메모리", () => createMemoryAdUnlockStore()],
  ["D1", () => createD1AdUnlockStore(sqliteD1())],
  ["파일", () => createFileAdUnlockStore(newTempDir())],
];

interface RequestOverrides {
  token?: string;
  product?: "luck-deep" | "match-deep";
  subjectId?: string;
  locale?: "ko" | "en";
  createdAt?: Date;
}

async function request(store: AdUnlockStore, n: number, overrides: RequestOverrides = {}): Promise<string> {
  const requestId = `request-${String(n).padStart(8, "0")}`;
  await store.createRequest({
    requestId,
    token: TOKEN_A,
    product: "luck-deep",
    subjectId: SUBJECT,
    locale: "ko",
    createdAt: T0,
    ...overrides,
  });
  return requestId;
}

const claim = (store: AdUnlockStore, requestId: string, n: number, now: Date, transactionId = `tx-${n}`) =>
  store.grant({ requestId, transactionId, grantId: `grant-${n}`, now });

describe.each(implementations)("광고로 열기 저장소 %s", (_name, create) => {
  it("창 안의 요청을 확정하면 granted 이고 요청 행·열기 기록·그날 건수가 함께 남는다", async () => {
    const store = create();
    const requestId = await request(store, 1);
    const now = after(T0, 10 * MINUTE);

    const result = await claim(store, requestId, 1, now);

    expect(result).toBe("granted");
    expect(await store.listRequestRows()).toEqual([
      {
        requestId,
        token: TOKEN_A,
        product: "luck-deep",
        subjectId: SUBJECT,
        locale: "ko",
        createdAt: T0,
        grantedAt: now,
        transactionId: "tx-1",
      },
    ]);
    expect(await store.listUnlockRows()).toEqual([
      { token: TOKEN_A, product: "luck-deep", subjectId: SUBJECT, unlockedAt: now, expiresAt: after(now, 30 * DAY) },
    ]);
    expect(await store.listRewardCounts()).toEqual([
      { kstDay: "2026-12-01", product: "luck-deep", locale: "ko", count: 1 },
    ]);
  });

  it("요청한 지 정확히 60분이면 확정되고 건수가 하나 는다", async () => {
    const store = create();
    const requestId = await request(store, 1);

    const result = await claim(store, requestId, 1, after(T0, 60 * MINUTE));

    expect(result).toBe("granted");
    expect((await store.listRewardCounts()).map((row) => row.count)).toEqual([1]);
  });

  it("요청한 지 60분에서 1ms 지났으면 expired_request 이고 열기 기록도 건수도 남지 않는다", async () => {
    const store = create();
    const requestId = await request(store, 1);

    const result = await claim(store, requestId, 1, after(T0, 60 * MINUTE + 1));

    expect(result).toBe("expired_request");
    expect((await store.listRequestRows()).map((row) => [row.grantedAt, row.transactionId])).toEqual([[null, null]]);
    expect([await store.listUnlockRows(), await store.listRewardCounts()]).toEqual([[], []]);
  });

  it("이미 확정된 요청에 다른 transaction_id 로 다시 확정하면 duplicate 이고 건수는 그대로다", async () => {
    const store = create();
    const requestId = await request(store, 1);
    await claim(store, requestId, 1, after(T0, MINUTE));

    const result = await claim(store, requestId, 2, after(T0, 2 * MINUTE));

    expect(result).toBe("duplicate");
    expect((await store.listRewardCounts()).map((row) => row.count)).toEqual([1]);
    expect((await store.listRequestRows()).map((row) => row.transactionId)).toEqual(["tx-1"]);
  });

  it("다른 요청이 쓴 transaction_id 로 확정하면 duplicate 이고 그 요청은 미확정으로 남는다", async () => {
    const store = create();
    const first = await request(store, 1);
    const second = await request(store, 2, { subjectId: "reading-subject-2" });
    await claim(store, first, 1, after(T0, MINUTE), "tx-shared");

    const result = await claim(store, second, 2, after(T0, 2 * MINUTE), "tx-shared");

    expect(result).toBe("duplicate");
    expect((await store.listRequestRows()).map((row) => row.grantedAt === null)).toEqual([false, true]);
    expect((await store.listRewardCounts()).map((row) => row.count)).toEqual([1]);
    expect(await store.listUnlockRows()).toHaveLength(1);
  });

  it("없는 요청 ID 로 확정하면 unknown_request 이고 아무 행도 생기지 않는다", async () => {
    const store = create();

    const result = await claim(store, "request-missing", 1, T0);

    expect(result).toBe("unknown_request");
    expect([await store.listRequestRows(), await store.listUnlockRows(), await store.listRewardCounts()]).toEqual([
      [],
      [],
      [],
    ]);
  });

  it("같은 토큰·상품·대상을 두 번 열면 열기 기록은 한 행이고 만료 시각만 뒤로 늘어난다", async () => {
    const store = create();
    const first = await request(store, 1);
    const secondNow = after(T0, 5 * DAY);
    const second = await request(store, 2, { createdAt: secondNow });
    await claim(store, first, 1, after(T0, MINUTE));

    await claim(store, second, 2, secondNow);

    expect(await store.listUnlockRows()).toEqual([
      { token: TOKEN_A, product: "luck-deep", subjectId: SUBJECT, unlockedAt: secondNow, expiresAt: after(secondNow, 30 * DAY) },
    ]);
    expect((await store.listRewardCounts()).map((row) => [row.kstDay, row.count])).toEqual([
      ["2026-12-01", 1],
      ["2026-12-06", 1],
    ]);
  });

  it("건수는 확정 시각의 한국 날짜로 나뉘어 14:59:59 UTC 는 그날, 15:00:00 UTC 는 다음 날에 쌓인다", async () => {
    const store = create();
    const early = await request(store, 1, { createdAt: new Date("2026-12-01T14:30:00.000Z") });
    const late = await request(store, 2, { subjectId: "reading-subject-2", createdAt: new Date("2026-12-01T14:30:00.000Z") });

    await claim(store, early, 1, new Date("2026-12-01T14:59:59.000Z"));
    await claim(store, late, 2, new Date("2026-12-01T15:00:00.000Z"));

    expect((await store.listRewardCounts()).map((row) => [row.kstDay, row.count])).toEqual([
      ["2026-12-01", 1],
      ["2026-12-02", 1],
    ]);
  });

  it("상품과 언어가 다르면 같은 날이어도 건수 행이 따로 생긴다", async () => {
    const store = create();
    const ko = await request(store, 1);
    const en = await request(store, 2, { locale: "en", subjectId: "reading-subject-2" });
    const match = await request(store, 3, { product: "match-deep", subjectId: "reading-subject-3" });
    const now = after(T0, MINUTE);

    for (const [n, id] of [ko, en, match].entries()) await claim(store, id, n + 1, now);

    expect(sortedCounts(await store.listRewardCounts())).toEqual([
      { kstDay: "2026-12-01", product: "luck-deep", locale: "en", count: 1 },
      { kstDay: "2026-12-01", product: "luck-deep", locale: "ko", count: 1 },
      { kstDay: "2026-12-01", product: "match-deep", locale: "ko", count: 1 },
    ]);
  });

  it("요청 상태는 미확정이면 pending, 확정되면 granted, 창이 지났으면 expired, 토큰이 다르거나 없으면 not_found 다", async () => {
    const store = create();
    const pending = await request(store, 1);
    const granted = await request(store, 2, { subjectId: "reading-subject-2" });
    const now = after(T0, 10 * MINUTE);
    await claim(store, granted, 1, now);

    const statuses = [
      await store.requestStatus(pending, TOKEN_A, now),
      await store.requestStatus(granted, TOKEN_A, now),
      await store.requestStatus(pending, TOKEN_A, after(T0, 60 * MINUTE + 1)),
      await store.requestStatus(pending, TOKEN_B, now),
      await store.requestStatus("request-missing", TOKEN_A, now),
    ];

    expect(statuses).toEqual(["pending", "granted", "expired", "not_found", "not_found"]);
  });

  it("요청한 지 정확히 60분인 미확정 요청은 pending 이다", async () => {
    const store = create();
    const requestId = await request(store, 1);

    expect(await store.requestStatus(requestId, TOKEN_A, after(T0, 60 * MINUTE))).toBe("pending");
  });

  it("열기 기록은 만료 시각 직전까지만 찾아지고 만료 시각 정각에는 null 이다", async () => {
    const store = create();
    const requestId = await request(store, 1);
    const now = after(T0, MINUTE);
    await claim(store, requestId, 1, now);
    const expiresAt = after(now, 30 * DAY);

    const justBefore = await store.findActiveUnlock(TOKEN_A, "luck-deep", SUBJECT, after(expiresAt, -1));
    const atExpiry = await store.findActiveUnlock(TOKEN_A, "luck-deep", SUBJECT, expiresAt);

    expect(justBefore).toEqual({ token: TOKEN_A, product: "luck-deep", subjectId: SUBJECT, unlockedAt: now, expiresAt });
    expect(atExpiry).toBeNull();
  });

  it("보관 기한을 지우면 기준 시각과 같은 행은 남기고 1ms 이른 행만 지운다", async () => {
    const store = create();
    const cutoff = new Date("2026-12-10T00:00:00.000Z");
    await request(store, 1, { createdAt: cutoff });
    await request(store, 2, { createdAt: after(cutoff, -1), subjectId: "reading-subject-2" });

    const removed = await store.purgeRequestsCreatedBefore(cutoff);

    expect(removed).toBe(1);
    expect((await store.listRequestRows()).map((row) => row.requestId)).toEqual(["request-00000001"]);
  });

  it("만료된 열기 기록을 지우면 기준 시각과 같은 만료 행은 남기고 1ms 이른 행만 지운다", async () => {
    const store = create();
    const a = await request(store, 1);
    const b = await request(store, 2, { subjectId: "reading-subject-2" });
    await claim(store, a, 1, T0);
    await claim(store, b, 2, after(T0, 1));
    const cutoff = after(T0, 30 * DAY + 1);

    const removed = await store.purgeUnlocksExpiredBefore(cutoff);

    expect(removed).toBe(1);
    expect((await store.listUnlockRows()).map((row) => row.subjectId)).toEqual(["reading-subject-2"]);
  });

  it("건수 행을 지우면 기준 날짜와 같은 날은 남기고 그 전날만 지운다", async () => {
    const store = create();
    const a = await request(store, 1);
    const b = await request(store, 2, { subjectId: "reading-subject-2", createdAt: new Date("2026-12-01T14:30:00.000Z") });
    await claim(store, a, 1, new Date("2026-12-01T00:30:00.000Z"));
    await claim(store, b, 2, new Date("2026-12-01T15:00:00.000Z"));

    const removed = await store.purgeCountsBefore("2026-12-02");

    expect(removed).toBe(1);
    expect((await store.listRewardCounts()).map((row) => row.kstDay)).toEqual(["2026-12-02"]);
  });

  it("건수 행은 날짜·상품·언어·건수 네 값만 갖는다", async () => {
    const store = create();
    const requestId = await request(store, 1);
    await claim(store, requestId, 1, T0);

    const rows = await store.listRewardCounts();

    expect(rows.map((row) => Object.keys(row).sort())).toEqual([["count", "kstDay", "locale", "product"]]);
  });
});

describe("메모리와 D1 과 파일의 확정 판정", () => {
  it("같은 입력을 차례로 넣으면 결과와 행 목록이 메모리·D1·파일에서 같다", async () => {
    const stores = [
      createMemoryAdUnlockStore(),
      createD1AdUnlockStore(sqliteD1()),
      createFileAdUnlockStore(newTempDir()),
    ];
    const outcomes: GrantResult[][] = [];
    const lists: unknown[] = [];

    for (const store of stores) {
      const a = await request(store, 1);
      const b = await request(store, 2, { subjectId: "reading-subject-2" });
      const c = await request(store, 3, { locale: "en", subjectId: "reading-subject-3" });
      const old = await request(store, 4, { token: TOKEN_B, createdAt: after(T0, -2 * 60 * MINUTE) });
      outcomes.push([
        await claim(store, a, 1, after(T0, MINUTE), "tx-1"),
        await claim(store, a, 2, after(T0, 2 * MINUTE), "tx-2"),
        await claim(store, b, 3, after(T0, 3 * MINUTE), "tx-1"),
        await claim(store, c, 4, after(T0, 4 * MINUTE), "tx-3"),
        await claim(store, old, 5, T0, "tx-4"),
        await claim(store, "request-missing", 6, T0, "tx-5"),
      ]);
      lists.push([
        await store.listRequestRows(),
        await store.listUnlockRows(),
        sortedCounts(await store.listRewardCounts()),
      ]);
    }

    expect(outcomes[0]).toEqual(["granted", "duplicate", "duplicate", "granted", "expired_request", "unknown_request"]);
    expect(outcomes[1]).toEqual(outcomes[0]);
    expect(outcomes[2]).toEqual(outcomes[0]);
    expect(lists[1]).toEqual(lists[0]);
    expect(lists[2]).toEqual(lists[0]);
  });
});

describe("파일 저장소의 파일 구성", () => {
  const TEXT_OF = (dir: string, name: string): string => readFileSync(join(dir, name), "utf8");

  it("확정하면 요청·열기 파일과 건수 파일 둘만 남고 임시 파일은 남지 않는다", async () => {
    const dir = newTempDir();
    const store = createFileAdUnlockStore(dir);
    const requestId = await request(store, 1);

    await claim(store, requestId, 1, after(T0, MINUTE));

    expect(readdirSync(dir).sort()).toEqual([AD_REWARD_COUNT_FILE_NAME, AD_UNLOCK_FILE_NAME]);
  });

  it("건수 파일에는 요청 ID·토큰·결과 ID·거래 ID 글이 없고 요청·열기 파일에는 건수 칸이 없다", async () => {
    const dir = newTempDir();
    const store = createFileAdUnlockStore(dir);
    const requestId = await request(store, 1);
    await claim(store, requestId, 1, after(T0, MINUTE));

    const countText = TEXT_OF(dir, AD_REWARD_COUNT_FILE_NAME);
    const unlockText = TEXT_OF(dir, AD_UNLOCK_FILE_NAME);

    expect([requestId, TOKEN_A, SUBJECT, "tx-1"].filter((value) => countText.includes(value))).toEqual([]);
    expect(["kstDay", "count"].filter((key) => unlockText.includes(key))).toEqual([]);
  });

  it("두 파일이 아직 없으면 빈 기록으로 시작한다", async () => {
    const store = createFileAdUnlockStore(newTempDir());

    expect([await store.listRequestRows(), await store.listUnlockRows(), await store.listRewardCounts()]).toEqual([
      [],
      [],
      [],
    ]);
  });

  it("두 파일의 JSON 이 깨져 있으면 새 요청이 그 위에 기록을 다시 쓰고 건수는 빈 채로 읽힌다", async () => {
    const dir = newTempDir();
    writeFileSync(join(dir, AD_UNLOCK_FILE_NAME), "{ 깨진 json", "utf8");
    writeFileSync(join(dir, AD_REWARD_COUNT_FILE_NAME), "{ 깨진 json", "utf8");
    const store = createFileAdUnlockStore(dir);

    await request(store, 1);

    expect((await store.listRequestRows()).map((row) => row.requestId)).toEqual(["request-00000001"]);
    expect(await store.listRewardCounts()).toEqual([]);
  });

  it("같은 요청을 다른 transaction_id 로 동시에 확정하면 하나만 granted 이고 건수는 1 이다", async () => {
    const store = createFileAdUnlockStore(newTempDir());
    const requestId = await request(store, 1);

    const results = await Promise.all([
      claim(store, requestId, 1, after(T0, MINUTE), "tx-1"),
      claim(store, requestId, 2, after(T0, MINUTE), "tx-2"),
    ]);

    expect([...results].sort()).toEqual(["duplicate", "granted"]);
    expect((await store.listRewardCounts()).map((row) => row.count)).toEqual([1]);
  });

  it("저장소를 다시 열어도 앞서 확정한 기록과 건수가 그대로 읽힌다", async () => {
    const dir = newTempDir();
    const first = createFileAdUnlockStore(dir);
    const requestId = await request(first, 1);
    await claim(first, requestId, 1, after(T0, MINUTE));

    const reopened = createFileAdUnlockStore(dir);

    expect((await reopened.listRequestRows()).map((row) => row.grantedAt)).toEqual([after(T0, MINUTE)]);
    expect((await reopened.listRewardCounts()).map((row) => row.count)).toEqual([1]);
  });
});

describe("D1 이관 0011", () => {
  it("0010 까지 적용한 DB 에는 표 셋이 없고 0011 을 적용하면 건수 표 칸이 상수와 차례까지 같다", async () => {
    const before = await tableColumns(sqliteD1UpTo(10));
    const afterAll = await tableColumns(sqliteD1());

    expect([before["ad_unlock_requests"], before["ad_unlocks"], before["ad_reward_counts"]]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
    expect(afterAll["ad_reward_counts"]).toEqual([...AD_REWARD_COUNT_COLUMNS]);
    expect(afterAll["ad_unlocks"]).toEqual(["browser_token", "product", "subject_id", "unlocked_at", "expires_at"]);
    expect(afterAll["ad_unlock_requests"]).toEqual([
      "request_id",
      "browser_token",
      "product",
      "subject_id",
      "locale",
      "created_at",
      "granted_at",
      "grant_id",
      "transaction_id",
    ]);
  });

  it("상품이나 언어가 목록 밖이면 요청 행도 건수 행도 넣을 수 없다", async () => {
    const db = sqliteD1();
    const badProduct = db
      .prepare(
        "insert into ad_unlock_requests (request_id, browser_token, product, subject_id, locale, created_at) values (?, ?, ?, ?, ?, ?)",
      )
      .bind("r", TOKEN_A, "other", SUBJECT, "ko", T0.toISOString())
      .run();
    const badLocale = db
      .prepare("insert into ad_reward_counts (kst_day, product, locale, reward_count) values (?, ?, ?, ?)")
      .bind("2026-12-01", "luck-deep", "ja", 1)
      .run();

    await expect(badProduct).rejects.toThrow();
    await expect(badLocale).rejects.toThrow();
  });
});

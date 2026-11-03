/**
 * 메인 화면 결과 수 원천의 대역과 시드 도우미다 (테스트 계획 1절 「결과 수 원천」 가~마).
 *
 * - (가)~(다) 고정 값·던짐·지연 대역은 부른 수(`calls`)를 센다.
 * - (라) `d1ReadingWorld` 는 `sqliteD1()` 위에 실제 `createD1ReadingCountSource` 를 올린다.
 * - (마) `fileReadingWorld` 는 임시 폴더 위에 실제 `createFileReadingCountSource` 를 올린다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 결과 수를 부르는 TC 파일이 머리에 아래 줄을 복사한다.
 * server-only 는 두 줄이다. 한 줄만 걸면 루트에서 `This module cannot be imported from a Client Component module` 로 실패한다.
 * 상대 경로는 integration_test/acceptance/epic-20261102/ 바로 아래 TC 파일 기준이다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/server/home/reading-count-source", async (importOriginal) => (await import("./support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()));
 *
 * TC 는 `beforeEach` 에서 `useReadingCountSource(대역)` 으로 원천을 고르고 최상위에 아래 줄을 둔다.
 *
 *   afterEach(resetReadingCountDoubles);
 *
 * 실제 구현을 감싸는 (라)·(마)는 구현 모듈을 값으로 가져오므로 `await import` 로 늦게 불러온다.
 * server-only 대체가 걸리기 전에 이 파일이 불러와져도 던지지 않게 하려는 것이다.
 *
 * 시드는 행을 건건이 `saveReading` 으로 넣지 않는다. 1,000건이 넘는 TC 가 있어서다.
 * D1 은 `db.batch` 한 번으로 넣고 파일은 `store.json` 을 한 번에 쓴다. 지우기는 흉내 내지 않는다(TC 가 실제 삭제 경로를 부른다).
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { D1Database } from "@/lib/db/d1";
import type { ReadingCounts, ReadingCountSource } from "@/server/home/reading-count-source";

import { BIRTH_FIXTURE, NOW_ISO } from "./fixtures";

export type CountingSource = ReadingCountSource & { readonly calls: number };

/** (가) 늘 같은 값을 낸다. */
export function fixedSource(counts: ReadingCounts): CountingSource {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    countReadings: async () => {
      calls += 1;
      return { ...counts };
    },
  };
}

/** (나) 부르면 던진다. */
export function throwingSource(error: Error = new Error("결과 수 읽기 실패")): CountingSource {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    countReadings: async () => {
      calls += 1;
      throw error;
    },
  };
}

/** (다) `ms` 가 지난 뒤에 값을 낸다. 실제 타이머를 쓴다. */
export function delayedSource(counts: ReadingCounts, ms: number): CountingSource {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    countReadings: async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, ms));
      return { ...counts };
    },
  };
}

let held: ReadingCountSource | null = null;

/** 이후 `getReadingCountSource()` 가 낼 원천을 고른다. */
export function useReadingCountSource(source: ReadingCountSource): void {
  held = source;
}

/** 고른 원천을 비운다. TC 파일이 `afterEach` 에서 부른다. */
export function resetReadingCountDoubles(): void {
  held = null;
}

/** `vi.mock` 의 factory 가 돌려줄 모듈 값이다. 다른 export 는 원래 값 그대로다. */
export function readingCountSourceModuleOf<T extends object>(original: T) {
  return {
    ...original,
    getReadingCountSource: (): ReadingCountSource => {
      if (held === null) throw new Error("useReadingCountSource 로 원천을 고르지 않았습니다");
      return held;
    },
  };
}

export interface SeedIds {
  readingIds: string[];
  matchIds: string[];
}

function idsOf(counts: ReadingCounts): SeedIds {
  const pad = (n: number) => String(n + 1).padStart(5, "0");
  return {
    readingIds: Array.from({ length: counts.personal }, (_, i) => `seed-r-${pad(i)}`),
    matchIds: Array.from({ length: counts.match }, (_, i) => `seed-m-${pad(i)}`),
  };
}

/** 궁합은 첫 개인 결과를 양쪽으로 쓴다. 개인 결과가 없으면 가리킬 결과가 없다. */
function assertMatchable(counts: ReadingCounts): void {
  if (counts.match > 0 && counts.personal === 0) throw new Error("궁합을 넣으려면 개인 결과가 한 건 이상 있어야 합니다");
}

/** (라) 이관을 모두 적용한 D1 위의 실제 원천이다. */
export async function d1ReadingWorld(): Promise<{ db: D1Database; source: ReadingCountSource }> {
  const { createD1ReadingCountSource } = await import("@/server/home/reading-count-source");
  // sqliteD1 은 jsdom 의 https 주소 아래에서 이관 파일 경로를 풀지 못해 불러오기부터 던진다. jsdom 파일이 이 모듈을 가져가도 되게 늦게 불러온다.
  const { sqliteD1 } = await import("@/lib/__tests__/sqliteD1");
  const db = sqliteD1();
  return { db, source: createD1ReadingCountSource(db) };
}

/** `readings` 와 `matches` 에 행을 `db.batch` 한 번으로 넣는다. */
export async function seedD1(db: D1Database, counts: ReadingCounts): Promise<SeedIds> {
  assertMatchable(counts);
  const ids = idsOf(counts);
  const input = JSON.stringify(BIRTH_FIXTURE);
  const readings = ids.readingIds.map((id) =>
    db.prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)").bind(id, null, input, NOW_ISO),
  );
  const first = ids.readingIds[0];
  const matches = ids.matchIds.map((id) =>
    db.prepare("insert into matches (id, reading_a, reading_b, created_at) values (?, ?, ?, ?)").bind(id, first, first, NOW_ISO),
  );
  await db.batch([...readings, ...matches]);
  return ids;
}

/** (마) 임시 폴더 위의 실제 파일 원천이다. 폴더는 `removeWorld` 로 지운다. */
export async function fileReadingWorld(): Promise<{ dir: string; source: ReadingCountSource }> {
  const { createFileReadingCountSource } = await import("@/server/home/reading-count-source");
  const dir = await mkdtemp(path.join(tmpdir(), "crossfate-reading-count-"));
  return { dir, source: createFileReadingCountSource(dir) };
}

/** `store.json` 을 `{ readings, matches, purchases }` 꼴로 한 번에 쓴다. 키는 id 다. */
export async function seedFile(dir: string, counts: ReadingCounts): Promise<SeedIds> {
  assertMatchable(counts);
  const ids = idsOf(counts);
  const readings = Object.fromEntries(ids.readingIds.map((id) => [id, { id, input: BIRTH_FIXTURE, createdAt: NOW_ISO }]));
  const first = ids.readingIds[0];
  const matches = Object.fromEntries(ids.matchIds.map((id) => [id, { id, a: first, b: first, createdAt: NOW_ISO }]));
  await writeFile(path.join(dir, "store.json"), JSON.stringify({ readings, matches, purchases: {} }), "utf8");
  return ids;
}

/** 시드 도우미(`fileReadingWorld`)가 쓴 `store.json` 의 읽기·궁합 키 수를 다시 센다. 구현 코드는 거치지 않지만 시드가 쓴 파일을 그대로 읽는 셈이다. */
export async function countSeededFile(dir: string): Promise<ReadingCounts> {
  const parsed = JSON.parse(await readFile(path.join(dir, "store.json"), "utf8")) as { readings: object; matches: object };
  return { personal: Object.keys(parsed.readings).length, match: Object.keys(parsed.matches).length };
}

/** `fileReadingWorld` 가 만든 임시 폴더를 지운다. */
export async function removeWorld(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
}

/**
 * 시험 세계(`createOmikujiTestWorld`)를 만들고 치우는 도우미다 (테스트 계획 1절 「시험 세계」·「시드」).
 *
 * - integration TC 는 `db` 가 `'sqlite'`·`'file'` 두 가지에서 같은 단언으로 돈다. 이름 끝에 `(sqlite)`·`(file)` 을 붙인다(`DB_KINDS`).
 * - widget TC 는 `db: 'memory'` 만 쓴다. jsdom 에서는 `sqliteD1` 모듈이 불러오는 순간 던지므로 시험 파일 머리에
 *   `vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule)` 를 건다.
 * - 파일 세계의 임시 디렉터리는 시험 세계가 경로를 내지 않는다. `TMPDIR` 를 이 도우미가 만든 폴더로 잠시 돌려 그 아래에 두고
 *   `disposeWorlds()` 가 그 폴더째 지운다. 시험은 `afterEach` 에서 `disposeWorlds()` 를 부른다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { createOmikujiTestWorld, seedOmikujiDraw, type OmikujiTestWorld } from "@/test-support/omikuji";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import type { OmikujiDrawIndex, OmikujiGrade } from "@/server/omikuji/grades";

import { DAY0, T0, TOKEN_A } from "./constants";

export type { OmikujiTestWorld };
export type DbKind = "sqlite" | "file";

/** integration TC 가 도는 저장소 구현 둘이다. */
export const DB_KINDS: readonly DbKind[] = ["sqlite", "file"];

const worldRoots: string[] = [];

/** 파일 세계 임시 폴더 이름 머리다. 프로세스마다 달라서 같은 임시 폴더를 쓰는 다른 시험 파일의 폴더와 섞이지 않는다. */
export const WORLD_ROOT_PREFIX = `omikuji-i3-${process.pid}-`;

/** 시험 세계를 만든다. 시각은 기본 `T0` 다. 파일 세계는 `disposeWorlds()` 가 지운다. */
export function makeWorld(db: "sqlite" | "memory" | "file" = "memory", now: string = T0): OmikujiTestWorld {
  if (db !== "file") return createOmikujiTestWorld({ now: new Date(now), db });
  const root = mkdtempSync(path.join(tmpdir(), WORLD_ROOT_PREFIX));
  worldRoots.push(root);
  const previous = process.env.TMPDIR;
  process.env.TMPDIR = root;
  try {
    return createOmikujiTestWorld({ now: new Date(now), db });
  } finally {
    if (previous === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = previous;
  }
}

/** `makeWorld` 가 만든 파일 세계의 임시 폴더를 모두 지운다. */
export function disposeWorlds(): void {
  for (const root of worldRoots.splice(0)) rmSync(root, { recursive: true, force: true });
}

export interface SeedInput {
  grade: OmikujiGrade;
  token?: string;
  kstDay?: DateKey;
  drawIndex?: OmikujiDrawIndex;
  verseNo?: number;
}

/** 시드 한 건이다. 토큰은 `TOKEN_A`, 날짜는 `DAY0`, 회차는 1 이 기본이다. */
export function seed(world: OmikujiTestWorld, input: SeedInput): Promise<DrawRecord> {
  const { grade, token = TOKEN_A, kstDay = DAY0, drawIndex = 1, verseNo } = input;
  const base = { token, kstDay, drawIndex, grade };
  return seedOmikujiDraw(world, verseNo === undefined ? base : { ...base, verseNo });
}

/** 공유 ID 를 한 번 붙여 그 값을 낸다. 이미 붙어 있으면 그 값이다. */
export function sid(world: OmikujiTestWorld, record: Pick<DrawRecord, "drawId">): Promise<string> {
  return world.store.ensureShareId(record.drawId);
}

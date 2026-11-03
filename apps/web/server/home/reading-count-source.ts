/**
 * 메인 화면 결과 수의 조회 지점. 시험이 vi.mock 으로 대체하는 경계다.
 * 지금은 몸체 없는 스텁이라 늘 0건을 돌려준다.
 */
import "server-only";
import type { D1Database } from "@/lib/db/d1";

export interface ReadingCounts {
  personal: number;
  match: number;
}

export interface ReadingCountSource {
  countReadings(): Promise<ReadingCounts>;
}

export function getReadingCountSource(): ReadingCountSource {
  return { countReadings: async () => ({ personal: 0, match: 0 }) };
}

export function createD1ReadingCountSource(db: D1Database): ReadingCountSource {
  void db;
  return { countReadings: async () => ({ personal: 0, match: 0 }) };
}

export function createFileReadingCountSource(dir: string): ReadingCountSource {
  void dir;
  return { countReadings: async () => ({ personal: 0, match: 0 }) };
}

/**
 * 메인 화면 결과 수의 조회 지점. 시험이 vi.mock 으로 대체하는 경계다.
 * D1 구현과 파일 구현이 같은 모양의 수를 낸다.
 */
import "server-only";
import type { D1Database } from "@/lib/db/d1";
import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";

export interface ReadingCounts {
  personal: number;
  match: number;
}

export interface ReadingCountSource {
  countReadings(): Promise<ReadingCounts>;
}

export function getReadingCountSource(): ReadingCountSource {
  const db = d1Binding();
  return db ? createD1ReadingCountSource(db) : createFileReadingCountSource(DATA_DIR);
}

function toCount(value: unknown, what: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${what} 수가 숫자가 아닙니다`);
  }
  return value;
}

export function createD1ReadingCountSource(db: D1Database): ReadingCountSource {
  return {
    countReadings: async () => {
      const [personal, match] = await db.batch<{ n: number }>([
        db.prepare("select count(*) as n from readings"),
        db.prepare("select count(*) as n from matches"),
      ]);
      return {
        personal: toCount(personal?.results[0]?.n, "개인 결과"),
        match: toCount(match?.results[0]?.n, "궁합"),
      };
    },
  };
}

export function createFileReadingCountSource(dir: string): ReadingCountSource {
  return {
    countReadings: async () => {
      // 운영(Workers)에는 node:fs 가 없으므로 이 구현이 실제로 돌 때만 불러온다.
      const { readFile } = await import("node:fs/promises");
      const path = await import("node:path");
      for (const name of ["store.json", "readings.json"]) {
        let text: string;
        try {
          text = await readFile(path.join(dir, name), "utf8");
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
          throw error;
        }
        const parsed = JSON.parse(text) as { readings?: object; matches?: object };
        return {
          personal: Object.keys(parsed.readings ?? {}).length,
          match: Object.keys(parsed.matches ?? {}).length,
        };
      }
      return { personal: 0, match: 0 };
    },
  };
}

/**
 * 메인 화면에 보일 결과 수. 지금은 몸체 없는 스텁이라 늘 null(숨김)을 돌려준다.
 */
import "server-only";
import type { ReadingCountSource } from "./reading-count-source";

export const READING_COUNT_MIN = 100;
export const READING_COUNT_TIMEOUT_MS = 500;
export const READING_COUNT_TTL_MS = 600_000;
export const READING_COUNT_RETRY_AFTER_MS = 60_000;
export const HOME_READING_COUNT_ENV = "HOME_READING_COUNT";

export function isReadingCountEnabled(
  env?: Readonly<Record<string, string | undefined>>,
): boolean {
  void env;
  return false;
}

export interface ReadingCountDeps {
  source?: ReadingCountSource;
  timeoutMs?: number;
  enabled?: boolean;
}

export function getHomeReadingCount(deps?: ReadingCountDeps): Promise<number | null> {
  void deps;
  return Promise.resolve(null);
}

export function resetReadingCountCache(): void {}

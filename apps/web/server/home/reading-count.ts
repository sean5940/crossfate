/**
 * 메인 화면에 보일 결과 수. 개인 결과와 궁합의 합을 500ms 안에 읽고 10분 캐시한다.
 * 합이 100 미만이면 null(숨김)이다. 읽기에 실패해도 null 이다. 어떤 경우에도 던지지 않는다.
 */
import "server-only";
import { getReadingCountSource, type ReadingCountSource } from "./reading-count-source";

export const READING_COUNT_MIN = 100;
export const READING_COUNT_TIMEOUT_MS = 500;
export const READING_COUNT_TTL_MS = 600_000;
export const READING_COUNT_RETRY_AFTER_MS = 60_000;
export const HOME_READING_COUNT_ENV = "HOME_READING_COUNT";

export function isReadingCountEnabled(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return env[HOME_READING_COUNT_ENV] !== "off";
}

export interface ReadingCountDeps {
  source?: ReadingCountSource;
  timeoutMs?: number;
  enabled?: boolean;
}

let cache: { total: number; at: number } | null = null;
let restUntil = 0;
let inflight: Promise<void> | null = null;
let generation = 0;

function startFetch(source: ReadingCountSource): Promise<void> {
  const startedGeneration = generation;
  const run = (async () => {
    try {
      const counts = await source.countReadings();
      if (generation === startedGeneration) {
        cache = { total: counts.personal + counts.match, at: Date.now() };
      }
    } catch (error) {
      if (generation === startedGeneration) restUntil = Date.now() + READING_COUNT_RETRY_AFTER_MS;
      console.error("[home] 결과 수 읽기에 실패했습니다", error);
    } finally {
      if (generation === startedGeneration) inflight = null;
    }
  })();
  inflight = run;
  return run;
}

function visible(total: number): number | null {
  return total >= READING_COUNT_MIN ? total : null;
}

export async function getHomeReadingCount(deps?: ReadingCountDeps): Promise<number | null> {
  try {
    const enabled = deps?.enabled ?? isReadingCountEnabled();
    if (!enabled) return null;

    if (cache && Date.now() - cache.at < READING_COUNT_TTL_MS) return visible(cache.total);
    if (Date.now() < restUntil) return null;

    const pending = inflight ?? startFetch(deps?.source ?? getReadingCountSource());
    const timeoutMs = deps?.timeoutMs ?? READING_COUNT_TIMEOUT_MS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timedOut = new Promise<"timeout">((resolve) => {
      timer = setTimeout(() => resolve("timeout"), timeoutMs);
    });
    const winner = await Promise.race([pending, timedOut]);
    clearTimeout(timer);

    if (winner === "timeout") {
      restUntil = Date.now() + READING_COUNT_RETRY_AFTER_MS;
      return null;
    }
    // 이번 조회가 실패했으면 cache 에는 만료된 옛 값만 남아 있으니 새 값일 때만 쓴다.
    if (cache && Date.now() - cache.at < READING_COUNT_TTL_MS) return visible(cache.total);
    return null;
  } catch (error) {
    restUntil = Date.now() + READING_COUNT_RETRY_AFTER_MS;
    console.error("[home] 결과 수를 읽지 못했습니다", error);
    return null;
  }
}

export function resetReadingCountCache(): void {
  cache = null;
  restUntil = 0;
  inflight = null;
  generation += 1;
}

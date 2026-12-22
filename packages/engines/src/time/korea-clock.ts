/**
 * 한국 벽시계의 이력.
 *
 * 한국은 표준시를 두 번 바꿨고 서머타임을 열두 해 썼다. 출생 시각은 그날 벽에
 * 걸린 시계로 적으므로 어느 순간인지 알려면 그때 오프셋을 알아야 한다.
 */

export interface KoreaClockTransition {
  /** 그때까지 쓰던 시계로 읽은 전환 시각. `YYYY-MM-DDTHH:MM` 꼴이다. */
  startsAtWall: string;
  utcOffsetMinutes: number;
  /** 서머타임 몫을 뺀 표준시의 오프셋. */
  standardOffsetMinutes: number;
  dst: boolean;
}

const row = (
  startsAtWall: string,
  utcOffsetMinutes: number,
  standardOffsetMinutes: number,
): KoreaClockTransition => ({
  startsAtWall,
  utcOffsetMinutes,
  standardOffsetMinutes,
  dst: utcOffsetMinutes !== standardOffsetMinutes,
});

/** 시작 오름차순이다. 첫 행보다 앞선 시각은 첫 행의 오프셋으로 읽는다. */
export const KOREA_CLOCK_HISTORY: readonly KoreaClockTransition[] = [
  row("1912-01-01T00:00", 540, 540),
  row("1948-06-01T00:00", 600, 540),
  row("1948-09-13T00:00", 540, 540),
  row("1949-04-03T00:00", 600, 540),
  row("1949-09-11T00:00", 540, 540),
  row("1950-04-01T00:00", 600, 540),
  row("1950-09-10T00:00", 540, 540),
  row("1951-05-06T00:00", 600, 540),
  row("1951-09-09T00:00", 540, 540),
  row("1954-03-21T00:00", 510, 510),
  row("1955-05-05T00:00", 570, 510),
  row("1955-09-09T00:00", 510, 510),
  row("1956-05-20T00:00", 570, 510),
  row("1956-09-30T00:00", 510, 510),
  row("1957-05-05T00:00", 570, 510),
  row("1957-09-22T00:00", 510, 510),
  row("1958-05-04T00:00", 570, 510),
  row("1958-09-21T00:00", 510, 510),
  row("1959-05-03T00:00", 570, 510),
  row("1959-09-20T00:00", 510, 510),
  row("1960-05-01T00:00", 570, 510),
  row("1960-09-18T00:00", 510, 510),
  row("1961-08-10T00:00", 540, 540),
  row("1987-05-10T02:00", 600, 540),
  row("1987-10-11T03:00", 540, 540),
  row("1988-05-08T02:00", 600, 540),
  row("1988-10-09T03:00", 540, 540),
];

export const KOREA_CLOCK_HISTORY_SOURCE: { name: string; url: string; checkedAt: string } = {
  name: "IANA tz database, asia (Zone Asia/Seoul, Rule ROK)",
  url: "https://data.iana.org/time-zones/tzdb/asia",
  checkedAt: "2026-12-22",
};

export interface KoreaClockReading {
  utcMs: number;
  utcOffsetMinutes: number;
  standardOffsetMinutes: number;
  dst: boolean;
  /** 시계가 앞으로 가서 그날 벽시계에 없던 시각이다. */
  gap: boolean;
  /** 시계가 뒤로 가서 그날 두 번 있던 시각이다. */
  overlap: boolean;
}

const MINUTE_MS = 60_000;

/** 벽시계 글자를 UTC 로 여겨 밀리초로 읽는다. 벽시계끼리 견줄 때만 쓴다. */
const wallMs = (wall: string) => Date.parse(`${wall}:00Z`);

/**
 * 그 벽시계 시각(`YYYY-MM-DD`, `HH:MM`)이 가리키는 순간.
 *
 * 전환 때 없던 시각과 두 번 있던 시각은 모두 전환 직전 오프셋으로 읽는다.
 * 두 번 있던 시각에서는 앞의 순간이 된다.
 */
export function koreaClockAt(date: string, time: string): KoreaClockReading {
  const wall = wallMs(`${date}T${time}`);
  let current = KOREA_CLOCK_HISTORY[0]!;
  let gap = false;
  let overlap = false;

  for (const next of KOREA_CLOCK_HISTORY.slice(1)) {
    const start = wallMs(next.startsAtWall);
    const shift = (next.utcOffsetMinutes - current.utcOffsetMinutes) * MINUTE_MS;
    if (wall < start) {
      overlap = wall >= start + shift;
      break;
    }
    if (wall < start + shift) {
      gap = true;
      break;
    }
    current = next;
  }

  const { utcOffsetMinutes, standardOffsetMinutes, dst } = current;
  return {
    utcMs: wall - utcOffsetMinutes * MINUTE_MS,
    utcOffsetMinutes,
    standardOffsetMinutes,
    dst,
    gap,
    overlap,
  };
}

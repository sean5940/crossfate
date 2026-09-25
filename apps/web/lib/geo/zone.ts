/**
 * 출생지 시간대로 그때의 UTC 시차를 구한다.
 *
 * 시간대 이력은 런타임(Intl)의 tz 데이터베이스를 쓴다. 한국의 1987~88년
 * 서머타임이나 1954~61년의 UTC+8:30 같은 과거 변화가 들어 있다. Node 와
 * Cloudflare Workers(workerd) 모두 전체 이력을 갖고 있다.
 */

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" });
    formatters.set(timeZone, f);
  }
  return f;
}

/** 런타임이 아는 IANA 시간대 이름인가. */
export function isTimeZone(value: string): boolean {
  try {
    formatter(value);
    return true;
  } catch {
    return false;
  }
}

/** 그 UTC 순간에 시간대가 쓰던 시차(분). 1905년 서울의 +8:27:52 같은 값은 분으로 반올림한다. */
export function offsetAt(timeZone: string, utcMs: number): number {
  const name =
    formatter(timeZone)
      .formatToParts(new Date(utcMs))
      .find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = /GMT([+-])(\d{1,2}):?(\d{2})?(?::?(\d{2}))?/.exec(name);
  // "GMT" 만 나오면 시차가 0 이다.
  if (!m) return 0;
  const sign = m[1] === "-" ? -1 : 1;
  const minutes = Number(m[2]) * 60 + Number(m[3] ?? 0) + Number(m[4] ?? 0) / 60;
  return sign * Math.round(minutes);
}

/** 시차를 `UTC+9`, `UTC+8:30`, `UTC-5` 처럼 적는다. */
export function formatUtcOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

const HALF_YEAR_MS = 182 * 86_400_000;

export interface ZoneOffsets {
  /** 그 순간의 실제 시차(분). 서머타임을 넣은 값이다. */
  offset: number;
  /** 그 가운데 서머타임 몫(분). 없으면 0. */
  dst: number;
}

/**
 * 출생지 시계로 `date` `time` 이던 순간의 시차와 서머타임 몫.
 *
 * 시각을 모르면 정오로 본다. 엔진이 시각을 모를 때 쓰는 값과 같다.
 */
export function zoneOffsets(timeZone: string, date: string, time?: string): ZoneOffsets {
  const [y, mo, d] = date.split("-").map(Number);
  const [hh, mm] = (time ?? "12:00").split(":").map(Number);
  const wall = Date.UTC(y!, mo! - 1, d!, hh!, mm!);

  // 시계 시각에서 시차를 빼야 UTC 순간이 나온다. 시차는 그 순간에 달려 있으니 두 번 맞춘다.
  let offset = offsetAt(timeZone, wall);
  offset = offsetAt(timeZone, wall - offset * 60_000);
  const instant = wall - offset * 60_000;

  // tz 데이터가 서머타임 여부를 따로 알려 주지 않는다. 반년 앞뒤 시차보다 높으면
  // 그만큼을 서머타임으로 본다. 표준시가 아예 바뀐 해(한국 1961년)는 한쪽만
  // 달라서 서머타임으로 잡히지 않는다.
  const around = Math.max(
    offsetAt(timeZone, instant - HALF_YEAR_MS),
    offsetAt(timeZone, instant + HALF_YEAR_MS),
  );
  return { offset, dst: Math.max(0, offset - around) };
}

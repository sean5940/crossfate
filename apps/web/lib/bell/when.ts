/** 종 위에 작게 보이는 남은 시간을 정하는 순수 모듈이다. 보는 사람의 시계(그 기기의 시간대)로 센다. */

export interface CalendarDay {
  year: number;
  month: number;
  day: number;
}

export type BellClock =
  /** 새해 직전 10초 */
  | { kind: "final"; seconds: number }
  /** 12월 31일 */
  | { kind: "eve"; hours: number; minutes: number; seconds: number }
  | { kind: "newYear"; days: number; hours: number }
  /** 새해 첫날이다. `fresh` 는 해가 막 바뀌어 종 위에 인사를 크게 보일 때다. */
  | { kind: "firstDay"; fresh: boolean }
  /** 음력 설을 쇠는 언어에서 새해가 된 뒤 설까지 */
  | { kind: "lunar"; days: number }
  | { kind: "lunarToday" }
  /** 새해와 설이 지난 뒤 소원지를 거두는 정월대보름까지. 그날은 0 이다. */
  | { kind: "wishes"; days: number }
  /** 다음 12월 31일이 한 달 넘게 남았을 때 */
  | { kind: "nextEve"; days: number };

const DAY_MS = 86_400_000;
export const FINAL_SECONDS = 10;
/** 해가 바뀐 뒤 종 위에 인사를 크게 보이는 시간(초)이다. */
const FRESH_SECONDS = 10;
const FAR_DAYS = 31;

/** 서머타임이 있는 시간대에서도 하루를 하루로 센다. */
function daysBetween(from: Date, to: Date): number {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utc(to) - utc(from)) / DAY_MS);
}

export function nextNewYear(now: Date): Date {
  return new Date(now.getFullYear() + 1, 0, 1);
}

/**
 * `lunarNewYears` 는 그 언어권의 설날 목록이다. 설을 쇠지 않는 언어는 빈 목록을 준다.
 * `wishesUntil` 은 소원지가 걸려 있는 마지막 날이다. 소원줄이 닫혀 있으면 null 이다.
 */
export function bellClock(now: Date, lunarNewYears: readonly CalendarDay[], wishesUntil: CalendarDay | null = null): BellClock {
  const target = nextNewYear(now);
  const left = target.getTime() - now.getTime();
  if (left <= FINAL_SECONDS * 1000) return { kind: "final", seconds: Math.ceil(left / 1000) };
  if (now.getMonth() === 11 && now.getDate() === 31) {
    const seconds = Math.ceil(left / 1000);
    return { kind: "eve", hours: Math.floor(seconds / 3600), minutes: Math.floor((seconds % 3600) / 60), seconds: seconds % 60 };
  }
  if (now.getMonth() === 0 && now.getDate() === 1) {
    return { kind: "firstDay", fresh: now.getTime() - new Date(now.getFullYear(), 0, 1).getTime() < FRESH_SECONDS * 1000 };
  }
  const lunar = lunarNewYears.find(({ year }) => year === now.getFullYear());
  if (lunar) {
    const days = daysBetween(now, new Date(lunar.year, lunar.month - 1, lunar.day));
    if (days > 0) return { kind: "lunar", days };
    if (days === 0) return { kind: "lunarToday" };
  }
  if (wishesUntil !== null && wishesUntil.year === now.getFullYear()) {
    const days = daysBetween(now, new Date(wishesUntil.year, wishesUntil.month - 1, wishesUntil.day));
    if (days >= 0) return { kind: "wishes", days };
  }
  const toEve = daysBetween(now, new Date(now.getFullYear(), 11, 31));
  if (toEve > FAR_DAYS) return { kind: "nextEve", days: toEve };
  return { kind: "newYear", days: Math.floor(left / DAY_MS), hours: Math.floor((left % DAY_MS) / 3_600_000) };
}

/** 방금 해가 바뀌었는가. 잠든 탭이 뒤늦게 깨어나 한낮에 종이 울리지 않게 몇 초 안일 때만 참이다. */
export function crossedNewYear(previous: Date, now: Date): boolean {
  if (now.getFullYear() !== previous.getFullYear() + 1) return false;
  return now.getTime() - new Date(now.getFullYear(), 0, 1).getTime() < 3000;
}

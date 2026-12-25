/**
 * 우리 집 음력 날짜 명단의 꼴과 저장이다. 이름과 날짜는 브라우저를 떠나지 않는다.
 * 이 탭(`sessionStorage`)에는 늘 남기고 `localStorage` 에는 사람이 켰을 때만 쓴다.
 */
import type { LeapRule, LunarDay } from "@crossfate/engines/anniversary";

import { hasNoLeap } from "./years";

export const FAMILY_KEY = "crossfate:lunar:family:v1";
export const FAMILY_MAX = 12;
export const NAME_MAX = 12;

export type HomeDateKind = "birthday" | "jesa";

export interface HomeDate extends LunarDay {
  id: number;
  name: string;
  kind: HomeDateKind;
  leapRule: LeapRule;
  /** 제사에 전날 밤에 모이는가. */
  eve: boolean;
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const LEAP_RULES: readonly unknown[] = ["plain", "leap", "both"];

export type LunarDayError = "parts" | "day31" | "leapMonth";

export function lunarDayError({ month, day, leap }: LunarDay): LunarDayError | null {
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) return "parts";
  if (day > 30) return "day31";
  return leap && hasNoLeap(month) ? "leapMonth" : null;
}

function readOne(value: unknown, id: number): HomeDate | null {
  if (typeof value !== "object" || value === null) return null;
  const { name, kind, month, day, leap, leapRule, eve } = value as Record<string, unknown>;
  if (typeof name !== "string" || (kind !== "birthday" && kind !== "jesa") || typeof leap !== "boolean" || typeof eve !== "boolean") return null;
  if (typeof month !== "number" || typeof day !== "number" || !LEAP_RULES.includes(leapRule)) return null;
  if (lunarDayError({ month, day, leap }) !== null) return null;
  return { id, name: name.slice(0, NAME_MAX), kind, month, day, leap, leapRule: leapRule as LeapRule, eve: kind === "jesa" && eve };
}

/** 한 줄이라도 꼴이 틀리면 통째로 버린다. */
export function parseFamily(raw: string | null): readonly HomeDate[] {
  if (raw === null) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list) || list.length > FAMILY_MAX) return [];
    const dates = list.map(readOne);
    return dates.every((date) => date !== null) ? dates : [];
  } catch {
    return [];
  }
}

const familyText = (dates: readonly HomeDate[]): string => JSON.stringify(dates.map(({ name, kind, month, day, leap, leapRule, eve }) => ({ name, kind, month, day, leap, leapRule, eve })));

/** 저장소가 막혔거나 꽉 차도 던지지 않는다. */
function quietly<T>(run: () => T, otherwise: T): T {
  try {
    return run();
  } catch {
    return otherwise;
  }
}

/** 저장소가 막힌 브라우저에서는 이름을 읽는 것만으로 예외가 난다. */
export function browserStores(): { tab: Store | null; kept: Store | null } {
  return { tab: quietly(() => window.sessionStorage, null), kept: quietly(() => window.localStorage, null) };
}

export interface StoredFamily {
  dates: readonly HomeDate[];
  keep: boolean;
}

/** 이 탭의 것이 먼저다. 남겨 둔 것이 있으면 `keep` 이 켜진 채로 시작한다. */
export function readFamily({ tab, kept }: { tab: Store | null; kept: Store | null }): StoredFamily {
  const read = (store: Store | null) => quietly(() => store?.getItem(FAMILY_KEY) ?? null, null);
  const keptText = read(kept);
  const here = parseFamily(read(tab));
  return { dates: here.length > 0 ? here : parseFamily(keptText), keep: keptText !== null };
}

export function writeFamily({ tab, kept }: { tab: Store | null; kept: Store | null }, { dates, keep }: StoredFamily): void {
  const put = (store: Store | null, on: boolean) =>
    quietly(() => (on ? store?.setItem(FAMILY_KEY, familyText(dates)) : store?.removeItem(FAMILY_KEY)), undefined);
  put(tab, dates.length > 0);
  put(kept, keep && dates.length > 0);
}

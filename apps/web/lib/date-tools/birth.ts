/**
 * 세 화면이 함께 쓰는 출생 입력의 검사와 저장(ADR-0081 6절).
 * 첫 묶음에 들어가므로 엔진에서는 타입만 가져온다.
 */
import type { BirthInput } from "@crossfate/engines";
import type { DateKey } from "@crossfate/engines/date-tools";

import { SEOUL, parseGender, parseTime } from "../birth-value";
import { parsePlace, type ParsedPlace } from "../geo/place";
import { zoneOffsets } from "../geo/zone";

/** 입력 칸의 값 그대로다. 고르지 않은 값은 빈 문자열이다. */
export interface DateToolBirthDraft {
  year: string;
  month: string;
  day: string;
  /** `parseTime` 이 받는 네 자리 `HHmm` 이다. */
  time: string;
  /**
   * 출생지 칸이 보내는 `PlaceFields` 여섯 값을 `나라|도시 아이디|이름|위도|경도|시간대` 차례로 이은 글이다.
   * 도시 아이디만 담으면 검사 함수가 도시 파일을 받아야 좌표를 안다.
   */
  place: string;
  gender: "" | "female" | "male";
}

export type BirthDraftError = "empty" | "invalid_date" | "future" | "out_of_range";

function placeOf(value: string): ParsedPlace | null {
  const [country = "", city = "", name = "", lat = "", lon = "", tz = ""] = value.split("|");
  return parsePlace({ country, city, name, lat, lon, tz });
}

/** 달력에 있는 날이면 `YYYY-MM-DD` 다. */
function dateKeyOf(year: string, month: string, day: string): DateKey | null {
  if (![year, month, day].every((part) => /^\d+$/.test(part))) return null;
  const [y, m, d] = [Number(year), Number(month), Number(day)];
  // `Date.UTC` 는 0~99년을 1900년대로 읽어 해를 따로 넣는다.
  const probe = new Date(0);
  probe.setUTCFullYear(y, m - 1, d);
  if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return [String(y).padStart(4, "0"), String(m).padStart(2, "0"), String(d).padStart(2, "0")].join("-");
}

/** 태어난 해의 한계는 엔진이 판정한다. 그래서 1900년 앞을 막는 `parseDate` 를 부르지 않는다. */
export function checkBirthDraft(
  draft: DateToolBirthDraft,
  today: DateKey,
):
  | { ok: true; input: BirthInput }
  | { ok: false; error: Exclude<BirthDraftError, "out_of_range">; field: "year" | "month" | "day" } {
  const [year, month, day] = [draft.year.trim(), draft.month.trim(), draft.day.trim()];
  if (!year) return { ok: false, error: "empty", field: "year" };
  if (!month) return { ok: false, error: "empty", field: "month" };
  if (!day) return { ok: false, error: "empty", field: "day" };

  const date = dateKeyOf(year, month, day);
  if (!date) return { ok: false, error: "invalid_date", field: "day" };
  // 해가 다섯 자리면 글자 차례가 날짜 차례와 달라 해부터 견준다.
  if (date.length > today.length || date > today) return { ok: false, error: "future", field: "year" };

  const time = parseTime(draft.time);
  const gender = parseGender(draft.gender);
  const place = draft.place ? placeOf(draft.place) : null;
  const input: BirthInput = { date, ...(time ? { time } : {}), ...SEOUL, ...(gender ? { gender } : {}) };
  if (place) {
    const { offset, dst } = zoneOffsets(place.place.tz, date, time ?? undefined);
    Object.assign(input, { lat: place.lat, lon: place.lon, tzOffsetMinutes: offset, place: place.place });
    if (dst) input.dstMinutes = dst;
  }
  return { ok: true, input };
}

export const DATE_TOOL_BIRTH_STORAGE_KEY = "crossfate:date-tools:birth:v1";

function isDraft(value: unknown): value is DateToolBirthDraft {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  const { place, gender } = draft;
  return (
    ["year", "month", "day", "time"].every((key) => typeof draft[key] === "string") &&
    typeof place === "string" &&
    (place === "" || placeOf(place) !== null) &&
    (gender === "" || gender === "female" || gender === "male")
  );
}

/** 저장소가 막힌 브라우저에서는 이름을 읽는 것만으로 예외가 난다. */
export function tabStorage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** 꼴이 틀리거나 읽다 예외가 나면 null 이다. */
export function readStoredBirth(storage: Pick<Storage, "getItem"> | null): DateToolBirthDraft | null {
  try {
    const value: unknown = JSON.parse(storage?.getItem(DATE_TOOL_BIRTH_STORAGE_KEY) ?? "null");
    return isDraft(value) ? value : null;
  } catch {
    return null;
  }
}

/** 저장하지 못해도 예외를 던지지 않는다. 이어 쓰기만 안 될 뿐 결과는 그대로 보인다. */
export function storeBirth(storage: Pick<Storage, "setItem"> | null, draft: DateToolBirthDraft): void {
  try {
    storage?.setItem(DATE_TOOL_BIRTH_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // 저장소가 막혔거나 꽉 찼다.
  }
}

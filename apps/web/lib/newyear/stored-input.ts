/**
 * 이 탭에 둔 신년 입력을 읽는 곳이다. 신년 결과 화면과 생년월일 폼이 함께 쓴다.
 * `server/newyear/constants` 가 엔진을 가져오므로 생년월일 폼은 이 파일을 따로 불러온다.
 */
import { consentsNotGiven, requiredBirthConsents } from "@/lib/birth-consent";
import { formatBirthDate } from "@/lib/inputFormat";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import { isFutureBirthDate } from "@/server/age-gate/age";
import { validateNewyearInput, type NewyearFormInput } from "@/server/newyear/input";

/**
 * 저장소가 막혔거나 모양이 다르면 null 이다. 값의 옳고 그름은 서버가 본다.
 * 동의를 받지 않는 언어에서 넣은 입력을 들고 받는 언어로 옮겨 오면 null 이다. 동의 없이 생년월일을 보내지 않는다.
 */
export function readStoredNewyearInput(locale: string): NewyearFormInput | null {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY) ?? "null");
    if (typeof stored !== "object" || stored === null) return null;
    const { mode, calendar, year, month, day, leap, consents: checked } = stored as Record<string, unknown>;
    if (consentsNotGiven(locale, checked).length > 0) return null;
    const consents = requiredBirthConsents(locale);
    const given = consents.length > 0 ? { consents } : {};
    if (typeof year !== "string") return null;
    if (mode === "year") return { mode, year, ...given };
    if (mode !== "date" || typeof month !== "string" || typeof day !== "string") return null;
    if (calendar !== "solar" && calendar !== "lunar") return null;
    return { mode, calendar, year, month, day, leap: leap === true, ...given };
  } catch {
    return null;
  }
}

/** 생년월일 폼에 채울 값이다. `date` 는 날짜 칸을 벗어났을 때의 꼴(`1994.03.15`)이다. */
export interface CarriedBirth {
  date: string;
  calendar: "solar" | "lunar";
  leap: boolean;
}

/** 태어난 해만 넣었거나 생년월일 폼이 받지 않을 날짜면 null 이다. 신년 운세는 아직 오지 않은 날도 받지만 그 폼은 받지 않는다. */
export function readCarriedBirth(locale: string): CarriedBirth | null {
  const input = readStoredNewyearInput(locale);
  if (input === null || input.mode !== "date" || Object.keys(validateNewyearInput(input)).length > 0) return null;
  const { calendar, year, month, day, leap } = input;
  if (calendar === "solar" ? !isSolarDay(Number(year), Number(month), Number(day)) : Number(day) > 30) return null;
  // 음력 날짜는 늘 같은 날의 양력보다 이르다. 음력으로 적은 날이 오늘보다 뒤면 양력으로도 뒤다.
  const iso = `${year.trim()}-${month.trim().padStart(2, "0")}-${day.trim().padStart(2, "0")}`;
  if (isFutureBirthDate(iso, new Date())) return null;
  return { date: formatBirthDate(iso), calendar, leap: calendar === "lunar" && leap };
}

/** 양력 달력에 있는 날인지 본다. 음력은 2월 30일도 있어 이것으로 거르지 않는다. 그해에 있는 음력 날인지는 폼의 서버 검사(`toSolarDate`)가 본다. */
function isSolarDay(year: number, month: number, day: number): boolean {
  const probe = new Date(Date.UTC(year, month - 1, day));
  return probe.getUTCMonth() === month - 1 && probe.getUTCDate() === day;
}

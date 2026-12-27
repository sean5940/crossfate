/**
 * 음력 생일을 양력으로 바꾼다. 서버의 `/birth` 와 브라우저의 두 생일 궁합이 함께 써서 같은 생일이 같은 날이 된다.
 */
import { lunarCalendarOffset, lunarToSolar, solarToLunar, type LunarCalendar } from "@crossfate/engines";

export type LunarBirthError = "noLeapMonth" | "badLunarDate";

/**
 * 음력으로 들어온 날짜를 양력으로 바꾼다.
 *
 * 엔진은 양력만 다룬다. 달력 변환을 여기서 끝내두면 계산하는 쪽이 달력을
 * 몰라도 된다. 한국·중국·베트남 음력은 날짜를 가르는 시간대가 달라서
 * `lunar` 로 어느 나라 달력인지 받는다.
 */
export function toSolarDate(date: string, leap: boolean, lunar: LunarCalendar): { ok: true; date: string } | { ok: false; error: LunarBirthError } {
  const [y, m, d] = date.split("-").map(Number);
  const offset = lunarCalendarOffset(lunar, y!);

  let solar;
  try {
    solar = lunarToSolar({ year: y!, month: m!, day: d!, leap }, offset);
  } catch {
    // 그해에 없는 달이다. 윤달이 없는 달에 윤달을 고른 경우다.
    return { ok: false, error: leap ? "noLeapMonth" : "badLunarDate" };
  }
  // 엔진은 29일까지인 달의 30일을 다음 달 1일로 돌려준다. 되돌려 봐서 그날이 아니면 없는 날이다.
  if (solarToLunar(solar, offset).day !== d) return { ok: false, error: "badLunarDate" };

  const pad = (n: number) => String(n).padStart(2, "0");
  return { ok: true, date: `${solar.year}-${pad(solar.month)}-${pad(solar.day)}` };
}

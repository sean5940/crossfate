/**
 * 출생 입력 값을 읽는 조각. 엔진 코드를 import 하지 않아 브라우저 첫 묶음에 넣어도 가볍다.
 * 서버 폼 파싱(`parse.ts`)과 만세력·일진·택일 화면(`date-tools/birth.ts`)이 함께 쓴다.
 */
import type { Gender } from "@crossfate/engines";

import { plainDigits } from "./plain-digits";

/** 출생지 값이 오지 않았을 때 쓰는 서울 기준값. 출생지 입력이 생기기 전에는 늘 이 값이었다. */
export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };

/** 시와 분에 붙는 글자다(한국어·일본어·중국어·태국어의 단위와 `09h30` 의 h). 떼고 읽어도 뜻이 같다. */
const TIME_UNITS = /[시분h\u6642\u5206\u9ede\u70b9\u0e19]/g;
/** 오전과 오후를 적는 말이다. 이스케이프한 것은 차례로 일본어와 중국어다. */
const HALF_DAYS = new Map<string, "am" | "pm">([
  ["am", "am"], ["a", "am"], ["오전", "am"], ["\u5348\u524d", "am"], ["\u4e0a\u5348", "am"],
  ["pm", "pm"], ["p", "pm"], ["오후", "pm"], ["\u5348\u5f8c", "pm"], ["\u4e0b\u5348", "pm"],
]);
const JAPANESE_HALF_DAY = /\u5348[\u524d\u5f8c]/;

/** 시각에 섞인 말에서 단위를 뗀 것이다. `11:59 p.m.` 은 `pm`, `0930` 은 빈 글이다. */
const wordIn = (raw: string): string => raw.toLowerCase().replace(/[^\p{L}]/gu, "").replace(TIME_UNITS, "");

/** `11:59 PM`, `오후 9:30` 처럼 오전이나 오후를 함께 적었는지 본다. */
export const writesHalfDay = (raw: string): boolean => HALF_DAYS.has(wordIn(raw));

/** 오전·오후를 뗀 시를 24시간제로 바꾼다. 말이 안 되면 null 이다. */
function hourOf(h: number, half: "am" | "pm", raw: string): number | null {
  // 일본어의 12시는 낮과 밤으로 갈려 읽힌다.
  if (h === 12 && JAPANESE_HALF_DAY.test(raw)) return null;
  if (half === "pm") return h < 12 ? h + 12 : h;
  return h > 12 ? null : h % 12;
}

/**
 * `0930` 같은 네 자리를 `09:30`으로 바꾼다. `9:30 PM` 처럼 오전이나 오후를 적은 시각도 읽는다.
 * 뜻을 모르는 말이 섞였으면 받지 않는다. 숫자만 골라 읽으면 `11:59 PM` 이 오전이 된다.
 */
export function parseTime(raw: string): string | null {
  const digits = plainDigits(raw).replace(/\D/g, "");
  const word = wordIn(raw);
  const half = HALF_DAYS.get(word);
  if (word !== "" && half === undefined) return null;
  // 오전이나 오후를 적었으면 `9:30` 과 `9` 도 한 가지로 읽힌다.
  if (half === undefined ? digits.length !== 4 : digits.length === 0 || digits.length > 4) return null;

  const cut = digits.length > 2 ? digits.length - 2 : digits.length;
  const written = Number(digits.slice(0, cut));
  const h = half === undefined ? written : hourOf(written, half, raw);
  const min = Number(digits.slice(cut));
  if (h === null || h > 23 || min > 59) return null;

  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/** 폼에서 온 성별 값을 가려 받는다. 밝히지 않으면 그대로 둔다. */
export function parseGender(raw: string): Gender | undefined {
  return raw === "male" || raw === "female" ? raw : undefined;
}

/**
 * 출생 입력 값을 읽는 조각. 엔진 코드를 import 하지 않아 브라우저 첫 묶음에 넣어도 가볍다.
 * 서버 폼 파싱(`parse.ts`)과 만세력·일진·택일 화면(`date-tools/birth.ts`)이 함께 쓴다.
 */
import type { Gender } from "@crossfate/engines";

/** 출생지 값이 오지 않았을 때 쓰는 서울 기준값. 출생지 입력이 생기기 전에는 늘 이 값이었다. */
export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };

/** `0930` 같은 네 자리를 `09:30`으로 바꾼다. */
export function parseTime(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 4) return null;

  const h = Number(digits.slice(0, 2));
  const min = Number(digits.slice(2, 4));
  if (h > 23 || min > 59) return null;

  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/** 폼에서 온 성별 값을 가려 받는다. 밝히지 않으면 그대로 둔다. */
export function parseGender(raw: string): Gender | undefined {
  return raw === "male" || raw === "female" ? raw : undefined;
}

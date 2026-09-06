/**
 * 입력 폼 파싱.
 *
 * 서버 액션에서 분리해 둔다. 액션 안에 두면 테스트가 Next 런타임을 띄워야
 * 하는데, 여기서 걸러야 할 것은 사용자가 넣는 값이지 프레임워크가 아니다.
 */

import type { BirthInput, Gender } from "@crossfate/engines";

/** 서울 기준값. 출생지를 세밀하게 받지 않는 대신 시간대만 맞춘다. */
export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };

/**
 * 연월일 세 조각을 꺼낸다.
 *
 * 안내는 여덟 자리로 하지만 다른 데서 복사해 붙이는 사람이 있다.
 * `1994. 3. 15.`처럼 한 자리 월일에 구분자가 붙은 형태도 받는다.
 */
function splitDateParts(raw: string): [number, number, number] | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) {
    return [
      Number(digits.slice(0, 4)),
      Number(digits.slice(4, 6)),
      Number(digits.slice(6, 8)),
    ];
  }

  const parts = raw.split(/\D+/).filter(Boolean);
  if (parts.length === 3 && parts[0]!.length === 4) {
    return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
  }

  return null;
}

/** `19940315` 같은 입력을 `1994-03-15`로 바꾼다. */
export function parseDate(raw: string): string | null {
  const parts = splitDateParts(raw);
  if (!parts) return null;

  const [y, m, d] = parts;

  if (y < 1900 || y > 2100) return null;
  if (m < 1 || m > 12) return null;
  if (d < 1 || d > 31) return null;

  // 2월 30일 같은 값을 걸러낸다.
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** `0930` 같은 네 자리를 `09:30`으로 바꾼다. */
export function parseTime(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 4) return null;

  const h = Number(digits.slice(0, 2));
  const min = Number(digits.slice(2, 4));
  if (h > 23 || min > 59) return null;

  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export type ParseResult =
  | { ok: true; input: BirthInput }
  | { ok: false; error: string };

/** 폼에서 온 성별 값을 가려 받는다. 밝히지 않으면 그대로 둔다. */
export function parseGender(raw: string): Gender | undefined {
  return raw === "male" || raw === "female" ? raw : undefined;
}

/** 폼 값 묶음을 계산 입력으로 바꾼다. */
export function parseBirthFields(fields: {
  date: string;
  time: string;
  unknownTime: boolean;
  gender?: string;
}): ParseResult {
  const date = parseDate(fields.date);
  if (!date) {
    return { ok: false, error: "생년월일을 숫자 여덟 자리로 정확히 입력해 주세요." };
  }

  const gender = parseGender(fields.gender ?? "");
  const base = { date, ...SEOUL, ...(gender ? { gender } : {}) };

  const raw = fields.time.trim();
  if (fields.unknownTime || !raw) {
    return { ok: true, input: base };
  }

  const time = parseTime(raw);
  if (!time) {
    return { ok: false, error: "태어난 시간을 24시간제 네 자리로 입력해 주세요." };
  }

  return { ok: true, input: { ...base, time } };
}

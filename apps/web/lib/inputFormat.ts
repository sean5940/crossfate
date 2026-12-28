/**
 * 생년월일·출생 시각 칸을 벗어날 때 보여 줄 모양.
 *
 * 화면에 보이는 값만 다듬는다. 서버는 `parse.ts` 가 숫자만 뽑아 읽으므로
 * 여기서 만든 `1994.03.15`, `07:20` 도 숫자로 적은 값과 똑같이 읽힌다.
 * 형식이 맞지 않는 값은 그대로 돌려준다. 틀렸는지는 제출 때 `parse.ts` 가 가른다.
 */
import { parseTime, writesHalfDay } from "./birth-value";
import { plainDigits } from "./plain-digits";

/** 날짜 칸에 적을 수 있는 글자. 숫자와 구분자, `1994년 3월 15일` 의 단위 글자다. */
const DATE_CHARS = /^[\d\s.\-/년월일]+$/;

/** 시각 칸에 적을 수 있는 글자. 숫자와 구분자다. */
const TIME_CHARS = /^[\d\s:.]+$/;

/**
 * 연월일을 `YYYY.MM.DD` 로 바꾼다.
 *
 * 숫자 여덟 자리이거나 연도 네 자리에 월·일이 한두 자리인 세 덩어리일 때만 바꾼다.
 * `parseDate` 가 읽는 모양과 같아서 바꾸기 전과 뒤의 판정이 달라지지 않는다.
 */
export function formatBirthDate(raw: string): string {
  const text = plainDigits(raw).trim();
  if (!DATE_CHARS.test(text)) return raw;

  const digits = text.replace(/\D/g, "");
  if (digits.length === 8) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6, 8)}`;
  }

  const parts = text.split(/\D+/).filter(Boolean);
  const [y, m, d] = parts;
  if (parts.length === 3 && y!.length === 4 && m!.length <= 2 && d!.length <= 2) {
    return `${y}.${m!.padStart(2, "0")}.${d!.padStart(2, "0")}`;
  }

  return raw;
}

/** 이 나이가 안 되는 해는 두 자리에서 풀지 않는다. */
const CHILD_YEARS = 14;

/**
 * 해를 두 자리로 적은 생년월일(`940315`, `94. 3. 15`)의 해를 네 자리로 바꾼다. 한국어 화면에서만 부른다.
 *
 * 일본은 연호 해를, 대만은 민국 해를 같은 꼴로 적는다. 다른 언어에서 풀면 틀린 해가 된다.
 * 올해보다 큰 두 자리는 1900년대다. 열네 살이 안 되는 해가 나오면 그대로 둔다. `200312` 처럼 여덟 자리를 치다 만 값이다.
 */
function withFullYear(raw: string, now: Date): string {
  const text = raw.trim();
  if (!DATE_CHARS.test(text)) return raw;

  const parts = /^\d{6}$/.test(text) ? [text.slice(0, 2), text.slice(2, 4), text.slice(4)] : text.split(/\D+/).filter(Boolean);
  const [y, m, d] = parts;
  if (parts.length !== 3 || y!.length !== 2 || Number(m) < 1 || Number(m) > 12 || Number(d) < 1 || Number(d) > 31) return raw;

  const thisYear = now.getFullYear() % 100;
  if (Number(y) > thisYear) return `19${y}.${m}.${d}`;
  return Number(y) <= thisYear - CHILD_YEARS ? `20${y}.${m}.${d}` : raw;
}

export const BUDDHIST_OFFSET = 543;
const MINGUO_OFFSET = 1911;

/**
 * 태국의 불기와 대만의 민국 해를 서기로 바꾼다. 그 밖의 값은 받은 그대로 돌려준다.
 *
 * 받는 범위는 서기 1900~2100년이다. 불기로는 2443~2643 이라 서기 해와 겹치지 않는다.
 * 민국 해는 세 자리(`083`)만 바꾼다. 서기 해의 앞 세 자리는 190 부터라 치는 도중에 바뀌지 않는다.
 * 두 자리(`83`)는 홍콩에서 서기를 줄인 꼴로도 읽혀 바꾸지 않는다.
 */
export function westernYear(raw: string, locale: string): string {
  const text = raw.trim();
  const year = Number(text);
  if (locale === "th" && /^\d{4}$/.test(text) && year >= 1900 + BUDDHIST_OFFSET && year <= 2100 + BUDDHIST_OFFSET) {
    return String(year - BUDDHIST_OFFSET);
  }
  if (locale === "zh-hant" && /^\d{3}$/.test(text) && year >= 1 && year <= 188) return String(year + MINGUO_OFFSET);
  return raw;
}

/** 해가 앞에 오는 꼴이다. 숫자만 적은 꼴과 구분자로 나눈 꼴이 있다. 태국어의 세 자리 해는 아래의 범위 검사에서 걸러진다. */
const YEAR_FIRST = [/^(\d{3,4})(\d\d)(\d\d)$/, /^(\d{3,4}) (\d\d?) (\d\d?)$/];
/** 날이 앞에 오는 꼴이다. */
const DAY_FIRST = [/^(\d\d)(\d\d)(\d{4})$/, /^(\d\d?) (\d\d?) (\d{4})$/];

/** 태국어·번체 화면에 적은 생년월일을 서기 `YYYY.MM.DD` 로 바꾼다. 어느 꼴로도 읽히지 않으면 받은 그대로다. */
function withWesternYear(raw: string, locale: string): string {
  const text = plainDigits(raw).trim();
  if (!DATE_CHARS.test(text)) return raw;
  const parts = text.split(/\D+/).filter(Boolean).join(" ");
  const read = (patterns: readonly RegExp[]) => patterns.map((pattern) => pattern.exec(parts)?.slice(1)).find(Boolean) ?? [];
  // 해가 앞에 오는 꼴을 먼저 본다.
  for (const [y = "", m = "", d = ""] of [read(YEAR_FIRST), read(DAY_FIRST).reverse()]) {
    const year = westernYear(y, locale);
    const inRange = Number(year) >= 1900 && Number(year) <= 2100;
    if (inRange && Number(m) >= 1 && Number(m) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${year}.${m.padStart(2, "0")}.${d.padStart(2, "0")}`;
    }
  }
  return raw;
}

/**
 * 그 언어 사람이 적는 꼴의 생년월일을 서기 네 자리 해로 바꾼다. 화면에 보일 때와 보내기 전에 부른다.
 *
 * 한국어는 두 자리 해를 채우고, 태국어는 불기를, 번체는 민국 해를 서기로 바꾼다. 태국어와 번체는 날이 앞에 오는 꼴도 받는다.
 * 다른 언어의 값은 건드리지 않는다.
 */
export function toWesternBirthDate(raw: string, locale: string, now: Date): string {
  if (locale === "ko") return withFullYear(raw, now);
  return locale === "th" || locale === "zh-hant" ? withWesternYear(raw, locale) : raw;
}

/** 생년월일 칸의 보기 글자다. 태국어 칸은 불기로 보인다. */
export function birthDateExample(locale: string): string {
  return locale === "th" ? "25370315" : "19940315";
}

/**
 * 숫자 네 자리를 `HH:MM` 으로 바꾼다. `parseTime` 이 세 자리를 받지 않으므로 세 자리는 건드리지 않는다.
 * 오전이나 오후를 적은 값은 읽은 시각을 24시간제로 보여 준다. 잘못 읽었으면 손님이 그 자리에서 안다.
 */
export function formatBirthTime(raw: string): string {
  const text = plainDigits(raw).trim();
  if (writesHalfDay(text)) return parseTime(text) ?? raw;
  if (!TIME_CHARS.test(text)) return raw;

  const digits = text.replace(/\D/g, "");
  if (digits.length !== 4) return raw;

  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
}

/**
 * 생년월일·출생 시각 칸을 벗어날 때 보여 줄 모양.
 *
 * 화면에 보이는 값만 다듬는다. 서버는 `parse.ts` 가 숫자만 뽑아 읽으므로
 * 여기서 만든 `1994.03.15`, `07:20` 도 숫자로 적은 값과 똑같이 읽힌다.
 * 형식이 맞지 않는 값은 그대로 돌려준다. 틀렸는지는 제출 때 `parse.ts` 가 가른다.
 */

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
  const text = raw.trim();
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

/** 숫자 네 자리를 `HH:MM` 으로 바꾼다. `parseTime` 이 세 자리를 받지 않으므로 세 자리는 건드리지 않는다. */
export function formatBirthTime(raw: string): string {
  const text = raw.trim();
  if (!TIME_CHARS.test(text)) return raw;

  const digits = text.replace(/\D/g, "");
  if (digits.length !== 4) return raw;

  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
}

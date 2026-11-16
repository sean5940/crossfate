/**
 * 분석 이벤트 매개변수에 나이를 드러내는 키가 섞이지 않게 막는 목록이다 (ADR-0036 2.7). 순수 값뿐이다.
 */
export const AGE_SIGNAL_PARAM_DENYLIST: readonly string[] = [
  "birth_date",
  "birth_year",
  "age",
  "age_band",
  "under_age",
  "min_age",
];

/** 키를 `_`·`-` 로 쪼갠 소문자 낱말 열이다. */
function tokens(key: string): string[] {
  return key.toLowerCase().split(/[_-]+/).filter((token) => token !== "");
}

/** `needle` 낱말 열이 `haystack` 안에 이어서 들어 있으면 참이다. */
function containsRun(haystack: readonly string[], needle: readonly string[]): boolean {
  for (let start = 0; start + needle.length <= haystack.length; start += 1) {
    if (needle.every((token, i) => haystack[start + i] === token)) return true;
  }
  return false;
}

/**
 * 이벤트마다 매개변수 키를 보고 금지 낱말이 든 키를 `"<이벤트>.<키>"` 로 모은다.
 * 낱말 단위로 견주므로 `age`·`under_age` 는 걸리고 글자만 겹치는 `page_url`·`stage` 는 걸리지 않는다.
 */
export function ageSignalParamKeys(params: Readonly<Record<string, readonly string[]>>): readonly string[] {
  const denied = AGE_SIGNAL_PARAM_DENYLIST.map(tokens);
  const found: string[] = [];
  for (const [event, keys] of Object.entries(params)) {
    for (const key of keys) {
      const keyTokens = tokens(key);
      if (denied.some((word) => containsRun(keyTokens, word))) found.push(`${event}.${key}`);
    }
  }
  return found;
}

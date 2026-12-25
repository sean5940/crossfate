/** 입력 칸의 `maxLength` 와 같은 수다. */
const NICKNAME_MAX = 12;

/** 줄바꿈과 제어 글자, 글의 방향을 바꾸는 글자, 폭이 없어 보이지 않는 글자다. */
const HIDDEN = /[\p{Cc}\u061c\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]/gu;

/**
 * 닉네임을 화면에 낼 수 있는 꼴로 다듬는다. 남는 글자가 없으면 undefined 다.
 * 닉네임은 다른 사람의 화면에도 나온다. 폼을 거치지 않은 요청과 예전에 저장한 긴 이름이 있어 저장할 때와 낼 때 모두 부른다.
 */
export function cleanNickname(raw: string | undefined): string | undefined {
  const shown = [...(raw ?? "").replace(HIDDEN, "").trim()].slice(0, NICKNAME_MAX).join("").trimEnd();
  return shown || undefined;
}

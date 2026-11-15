/** `ui.json` 의 그 언어판 값이다. `underAgeMin` 은 `{minAge}` 자리표시를 담는다. */
export interface UnderAgeMessages {
  underAge: string;
  underAgeMin: string;
}

/** 뼈대라 빈 글을 돌려준다. */
export function underAgeNoticeText(minAge: number, messages: UnderAgeMessages): string {
  void minAge;
  void messages;
  return "";
}

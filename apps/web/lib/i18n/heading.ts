/** 태국어 화면의 외래어다. 브라우저 사전에 없어 큰 제목에서 두 조각 사이가 끊긴다(삼재, 팔자). */
const THAI_LOANWORDS = [
  ["ซัม", "แจ"],
  ["ปา", "จื้อ"],
] as const;

/**
 * 화면의 h1 에 그릴 제목이다. 태국어 외래어 가운데에 줄바꿈을 막는 U+2060 을 넣는다.
 * 문서 제목·공유 그림·구조화 데이터에는 쓰지 않는다. 보이지 않는 글자가 검색 결과와 그림 글꼴로 나간다.
 */
export function headingText(title: string, locale: string): string {
  if (locale !== "th") return title;
  return THAI_LOANWORDS.reduce((text, [front, back]) => text.replaceAll(front + back, `${front}\u2060${back}`), title);
}

/** 태국어 화면의 외래어다. 브라우저 사전에 없어 큰 제목에서 낱말 가운데가 끊긴다(삼재, 팔자). */
const THAI_LOANWORDS = /(ซัมแจ|ปาจื้อ)/;

/**
 * 화면의 h1 에 그릴 제목이다. 태국어 외래어만 한 줄에 붙들고 글자는 그대로 둔다.
 * 보이지 않는 줄바꿈 막기 글자를 넣지 않아 h1 이 문서 제목·구조화 데이터와 같은 글로 읽힌다.
 */
export function HeadingText({ text, locale }: { text: string; locale: string }) {
  if (locale !== "th") return text;
  return text.split(THAI_LOANWORDS).map((part, at) =>
    at % 2 === 0 ? part : (
      <span key={at} className="whitespace-nowrap">
        {part}
      </span>
    ),
  );
}

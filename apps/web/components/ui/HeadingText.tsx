/** 태국어에서 떼면 안 되는 말이다. 외래어(삼재, 팔자, 설날, 토정비결)는 브라우저 사전에 없고 「새해」 는 사전이 두 낱말로 본다. */
const THAI_KEPT_WHOLE = /(โทจองบีกยอล|ซัมแจ|ปาจื้อ|ซอลลัล|ปีใหม่)/;

/**
 * 제목이나 문단에 그릴 글이다. 태국어의 그런 말만 한 줄에 붙들고 글자는 그대로 둔다.
 * 보이지 않는 줄바꿈 막기 글자를 넣지 않아 h1 이 문서 제목·구조화 데이터와 같은 글로 읽힌다.
 */
export function HeadingText({ text, locale }: { text: string; locale: string }) {
  if (locale !== "th") return text;
  return text.split(THAI_KEPT_WHOLE).map((part, at) =>
    at % 2 === 0 ? part : (
      <span key={at} className="whitespace-nowrap">
        {part}
      </span>
    ),
  );
}

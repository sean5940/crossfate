/** 낱말 사이를 띄지 않는 글에서 줄을 바꿔도 되는 자리를 찾는다. 그림에 적는 글처럼 브라우저가 줄을 나눠 주지 않는 곳에서 쓴다. 순수 모듈이다. */

/** 줄 첫머리에 두지 않는 글자다. 닫는 부호와 일본어의 작은 가나·긴소리표다. */
export const NOT_FIRST = /^[\p{Pe}\p{Pf}.,!?:;~\u2026\u3001\u3002\uff01\uff0c\uff0e\uff1a\uff1b\uff1f\u30fc\u3005\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u30a1\u30a3\u30a5\u30a7\u30a9\u30c3\u30e3\u30e5\u30e7]/u;
/** 줄 끝에 두지 않는 여는 부호다. */
export const NOT_LAST = /[\p{Ps}\p{Pi}]$/u;

export const HAS_THAI = /[\u0e01-\u0e4e]/;

/** 태국어를 낱말로 나눈다. 앞말에 붙는 부호(\u0e46, \u0e2f)와 닫는 부호는 떼지 않는다. 사전이 기기마다 달라 서버가 그리는 글에는 쓰지 않는다. 사전이 없는 브라우저에서는 null 이다. */
export function thaiWords(text: string): string[] | null {
  if (typeof Intl.Segmenter !== "function") return null;
  const words: string[] = [];
  for (const { segment } of new Intl.Segmenter("th", { granularity: "word" }).segment(text)) {
    if (words.length > 0 && (/^[\u0e46\u0e2f]/.test(segment) || NOT_FIRST.test(segment))) words.push((words.pop() ?? "") + segment);
    else words.push(segment);
  }
  return words;
}

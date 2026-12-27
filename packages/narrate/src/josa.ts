/**
 * 조사 붙이기.
 *
 * 체계 이름을 문장에 넣다 보니 "태국 점성술는" 같은 말이 나왔다. 앞말의
 * 받침에 따라 조사가 갈리므로 마지막 글자를 보고 고른다.
 */

/** 한글 음절의 종성 유무를 본다. 한글이 아니면 받침이 없는 것으로 친다. */
export function hasFinalConsonant(word: string): boolean {
  const last = word.trim().at(-1);
  if (!last) return false;

  const code = last.charCodeAt(0);
  // 한글 음절 영역 밖이면 판단하지 않는다.
  if (code < 0xac00 || code > 0xd7a3) return false;

  return (code - 0xac00) % 28 !== 0;
}

const PAIRS: Record<string, [string, string]> = {
  // [받침 있을 때, 받침 없을 때]
  은: ["은", "는"],
  는: ["은", "는"],
  이: ["이", "가"],
  가: ["이", "가"],
  을: ["을", "를"],
  를: ["을", "를"],
  과: ["과", "와"],
  와: ["과", "와"],
  으로: ["으로", "로"],
  로: ["으로", "로"],
  // 이름을 부를 때("지민아", "민지야") 쓴다.
  아: ["아", "야"],
  야: ["아", "야"],
  // 체계 해설 제목("사주란", "수비학이란")에 쓴다.
  이란: ["이란", "란"],
  란: ["이란", "란"],
  // 서술 끝말. "~사람이에요", "~쪽이에요", "~매예요".
  이에요: ["이에요", "예요"],
  예요: ["이에요", "예요"],
};

/** 앞말에 맞는 조사를 붙인다. */
export function withJosa(word: string, josa: keyof typeof PAIRS): string {
  const pair = PAIRS[josa];
  if (!pair) return `${word}${josa}`;

  // 받침이 ㄹ 이면 '으로'가 아니라 '로'를 쓴다.
  if ((josa === "으로" || josa === "로") && hasFinalConsonant(word)) {
    const code = word.trim().at(-1)!.charCodeAt(0);
    if ((code - 0xac00) % 28 === 8) return `${word}로`;
  }

  return `${word}${hasFinalConsonant(word) ? pair[0] : pair[1]}`;
}

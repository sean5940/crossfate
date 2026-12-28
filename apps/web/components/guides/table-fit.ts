/** 표의 칸에서 한 줄에 붙들 말을 고르고, 그 말들 때문에 휴대폰 폭을 넘을 표를 찾는다. */
import type { GuideBlock, GuideLang } from "@/server/guides/guide-types";

/** 좁은 칸에서 가운데가 갈라지지 않게 붙드는 짧은 묶음이다. 줄마다 붙드는 보기를 적는다. */
const HELD_TOGETHER = new RegExp(
  `(${[
    String.raw`[^\s·\u3001,]{1,4}(?:·[^\s·\u3001,]{1,4}){1,2},?`, // 갑·기
    String.raw`\S{1,12} → \S{1,4}`, // 20 → 2
    String.raw`[\p{L}\p{M}]{1,7}(?:[-–][\p{L}\p{M}]{1,7}){1,2},?`, // Byeong-jin
    String.raw`\d{1,2} [ก-๙]{1,3}\.[ก-๙]{1,2}\.`, // 태국어의 4월 11일
    String.raw`\d[\d,]* [ก-๙]{1,3}(?![ก-๙.])`, // 태국어의 10쌍
    String.raw`[A-Z][a-z]{2,8} \d{1,2}(?!\d),?`, // April 11,
    String.raw`\p{Script=Han}(?:・\p{Script=Han}){1,3}`, // 일본어 가운뎃점으로 이은 간지
    String.raw`\p{Script=Han}?\d{1,2}\p{Script=Han}{1,2}\d{1,2}\p{Script=Han}`, // 한자로 적은 3월 20일과 2시간 15분
    String.raw`\d[\d,.]*\p{Script=Han}`, // 한자로 적은 1993년
    String.raw`\p{Script=Han}{2,5}\u3001`, // 모점으로 이은 한자 낱말
    String.raw`\uff08[^\uff08\uff09]{1,5}\uff09`, // 전각 괄호와 그 안의 짧은 말
    String.raw`ライフパス|ナンバー|(?:\p{Script=Katakana}|\u30fc){2,6}\u3001?`, // 가타카나 낱말. 생명수만 둘로 나눈다
  ].join("|")})`,
  "u",
);

/** 짧은 칸은 통째로 붙든다. 낱말 사이를 띄지 않는 언어는 칸이 좁으면 「11」 도 한 글자씩 갈라진다. */
const SHORT_CELL: Partial<Record<GuideLang, RegExp>> = {
  ja: /^\S{1,5}$/,
  "zh-hant": /^\S{1,5}$/,
  th: /^(?:[^\s\p{M}]\p{M}*){1,6}$/u,
};

/** 칸의 글을 나눈다. 홀수 자리가 한 줄에 붙들 말이다. */
export function cellParts(text: string, lang: GuideLang): string[] {
  return SHORT_CELL[lang]?.test(text) ? ["", text, ""] : text.split(HELD_TOGETHER);
}

/** 붙들지 않은 말은 빈칸에서 줄이 바뀐다. 낱말 사이를 띄지 않는 언어의 글자는 어디서든 바뀐다. */
const BREAKS: Partial<Record<GuideLang, RegExp>> = {
  ja: /[\s\u2e80-\u9fff\uff00-\uff60]+/,
  "zh-hant": /[\s\u2e80-\u9fff\uff00-\uff60]+/,
  th: /[\s\u0e00-\u0e7f]+/,
};

const MARK = /\p{M}/u;
const WIDE = /[\u2e80-\ud7ff\uff00-\uff60]/;
const LETTER = /\p{L}/u;

/** 전각 글자 하나를 1 로 본 어림 폭이다. 라틴 글자는 반 칸이고 숫자와 부호는 그보다 조금 넓다. */
function ems(text: string): number {
  let sum = 0;
  for (const ch of text) sum += MARK.test(ch) ? 0 : WIDE.test(ch) ? 1 : LETTER.test(ch) ? 0.5 : 0.6;
  return sum;
}

const widestPiece = (text: string, lang: GuideLang): number =>
  Math.max(0, ...cellParts(text, lang).flatMap((part, at) => (at % 2 === 1 ? [part] : part.split(BREAKS[lang] ?? /\s+/))).map(ems));

type TableBlock = Extract<GuideBlock, { kind: "table" }>;

/** 열마다 줄을 바꿀 수 없는 가장 긴 말을 더한 폭이다. 표는 이보다 좁아지지 못한다. */
export function tableEms({ head, rows }: TableBlock, lang: GuideLang): number {
  const widest = head.map((title, column) => Math.max(...[title, ...rows.map((row) => row[column] ?? "")].map((text) => widestPiece(text, lang))));
  return widest.reduce((sum, width) => sum + width, 0);
}

/** 세 열 표가 15px 글자로 360px 폭 휴대폰에 들어가는 한도다. 다섯 언어의 표 150개를 브라우저로 재어 정했다. */
const PHONE_EMS = 15.7;

export const overflowsPhone = (block: TableBlock, lang: GuideLang): boolean => tableEms(block, lang) > PHONE_EMS;

/**
 * 태국어 글을 공유 이미지가 제대로 그리는 글자로 바꾼다. 그리기 직전에만 쓴다(`components/og/og-element.ts`).
 *
 * `next/og` 는 부호를 제자리로 옮기지 않는다. 그래서 자리를 옮겨 둔 글리프를 태국어 글꼴의 개인 영역에 넣어 두었다.
 * 표와 글꼴은 `og:fonts --thai-marks` 가 함께 만든다.
 */
import table from "./thai-og-marks.json";

/** 태국어 글꼴에 이 글자가 있으면 부호 글리프가 든 판이다. */
export const FIRST_THAI_MARK = 0xe000;

/** 표에서 자음 자리를 뜻한다. */
const BASE = "\u25cc";
const CLUSTER = /([\u0e01-\u0e2e])([\u0e31\u0e34-\u0e3a\u0e47-\u0e4d]+\u0e33?|\u0e33)/g;

const columns = new Map(table.marks.map((marks, at) => [marks, at]));
const rows = new Map(Object.entries(table.rows).flatMap(([consonants, cells]) => [...consonants].map((consonant) => [consonant, cells] as const)));

/** 표에 없는 묶음은 그대로 둔다. 너비는 바뀌지 않는다. */
export function thaiOgText(text: string): string {
  return text.replace(CLUSTER, (cluster: string, consonant: string, marks: string) => {
    const cell = rows.get(consonant)?.[columns.get(marks) ?? -1];
    return cell === undefined || cell === "" ? cluster : cell.replace(BASE, consonant);
  });
}

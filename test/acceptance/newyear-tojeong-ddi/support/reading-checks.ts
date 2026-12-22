import { tojeongReading } from "../../../../packages/narrate/src/index";

/** 공백을 뺀 유니코드 코드 포인트 수. */
export const visibleLength = (text: string) => [...text.replace(/\s/g, "")].length;

/** 앞에 숫자가 붙지 않은 「N월」 이 있는지 본다. 「11월」 안의 「1월」 은 세지 않는다. */
export const hasMonthName = (text: string, month: number) => new RegExp(`(?<![0-9])${month}월`).test(text);

/** 「설명·설정·설계·설득·설치·설문·설립」 의 일부가 아닌 「설」 이 있는지 본다. */
export const hasSeol = (text: string) => /설(?![명정계득치문립])/.test(text);

const OVERVIEW_MIN = 150;
const MONTH_MIN = 80;

/**
 * 괘 키마다 총평과 달 글의 분량·달 이름을 보고 글자까지 같은 조각을 찾는다.
 * 어긋난 곳은 괘 키와 자리를 적어 `problems` 로 돌려준다.
 */
export function inspectReadings(keys: readonly string[]): { pieces: string[]; problems: string[] } {
  const seenAt = new Map<string, string>();
  const pieces: string[] = [];
  const problems: string[] = [];

  const addPiece = (place: string, text: string, min: number) => {
    pieces.push(text);
    if (visibleLength(text) < min) problems.push(`${place}: ${visibleLength(text)}자라 ${min}자에 못 미친다`);
    const earlier = seenAt.get(text);
    if (earlier === undefined) seenAt.set(text, place);
    else problems.push(`${place}: ${earlier} 와 글자까지 같다`);
  };

  for (const key of keys) {
    const result = tojeongReading(key);
    if (!result.ok) {
      problems.push(`${key}: 글이 없다(${result.error})`);
      continue;
    }
    const { overview, months } = result.reading;
    addPiece(`${key} 총평`, overview, OVERVIEW_MIN);
    if (months.length !== 12) problems.push(`${key}: 달 글이 ${months.length}개다`);
    months.forEach((text, index) => {
      const place = `${key} ${index + 1}월`;
      addPiece(place, text, MONTH_MIN);
      if (!hasMonthName(text, index + 1)) problems.push(`${place}: 달 이름이 없다`);
    });
  }
  return { pieces, problems };
}

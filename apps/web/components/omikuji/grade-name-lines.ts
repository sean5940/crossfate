import type { OmikujiLocale } from "../../server/omikuji/paths";

/**
 * 저장 그림과 공유 그림에서 등급 이름을 나눌 줄이다. 낱말마다 한 줄이다.
 * 베트남어는 두 음절이 한 낱말이라 두 음절씩 묶는다.
 */
export function gradeNameLines(name: string, locale: OmikujiLocale): string[] {
  const words = name.split(" ");
  if (locale !== "vi") return words;
  return words.flatMap((word, index) => (index % 2 === 0 ? [words.slice(index, index + 2).join(" ")] : []));
}

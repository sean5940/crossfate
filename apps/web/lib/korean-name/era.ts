/** 이 이름이 많은 때를 한 줄로 적는다. 자료의 때와 흐름만 옮기고 오래됐다거나 새롭다는 평은 붙이지 않는다. */
import type { KoreanName } from "@crossfate/engines/korean-name/names";

import type { KoreanNameCopy } from "@/content/korean-name";
import { fmt } from "@/i18n/format";

export function eraLine(copy: KoreanNameCopy["era"], { from, to, now, judged }: Pick<KoreanName, "feel" | "from" | "to" | "now" | "judged">): string {
  const one = from === to;
  const width = one ? "one" : to - from === 10 ? "pair" : "span";
  const template = copy[judged ? (`${width}Rough` as const) : width];
  return fmt(copy[now], { era: fmt(template, { from, to }) });
}

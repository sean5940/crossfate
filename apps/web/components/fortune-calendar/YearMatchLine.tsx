/**
 * 궁합 페이지 올해 두 사람 한 줄이다 (ADR-0006 6절 `YearMatchLine`, 화면 명세 01).
 * 단일 루트 `section` 안에 제목과 문장을 두어 6축 점수 바로 앞 형제로 놓인다.
 */

import { YEAR_MATCH_TITLE_KO } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface YearMatchLineProps {
  year: number;
  line: string;
}

export function YearMatchLine({ year, line }: YearMatchLineProps) {
  return (
    <section className="mt-8">
      <h3 className="font-display text-xl font-bold break-keep" {...fcKeyAttr("01", "year_match_title")}>
        {YEAR_MATCH_TITLE_KO(year)}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("01", "year_match_line")}>
        {line}
      </p>
    </section>
  );
}

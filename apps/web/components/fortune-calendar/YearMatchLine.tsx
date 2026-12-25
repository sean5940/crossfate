/**
 * 궁합 페이지 올해 두 사람 한 줄이다 (ADR-0006 6절 `YearMatchLine`, 화면 명세 01).
 * 단일 루트 `section` 안에 제목과 문장을 두어 6축 점수 바로 앞 형제로 놓인다.
 */

import { KR_BODY } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";

import { AREA_TITLE_CLASS } from "./area-style";
import { YEAR_MATCH_TITLE_KO } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface YearMatchLineProps {
  year: number;
  line: string;
  /** 생략하면 한국어 제목이다. */
  title?: string;
}

export function YearMatchLine({ year, line, title = YEAR_MATCH_TITLE_KO(year) }: YearMatchLineProps) {
  return (
    <section data-ui="patch" className={patchClass("kr-yeonjjok")}>
      <h3 className={AREA_TITLE_CLASS} {...fcKeyAttr("01", "year_match_title")}>
        {title}
      </h3>
      <p className={`${KR_BODY} mt-2 break-keep`} {...fcKeyAttr("01", "year_match_line")}>
        {line}
      </p>
    </section>
  );
}

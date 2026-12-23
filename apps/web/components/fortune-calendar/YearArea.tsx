/**
 * 결과 페이지 올해 운세 영역이다 (ADR-0006 6절 `YearArea`, 화면 명세 03).
 * 제목, 올해 운세, 새해 안내, 홈 화면 추가 안내를 위에서 아래로 그린다.
 * 상세 자리와 지난해 목록은 페이지가 이 영역 뒤에 둔다.
 */

import { KR_BODY, KR_CAPTION } from "@/components/newyear/kr-ui";
import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";

import { AREA_CLASS, AREA_TITLE_CLASS } from "./area-style";
import type { YearAreaMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface YearAreaProps {
  view: ResultYearView;
  messages: YearAreaMessages;
}

export function YearArea({ view, messages }: YearAreaProps) {
  return (
    <section className={AREA_CLASS} {...fcKeyAttr("03", "year_area")}>
      <h2 className={AREA_TITLE_CLASS} {...fcKeyAttr("03", "year_title")}>
        {messages.title(view.year)}
      </h2>
      <p className={`${KR_BODY} mt-3 break-keep`} {...fcKeyAttr("03", "year_fortune")}>
        {view.fortune}
      </p>
      <p className={`${KR_CAPTION} mt-4 break-keep text-(--kr-text-muted)`} {...fcKeyAttr("03", "next_change_notice")}>
        {messages.nextChange(view.nextChangeYear)}
      </p>
      <p className={`${KR_CAPTION} mt-1 break-keep text-(--kr-text-muted)`}{...fcKeyAttr("03", "home_screen_notice")}>
        {messages.homeScreen}
      </p>
    </section>
  );
}

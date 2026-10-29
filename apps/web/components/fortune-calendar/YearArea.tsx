/**
 * 결과 페이지 올해 운세 영역이다 (ADR-0006 6절 `YearArea`, 화면 명세 03).
 * 제목, 올해 운세, 새해 안내, 홈 화면 추가 안내를 위에서 아래로 그린다.
 * 상세 자리와 지난해 목록은 페이지가 이 영역 뒤에 둔다.
 */

import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";

import type { YearAreaMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface YearAreaProps {
  view: ResultYearView;
  messages: YearAreaMessages;
}

export function YearArea({ view, messages }: YearAreaProps) {
  return (
    <section className="mt-8" {...fcKeyAttr("03", "year_area")}>
      <h2 className="font-display text-2xl font-bold break-keep" {...fcKeyAttr("03", "year_title")}>
        {messages.title(view.year)}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("03", "year_fortune")}>
        {view.fortune}
      </p>
      <p className="mt-4 text-[14px] leading-relaxed break-keep text-[var(--color-muted)]" {...fcKeyAttr("03", "next_change_notice")}>
        {messages.nextChange(view.nextChangeYear)}
      </p>
      <p className="mt-1 text-[14px] leading-relaxed break-keep text-[var(--color-muted)]" {...fcKeyAttr("03", "home_screen_notice")}>
        {messages.homeScreen}
      </p>
    </section>
  );
}

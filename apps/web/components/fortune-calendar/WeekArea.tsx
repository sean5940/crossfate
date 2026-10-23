/**
 * 궁합 페이지 이번 주 운세 영역이다 (ADR-0006 6절 `WeekArea`, 화면 명세 01).
 * 제목, 주 범위, 한 줄 운세, 다음 주 안내, 홈 화면 추가 안내를 위에서 아래로 그린다.
 * 상세 자리와 지난 주 목록은 페이지가 이 영역 뒤에 둔다.
 */

import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";

import type { WeekAreaMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface WeekAreaProps {
  view: MatchWeekView;
  messages: WeekAreaMessages;
}

export function WeekArea({ view, messages }: WeekAreaProps) {
  return (
    <section className="mt-8" {...fcKeyAttr("01", "week_area")}>
      <h2 className="font-display text-2xl font-bold break-keep" {...fcKeyAttr("01", "week_title")}>
        {messages.title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed break-keep" {...fcKeyAttr("01", "week_range")}>
        {view.weekRange}
      </p>
      <p className="mt-2 text-base leading-relaxed break-keep" {...fcKeyAttr("01", "weekly_line")}>
        {view.line}
      </p>
      <p className="mt-4 text-[14px] leading-relaxed break-keep text-[var(--color-muted)]" {...fcKeyAttr("01", "next_change_notice")}>
        {messages.nextChange(view.nextChange)}
      </p>
      <p className="mt-1 text-[14px] leading-relaxed break-keep text-[var(--color-muted)]" {...fcKeyAttr("01", "home_screen_notice")}>
        {messages.homeScreen}
      </p>
    </section>
  );
}

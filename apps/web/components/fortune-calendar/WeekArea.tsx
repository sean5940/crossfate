/**
 * 궁합 페이지 이번 주 운세 영역이다 (ADR-0006 6절 `WeekArea`, 화면 명세 01).
 * 제목, 주 범위, 한 줄 운세, 다음 주 안내, 홈 화면 추가 안내를 위에서 아래로 그린다.
 * 상세 자리와 지난 주 목록은 페이지가 이 영역 뒤에 둔다.
 */

import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";

import type { JSX } from "react";

import { AREA_CLASS, AREA_TITLE_CLASS } from "./area-style";
import type { WeekAreaMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface WeekAreaProps {
  view: MatchWeekView;
  messages: WeekAreaMessages;
}

/** `notices` 가 거짓이면 한 줄 운세까지만 그린다. 그때 안내 둘은 페이지가 `WeekNotices` 로 아래쪽에 둔다. */
export function WeekArea({ view, messages, notices = true }: WeekAreaProps & { notices?: boolean }) {
  return (
    <section className={AREA_CLASS} {...fcKeyAttr("01", "week_area")}>
      <h2 className={AREA_TITLE_CLASS} {...fcKeyAttr("01", "week_title")}>
        {messages.title}
      </h2>
      <p className={`${KR_LABEL} mt-2 break-keep`} {...fcKeyAttr("01", "week_range")}>
        {view.weekRange}
      </p>
      <p className={`${KR_BODY} mt-2 break-keep`} {...fcKeyAttr("01", "weekly_line")}>
        {view.line}
      </p>
      {notices && <WeekNotices view={view} messages={messages} />}
    </section>
  );
}

/** 다음 주 안내와 홈 화면 추가 안내다. */
export function WeekNotices({ view, messages }: WeekAreaProps): JSX.Element {
  return (
    <>
      <p className={`${KR_CAPTION} mt-4 break-keep text-(--kr-text-muted)`} {...fcKeyAttr("01", "next_change_notice")}>
        {messages.nextChange(view.nextChange)}
      </p>
      <p className={`${KR_CAPTION} mt-1 break-keep text-(--kr-text-muted)`} {...fcKeyAttr("01", "home_screen_notice")}>
        {messages.homeScreen}
      </p>
    </>
  );
}

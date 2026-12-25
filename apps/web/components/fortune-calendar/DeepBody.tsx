"use client";

/**
 * 열린 기간 상세 본문 표시다 (ADR-0006 6절 `DeepBody`).
 * 컨테이너(`deep_area`)와 제목(`deep_title`)은 부모 `PeriodDeepArea` 가 그리고, 이 컴포넌트는 섹션만 그린다.
 * week 는 상세 풀이·데이트 코스·로또 번호 세 섹션, year 는 서버가 준 섹션마다 제목과 본문을 그린다.
 * 모든 섹션 제목에 `tabIndex={-1}` 을 달고, `focusFirst` 가 참일 때만 첫 섹션 제목이 마운트되며 초점을 받는다.
 * 초점 함수를 모듈 수준에 하나만 두는 것은 매 렌더 새 함수를 ref 로 주면 재렌더마다 초점이 다시 당겨지기 때문이다.
 */

import { KR_BODY, KR_CAPTION } from "@/components/newyear/kr-ui";
import type { PeriodDeepBody } from "@/server/fortune-calendar/deep-content";
import { formatLottoLine } from "@/server/fortune-calendar/lotto";

import { ROW_CLASS, ROW_TITLE_CLASS } from "./area-style";
import { WEEK_BODY_MESSAGES_KO, type WeekBodyMessages } from "./messages";
import { fcKeyAttr } from "./ux-key";

export interface DeepBodyProps {
  body: PeriodDeepBody;
  focusFirst?: boolean;
  /** 이번 주 상세의 제목과 숫자 안내다. 생략하면 한국어다. */
  weekMessages?: WeekBodyMessages;
}

const TEXT_CLASS = `${KR_BODY} mt-2 whitespace-pre-line break-keep`;

function focusElement(element: HTMLHeadingElement | null) {
  element?.focus();
}

export function DeepBody({ body, focusFirst, weekMessages = WEEK_BODY_MESSAGES_KO }: DeepBodyProps) {
  const firstRef = (index: number) => (focusFirst && index === 0 ? focusElement : undefined);

  if (body.product === "week-deep") {
    const { reading, dateCourse, lotto } = body.sections;
    return (
      <>
        <article className={ROW_CLASS}>
          <h3 ref={firstRef(0)} tabIndex={-1} className={ROW_TITLE_CLASS} {...fcKeyAttr("01", "section_title")}>
            {weekMessages.titles[0]}
          </h3>
          <p className={TEXT_CLASS} {...fcKeyAttr("01", "deep_reading")}>
            {reading}
          </p>
        </article>
        <article className={ROW_CLASS}>
          <h3 tabIndex={-1} className={ROW_TITLE_CLASS} {...fcKeyAttr("01", "section_title")}>
            {weekMessages.titles[1]}
          </h3>
          <p className={TEXT_CLASS} {...fcKeyAttr("01", "date_course")}>
            {dateCourse.text}
          </p>
        </article>
        <article className={ROW_CLASS}>
          <h3 tabIndex={-1} className={ROW_TITLE_CLASS} {...fcKeyAttr("01", "section_title")}>
            {weekMessages.titles[2]}
          </h3>
          <ol className={`${KR_BODY} mt-2 space-y-1 tabular-nums`}{...fcKeyAttr("01", "lotto_lines")}>
            {lotto.map((line, index) => (
              <li key={index} {...fcKeyAttr("01", "lotto_line")}>
                {formatLottoLine(line)}
              </li>
            ))}
          </ol>
          <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}{...fcKeyAttr("01", "lotto_note")}>
            {weekMessages.numbersNote}
          </p>
        </article>
      </>
    );
  }

  return (
    <>
      {body.sections.map((section, index) => (
        <article key={index} className={ROW_CLASS}>
          <h3 ref={firstRef(index)} tabIndex={-1} className={ROW_TITLE_CLASS} {...fcKeyAttr("03", "section_title")}>
            {section.title}
          </h3>
          <p className={TEXT_CLASS} {...fcKeyAttr("03", "section_body")}>
            {section.body}
          </p>
        </article>
      ))}
    </>
  );
}

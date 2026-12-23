"use client";

/**
 * 연 뒤의 리포트 본문 컴포넌트다 (ADR-0001 6절 `OpenedReport`).
 *
 * 리포트 제목 아래에 섹션마다 제목과 본문을 솔기 선으로 나눠 그린다. 열기 전의 목차, 안내 문구, 열어보기 버튼은 그리지 않는다.
 * 섹션 본문은 줄을 `\n` 으로 이어 담고 있다. `<p>` 하나에 `whitespace-pre-line` 을 걸어 줄바꿈을 살린다. 줄마다 `<p>` 로 쪼개면 섹션마다 `section_body` 가 하나라는 Key 규칙이 깨진다.
 * 모든 섹션 제목에 `tabIndex={-1}` 을 달고, `focusFirstSection` 이 참일 때만 첫 섹션 제목으로 초점을 옮긴다. 이미 연 리포트를 다시 방문한 화면은 초점을 옮기지 않는다.
 * 이펙트와 ref 를 쓰는 클라이언트 컴포넌트다. 서버 컴포넌트인 `ReportArea` 가 직접 렌더하려면 이 파일에 `"use client"` 가 있어야 한다. 넘기는 props 는 문자열과 배열이라 직렬화된다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { useEffect, useRef, type JSX } from "react";

import { ROW_CLASS, ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { ReportSection } from "@/server/open-step/report-content";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { UX_KEY_ATTR, screenOf, uxKey, type OpenStepElement } from "./ux-key";

export interface OpenedReportProps {
  product: PremiumProduct;
  title: string;
  sections: readonly ReportSection[];
  focusFirstSection?: boolean;
}

export function OpenedReport(props: OpenedReportProps): JSX.Element {
  const screen = screenOf(props.product);
  const keyAttr = (element: OpenStepElement) => ({ [UX_KEY_ATTR]: uxKey(screen, element) });
  const firstTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (props.focusFirstSection) firstTitle.current?.focus();
  }, [props.focusFirstSection]);

  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")} {...keyAttr("report_area")}>
      <h2 className={`${KR_BRAND} break-keep`} {...keyAttr("report_title")}>
        {props.title}
      </h2>
      {props.sections.map((section, index) => (
        <article key={index} className={ROW_CLASS}>
          <h3
            ref={index === 0 ? firstTitle : undefined}
            tabIndex={-1}
            className={ROW_TITLE_CLASS}
            {...keyAttr("section_title")}
          >
            {section.title}
          </h3>
          <p className={`${KR_BODY} mt-2 whitespace-pre-line break-keep`} {...keyAttr("section_body")}>
            {section.body}
          </p>
        </article>
      ))}
    </section>
  );
}

"use client";

/**
 * 결과 화면의 접힌 구획 목록이다 (ADR-0016 3절, ADR-0029 6절).
 * 구획은 묶음(나는 어떤 사람 → 시기 → 더 보기)마다 소제목(h2) 아래에 놓인다. 구획마다 제목 버튼과 본문이 있다.
 * 본문은 접혀도 DOM 에 남고 `hidden` 속성만 붙는다. 처음 펼침은 조립이 정한 `initiallyOpen` 을 따른다.
 * 펼침 상태는 이 컴포넌트 안에만 두고 저장하지 않는다. 네트워크도 라우터도 쓰지 않아 오프라인에서도 펼쳐진다.
 * 처음 접혀 있던 구획을 사람이 처음 펼칠 때만 `result_section_open` 을 구획마다 한 번 보낸다.
 */
import { useId, useRef, useState } from "react";
import type { JSX, ReactNode } from "react";
import { flushSync } from "react-dom";

import { epicUxKey } from "@/components/checkout/ux-key";
import { trackEvent } from "@/lib/analytics/client";
import type { ResultSectionGroupId, ResultSectionKey } from "@/server/result-view/section-groups";

import { resultUxKey } from "./ux-key";

export interface FoldedSectionProps {
  id: string;
  title: string;
  body: ReactNode;
  /** React 예약 prop `key` 와 겹치지 않게 sectionKey 로 둔다(ADR-0029 6절). `result_section_open` 의 `section` 값이다. */
  sectionKey: ResultSectionKey;
  /** 참이면 처음부터 펼쳐 두고 펼침 이벤트를 보내지 않는다. */
  initiallyOpen: boolean;
}

export interface FoldedSectionGroupProps {
  id: ResultSectionGroupId;
  heading: string;
  sections: readonly FoldedSectionProps[];
}

export interface FoldedSectionListProps {
  groups: readonly FoldedSectionGroupProps[];
}

export function FoldedSectionList(props: FoldedSectionListProps): JSX.Element {
  // 인수 시험이 옛 입력을 부르는 동안 둔다(result-expectation-gap 의 folded-sections 시험이 `sections` 로 부른다).
  // 옛 칸으로 부르면 묶음 소제목 없이 한 목록으로 그린다.
  const legacySections = (props as { sections?: readonly FoldedSectionProps[] }).sections;
  const allSections = legacySections ?? props.groups.flatMap((group) => group.sections);
  const prefix = useId();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set(allSections.filter((section) => section.initiallyOpen).map((section) => section.id)),
  );
  const sentIds = useRef<Set<string>>(new Set());

  const toggle = (section: FoldedSectionProps) => {
    const opening = !openIds.has(section.id);
    // 펼친 본문을 먼저 화면에 반영한 뒤 이벤트를 보낸다. 이벤트 전송이 늦거나 실패해도 펼침은 그대로다.
    flushSync(() => {
      setOpenIds((current) => {
        const next = new Set(current);
        if (next.has(section.id)) next.delete(section.id);
        else next.add(section.id);
        return next;
      });
    });
    if (!opening || section.initiallyOpen || sentIds.current.has(section.id)) return;
    sentIds.current.add(section.id);
    trackEvent("result_section_open", { section: section.sectionKey });
  };

  const renderSection = (section: FoldedSectionProps) => {
    const open = openIds.has(section.id);
    const bodyId = `${prefix}-${section.id}`;
    return (
      <div key={section.id}>
        <button
          type="button"
          data-ux-key={resultUxKey("02", "section_toggle")}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => toggle(section)}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-left font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]"
        >
          <span className="min-w-0 break-words">{section.title}</span>
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <div id={bodyId} data-ux-key={resultUxKey("02", "section_body")} hidden={!open}>
          {section.body}
        </div>
      </div>
    );
  };

  if (legacySections !== undefined) {
    return (
      <div data-ux-key={resultUxKey("02", "section_list")} className="divide-y divide-[var(--color-line)]">
        {legacySections.map(renderSection)}
      </div>
    );
  }

  return (
    <div data-ux-key={resultUxKey("02", "section_list")} className="space-y-8">
      {props.groups.map((group) => (
        <section key={group.id} data-ux-key={epicUxKey("03", "section_group")}>
          <h2
            data-ux-key={epicUxKey("03", "section_group_heading")}
            className="font-display text-lg font-bold break-keep text-[var(--color-text)]"
          >
            {group.heading}
          </h2>
          <div className="mt-2 divide-y divide-[var(--color-line)]">{group.sections.map(renderSection)}</div>
        </section>
      ))}
    </div>
  );
}

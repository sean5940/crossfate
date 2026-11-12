"use client";

/**
 * 결과 화면의 접힌 구획 목록이다 (ADR-0016 3절).
 * 구획마다 제목 버튼과 본문이 있고 처음엔 모두 접혀 있다. 본문은 접혀도 DOM 에 남고 `hidden` 속성만 붙는다.
 * 펼침 상태는 이 컴포넌트 안에만 두고 저장하지 않는다. 네트워크도 라우터도 쓰지 않아 오프라인에서도 펼쳐진다.
 */
import { useId, useState } from "react";
import type { JSX, ReactNode } from "react";

import type { ResultSectionGroupId, ResultSectionKey } from "@/server/result-view/section-groups";

import { resultUxKey } from "./ux-key";

export interface FoldedSectionProps {
  id: string;
  title: string;
  body: ReactNode;
  /** React 예약 prop `key` 와 겹치지 않게 sectionKey 로 둔다(ADR-0029 6절). 아직 렌더에 쓰지 않는다. */
  sectionKey: ResultSectionKey;
  /** 아직 렌더에 쓰지 않는다. 처음엔 모두 접혀 있다. */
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
  // 임시 호환: 인수 시험 두 건이 아직 옛 `sections` 로 부른다. 타입은 groups 만 받고 런타임에서만 옛 칸을 읽는다.
  // 옛 칸으로 부르면 묶음 없이 옛 순서로 그려지므로 그 시험을 고치는 task(TASK-5)가 이 분기를 지운다.
  const legacySections = (props as { sections?: readonly FoldedSectionProps[] }).sections;
  // 묶음은 아직 화면에 드러내지 않고 펴서 지금과 같은 한 목록으로 그린다.
  const sections = legacySections ?? props.groups.flatMap((group) => group.sections);
  const prefix = useId();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div data-ux-key={resultUxKey("02", "section_list")} className="divide-y divide-[var(--color-line)]">
      {sections.map((section) => {
        const open = openIds.has(section.id);
        const bodyId = `${prefix}-${section.id}`;
        return (
          <div key={section.id}>
            <button
              type="button"
              data-ux-key={resultUxKey("02", "section_toggle")}
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => toggle(section.id)}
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
      })}
    </div>
  );
}

"use client";

/**
 * 결과 화면 아래 생년월일 입력 화면으로 가는 보조 진입 링크다 (ADR-0042 6절, UX-omikuji-draw-i3-02).
 * 링크가 처음 보이면 `omikuji_saju_cta_view` 를 한 번 보낸다. 누르면 `omikuji_saju_cta_click` 을 보낸 뒤 옮긴다.
 * 보임 관찰은 자식에 ref 를 달아야 해서 링크를 이 클라이언트 컴포넌트 안에서 만든다. 링크는 받은 ref 를 `a` 에 넘긴다.
 */

import type { JSX } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_LABEL } from "@/components/newyear/kr-ui";
import type { OmikujiAnyGrade } from "@/server/omikuji/grades";

import { uxKeyE20261119I2 } from "./ux-key";

/** 옛 판의 글자 링크 꼴이다. 열 등급 판은 주 버튼 꼴(`KR_PRIMARY_BUTTON`)을 `className` 으로 넘긴다. */
const LINK_CLASS = `${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`;

export function OmikujiSajuCta(props: { grade: OmikujiAnyGrade; href: string; label: string; className?: string }): JSX.Element {
  const { grade, href, label, className = LINK_CLASS } = props;

  return (
    <TrackOnFirstView event="omikuji_saju_cta_view" params={{ grade }}>
      <EventLink
        event="omikuji_saju_cta_click"
        params={{ grade }}
        data-ux-key={uxKeyE20261119I2("02", "main_path")}
        href={href}
        className={className}
      >
        {label}
      </EventLink>
    </TrackOnFirstView>
  );
}

"use client";

/**
 * 결과 화면 아래 생년월일 입력 화면으로 가는 보조 진입 링크다 (ADR-0042 6절, UX-omikuji-draw-i3-02).
 *
 * 링크가 처음 보이면 `omikuji_saju_cta_view` 를 한 번 보낸다. 일반 클릭은 `omikuji_saju_cta_click` 을 보낸 뒤 이동한다.
 * 보조 키·가운데 단추 클릭은 이벤트만 보내고 이동은 브라우저에 맡긴다(`TypeCtaLink` 와 같은 꼴).
 * 보임 관찰은 자식 HTML 요소에 ref 를 달아야 해서 링크 요소를 이 클라이언트 컴포넌트 안에서 만든다.
 */

import type { JSX, MouseEvent } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import type { OmikujiAnyGrade } from "@/server/omikuji/grades";

import { CALM_WRAP } from "./calm";
import { uxKeyE20261119I2 } from "./ux-key";

/** 옛 판의 글자 링크 꼴이다. 쪽지 판은 주 버튼 꼴(`CALM_PRIMARY`)을 `className` 으로 넘긴다. */
const LINK_CLASS = `inline-flex min-h-11 items-center ${CALM_WRAP} text-sm font-bold text-[var(--color-gold)] underline underline-offset-4`;

export function OmikujiSajuCta(props: { grade: OmikujiAnyGrade; href: string; label: string; className?: string }): JSX.Element {
  const { grade, href, label, className = LINK_CLASS } = props;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("omikuji_saju_cta_click", { grade });
      return;
    }
    event.preventDefault();
    trackEventThen("omikuji_saju_cta_click", { grade }, () => window.location.assign(href));
  };

  // 가운데 단추는 click 이 아니라 auxclick 으로 온다. 오른쪽 단추(메뉴 열기)는 세지 않는다.
  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("omikuji_saju_cta_click", { grade });
  };

  return (
    <TrackOnFirstView event="omikuji_saju_cta_view" params={{ grade }}>
      <a
        data-ux-key={uxKeyE20261119I2("02", "main_path")}
        href={href}
        onClick={onClick}
        onAuxClick={onAuxClick}
        className={className}
      >
        {label}
      </a>
    </TrackOnFirstView>
  );
}

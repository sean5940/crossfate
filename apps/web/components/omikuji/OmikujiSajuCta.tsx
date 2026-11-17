"use client";

/**
 * 결과 화면 아래 생년월일 입력 화면으로 가는 길이다 (ADR-0035 6절, UX-omikuji-draw-02).
 * 일반 클릭은 클릭 이벤트를 보낸 뒤 이동한다. 보조 키·가운데 단추 클릭은 이벤트만 보내고 이동은 브라우저에 맡긴다(`TypeCtaLink` 와 같다).
 */

import type { JSX, MouseEvent } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";

/** 보조 진입 링크다. 곁의 본문보다 크지 않게 14px 로 두고 누르는 높이는 44 다. */
const ENTRY_LINK =
  "inline-flex min-h-11 items-center self-start text-[14px] font-bold text-[var(--color-gold)] underline underline-offset-4 break-keep";

export function OmikujiSajuCta(props: { grade: OmikujiGrade; href: string; label: string }): JSX.Element {
  const { grade, href, label } = props;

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
      <a data-ux-key="ux.omikuji_draw.02.saju_cta" href={href} onClick={onClick} onAuxClick={onAuxClick} className={ENTRY_LINK}>
        {label}
      </a>
    </TrackOnFirstView>
  );
}

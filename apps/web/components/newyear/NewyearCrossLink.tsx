"use client";

import type { MouseEvent } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrWeave } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { trackEvent, trackEventThen } from "@/lib/analytics/client";
import { birthPagePath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 개인 운세로 가는 조각이다. 일반 클릭은 이벤트를 보낸 뒤 옮긴다. 새 창으로 여는 클릭은 브라우저에 맡긴다. */
export function NewyearCrossLink({
  locale,
  kind,
  className,
}: {
  locale: NewyearLocale;
  kind: "tojeong" | "ddi";
  className?: string;
}) {
  const { result } = newyearCopy(locale);
  const href = birthPagePath(locale);
  const params = { kind, lang: locale };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      trackEvent("newyear_cross_click", params);
      return;
    }
    event.preventDefault();
    trackEventThen("newyear_cross_click", params, () => window.location.assign(href));
  };

  const onAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackEvent("newyear_cross_click", params);
  };

  return (
    <TrackOnFirstView event="newyear_cross_view" params={params}>
      <div
        className={`relative isolate min-w-0 bg-(--kr-piece-3) p-5 outline-2 outline-(--kr-seam-line) ${className ?? ""}`}
      >
        <KrWeave />
        <h2 className={KR_BRAND}>{result.crossTitle}</h2>
        <a
          href={href}
          onClick={onClick}
          onAuxClick={onAuxClick}
          data-ux-key="ux.newyear_screens.02.cross_birth"
          className={`${KR_SECONDARY_BUTTON} mt-3`}
        >
          {result.crossButton}
          <KrIcon name="next" size={20} />
        </a>
      </div>
    </TrackOnFirstView>
  );
}

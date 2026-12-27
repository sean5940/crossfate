"use client";

import type { JSX } from "react";

import { EventLink } from "@/components/analytics/EventLink";
import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrWeave } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { birthPagePath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 개인 운세로 가는 조각이다. */
export function NewyearCrossLink({
  locale,
  kind,
  className,
}: {
  locale: NewyearLocale;
  kind: "tojeong" | "ddi";
  className?: string;
}): JSX.Element {
  const { result } = newyearCopy(locale);
  const params = { kind, lang: locale };

  return (
    <TrackOnFirstView event="newyear_cross_view" params={params}>
      <div
        className={`relative isolate min-w-0 bg-(--kr-piece-3) p-5 outline-2 outline-(--kr-seam-line) ${className ?? ""}`}
      >
        <KrWeave />
        <h2 className={KR_BRAND}>{result.crossTitle}</h2>
        <EventLink
          event="newyear_cross_click"
          params={params}
          href={birthPagePath(locale)}
          data-ux-key="ux.newyear_screens.02.cross_birth"
          className={`${KR_SECONDARY_BUTTON} mt-3`}
        >
          {result.crossButton}
          <KrIcon name="next" size={20} />
        </EventLink>
      </div>
    </TrackOnFirstView>
  );
}

"use client";

/** 도구 쪽의 답이다. 든 패의 수와 네 기둥을 먼저 보이고 패는 바로 아래 상에서 뒤집힌다. */
import { useEffect, useRef, type JSX } from "react";

import { KR_BODY, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { SINSAL_KINDS } from "@/content/sinsal/kinds";
import { CARD_ID, CARD_SLUGS, type CardSlug } from "@/lib/sinsal/cards";
import { isHeld } from "@/lib/sinsal/explain";
import { countWord, josa } from "@/lib/sinsal/words";

import { ChartNotes } from "./ChartNotes";
import { Pillars } from "./Pillars";
import { useSinsal } from "./SinsalProvider";

const namesOf = (slugs: readonly CardSlug[]): string => slugs.map((slug) => SINSAL_KINDS[CARD_ID[slug]].name).join(", ");

export function DeckAnswer({ shared, ux }: { shared: readonly CardSlug[]; ux: string }): JSX.Element | null {
  const { outcome, asked } = useSinsal();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asked === 0) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [asked]);
  if (outcome === null) return null;

  const { chart, reading } = outcome;
  const held = CARD_SLUGS.filter((slug) => isHeld(reading.results[CARD_ID[slug]]));
  const split = held.filter((slug) => reading.results[CARD_ID[slug]].verdict === "split");
  const both = held.filter((slug) => shared.includes(slug));
  return (
    <div ref={top} tabIndex={-1} data-ux-key={`${ux}.result`} className="scroll-mt-4 outline-none">
      <Patch tone="kr-ottchil-raised">
        <h2 data-ux-key={`${ux}.count`} data-verdict={held.length} className={KR_DISPLAY}>
          {held.length === 0 ? "열두 패 가운데 든 것이 없어요" : `내 사주에 든 패 ${countWord(held.length)}`}
        </h2>
        {held.length === 0 ? null : <p className={`${KR_BODY} mt-1`}>{namesOf(held)}</p>}
        {split.length === 0 ? null : <p className={KR_BODY}>이 가운데 {josa(namesOf(split), "은")} 책마다 답이 갈려요.</p>}
        {both.length === 0 ? null : <p className={`${KR_BODY} font-bold`}>보낸 사람과 똑같이 {josa(namesOf(both), "이")} 들었어요.</p>}
        <div className="mt-4">
          <Pillars pillars={chart.pillars} lit={held.flatMap((slug) => reading.results[CARD_ID[slug]].spots)} uxKey={`${ux}.pillars`} />
        </div>
        <ChartNotes chart={chart} />
      </Patch>
    </div>
  );
}

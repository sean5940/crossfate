"use client";

/** 옻칠 상 위의 패 열두 장이다. 답이 나오면 든 패만 뒤집혀 자개가 켜지고 나머지는 어두워진다. */
import type { CSSProperties, JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { SINSAL_KINDS } from "@/content/sinsal/kinds";
import { CARD_ID, CARD_SLUGS } from "@/lib/sinsal/cards";
import { cardLine, isHeld } from "@/lib/sinsal/explain";
import { sinsalPath } from "@/lib/sinsal/paths";

import { CardArt } from "./CardArt";
import { useSinsal } from "./SinsalProvider";

/** 마지막 패까지 0.6초 안에 끝나게 든 패의 수로 나눈다. */
const SPREAD_MS = 180;

export function Deck({ ux }: { ux: string }): JSX.Element {
  const { outcome, asked } = useSinsal();
  const held = outcome === null ? [] : CARD_SLUGS.filter((slug) => isHeld(outcome.reading.results[CARD_ID[slug]]));
  return (
    <ul data-ux-key={`${ux}.deck`} className="grid grid-cols-3 gap-x-3 gap-y-5 min-[560px]:grid-cols-4 min-[1100px]:grid-cols-6 min-[1100px]:gap-x-4">
      {CARD_SLUGS.map((slug, index) => {
        const id = CARD_ID[slug];
        const on = held.includes(slug);
        const state = outcome === null ? "idle" : on ? "held" : "dark";
        const delay = on ? Math.round((held.indexOf(slug) * SPREAD_MS) / held.length) : 0;
        return (
          <li key={slug} className="min-w-0">
            <Link href={sinsalPath(slug)} prefetch={false} data-ux-key={`${ux}.card.${slug}`} data-card-state={state} className="block text-center">
              <span key={asked} className="sinsal-card" style={{ "--sinsal-delay": `${delay}ms` } as CSSProperties}>
                <span aria-hidden="true" className="sinsal-card-back" />
                <CardArt slug={slug} sizes="(min-width: 1100px) 130px, (min-width: 560px) 140px, 30vw" eager={index < 3} />
              </span>
              <span className={`${KR_LABEL} mt-2 block font-bold! underline underline-offset-4`}>{SINSAL_KINDS[id].name}</span>
              <span className={`${KR_CAPTION} mt-0.5 block ${state === "held" ? "text-(--kr-jagae)" : "text-(--kr-mosi-muted)"}`}>
                {outcome === null ? SINSAL_KINDS[id].short : cardLine(outcome.reading.results[id], outcome.chart.pillars)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

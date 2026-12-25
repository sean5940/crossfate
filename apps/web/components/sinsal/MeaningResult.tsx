"use client";

/** 뜻 쪽의 답이다. 있는지를 크게 먼저 말하고 어느 줄로 찾았는지 이어서 보인다. */
import { useEffect, useRef, type JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { SINSAL_KINDS } from "@/content/sinsal/kinds";
import { CARD_ID, CARD_SLUGS, type CardSlug } from "@/lib/sinsal/cards";
import { isHeld, shortSpot, verdictNote, verdictWords, wayLines } from "@/lib/sinsal/explain";
import { josa } from "@/lib/sinsal/words";

import { CardLines } from "./CardLines";
import { ChartNotes } from "./ChartNotes";
import { Pillars } from "./Pillars";
import { Sentences } from "./Sentences";
import { useSinsal } from "./SinsalProvider";

const OTHERS = 3;

export function MeaningResult({ slug, ux }: { slug: CardSlug; ux: string }): JSX.Element | null {
  const { outcome, asked } = useSinsal();
  const uxKey = (name: string) => `${ux}.${name}`;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asked === 0) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [asked]);
  if (outcome === null) return null;

  const { chart, reading } = outcome;
  const id = CARD_ID[slug];
  const result = reading.results[id];
  const { name } = SINSAL_KINDS[id];
  const note = verdictNote(result);
  const lines = wayLines(result, chart.pillars);
  const others = CARD_SLUGS.filter((other) => other !== slug && isHeld(reading.results[CARD_ID[other]])).slice(0, OTHERS);
  return (
    <div ref={top} tabIndex={-1} data-ux-key={uxKey("result")} className="scroll-mt-4 outline-none">
      <PatchGrid columns={1}>
        <Patch tone="kr-ottchil-raised">
          <p className={KR_LABEL}>내 사주에 {josa(name, "은")}</p>
          <p data-ux-key={uxKey("verdict")} data-verdict={result.verdict} className={KR_DISPLAY}>
            {verdictWords(result)}
          </p>
          {note === null ? null : <p className={`${KR_BODY} mt-1`}><Sentences text={note} /></p>}
          <div className="mt-4">
            <Pillars pillars={chart.pillars} lit={result.spots} uxKey={uxKey("pillars")} />
          </div>
          <ul data-ux-key={uxKey("ways")} className={`mt-4 grid gap-3 ${lines.length > 1 ? "min-[560px]:grid-cols-2" : ""}`}>
            {lines.map(({ key, name: way, found, text }) => (
              <li key={key} className={`border-l-4 pl-3 ${found ? "border-(--kr-jagae)" : "border-(--kr-ink-muted)"}`}>
                <p className={`${KR_LABEL} font-bold!`}>
                  {way} {found ? "있어요" : "없어요"}
                </p>
                <p className={KR_LABEL}><Sentences text={text} /></p>
              </li>
            ))}
          </ul>
          <ChartNotes chart={chart} />
        </Patch>
        {others.length === 0 ? null : (
          <Patch tone="kr-saemosi">
            <h2 className={`${KR_BRAND} mb-2`}>{isHeld(result) ? "함께 든 다른 패" : "내 사주에는 이런 패가 들었어요"}</h2>
            <CardLines
              uxKey={uxKey("other")}
              cards={others.map((other) => ({
                slug: other,
                name: SINSAL_KINDS[CARD_ID[other]].name,
                text: shortSpot(reading.results[CARD_ID[other]], chart.pillars),
              }))}
            />
            <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>책마다 답이 갈리는 패도 함께 보여 드려요.</p>
          </Patch>
        )}
      </PatchGrid>
    </div>
  );
}

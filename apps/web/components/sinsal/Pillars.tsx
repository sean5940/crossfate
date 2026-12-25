"use client";

/** 네 기둥의 나무 활자다. 찾은 글자만 자개빛으로 켠다. */
import type { JSX } from "react";

import { elementOf, WoodType, type GanjiLetter } from "@/components/date-tools/WoodType";
import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { SinsalPillars, Spot } from "@crossfate/engines/sinsal";
import { PILLAR_WORDS } from "@/lib/sinsal/words";

const COLUMNS = ["hour", "day", "month", "year"] as const;

export function Pillars({ pillars, lit, uxKey }: { pillars: SinsalPillars; lit: readonly Spot[]; uxKey: string }): JSX.Element {
  const isLit = (at: Spot["at"], part: Spot["part"]) => lit.some((spot) => spot.at === at && spot.part === part);
  return (
    <ul data-ux-key={uxKey} className="grid max-w-[360px] grid-cols-4 gap-2">
      {COLUMNS.map((at) => {
        const pillar = pillars[at];
        const letters: readonly { part: Spot["part"]; letter: GanjiLetter; sound: string }[] =
          pillar === null
            ? []
            : [
                { part: "stem", letter: { stem: pillar.stem }, sound: pillar.stem },
                { part: "branch", letter: { branch: pillar.branch }, sound: pillar.branch },
              ];
        return (
          <li key={at} className="min-w-0">
            <p className={`${KR_LABEL} mb-1 text-center`}>{PILLAR_WORDS[at]}</p>
            {letters.length === 0 ? (
              <p className={`${KR_CAPTION} flex min-h-[150px] items-center justify-center border border-dashed border-(--kr-mosi-muted) text-center`}>모름</p>
            ) : (
              <div className="grid gap-1.5">
                {letters.map(({ part, letter, sound }) => {
                  const on = isLit(at, part);
                  return (
                    <div key={part} data-lit={on ? "" : undefined}>
                      <WoodType letter={letter} sound={sound} element={elementOf(letter)} lit={on} />
                      {on ? <span className="sr-only">찾은 글자</span> : null}
                    </div>
                  );
                })}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

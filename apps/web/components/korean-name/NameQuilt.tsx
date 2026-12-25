/** 내 글자 여섯 개를 오행의 다섯 조각에 나눠 놓은 조각보다. 글자가 없는 조각은 아직 꿰매지 않은 빈자리로 보인다. */
import type { JSX } from "react";

import type { NameReading } from "@crossfate/engines/korean-name";

import { elementOf, ELEMENT_BAND, glyphOf, type GanjiLetter } from "@/components/date-tools/WoodType";
import { KR_CAPTION, KrWeave } from "@/components/newyear/kr-ui";
import { ELEMENTS, type SajuElement } from "@/content/date-tools/codes";

import { nameKey } from "./keys";

export interface QuiltWords {
  title: string;
  empty: string;
  elements: Readonly<Record<SajuElement, string>>;
}

const REST = ["bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)", "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)", "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)"];

/** 빈자리를 꿰매러 온 바늘이다. */
function Needle(): JSX.Element {
  return (
    <svg viewBox="0 0 48 96" aria-hidden="true" className="mx-auto h-24 w-12 max-w-full">
      <path d="M8 90C22 84 4 66 18 58C30 51 20 40 28 26" fill="none" className="stroke-(--kr-hongwha)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 3" />
      <path d="M26.5 27L38 5L31.5 29.5Z" className="fill-(--kr-text)" />
      <path d="M29.5 23.5L31.5 19.5" className="stroke-(--kr-bg)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function NameQuilt({ reading: { pillars, counts, element: scarce, missing }, words }: { reading: NameReading; words: QuiltWords }): JSX.Element {
  const letters = [pillars.year, pillars.month, pillars.day].flatMap(({ stem, branch }): GanjiLetter[] => [{ stem }, { branch }]);
  const rows = Math.max(2, ...ELEMENTS.map((element) => counts[element]));
  return (
    <figure className="min-w-0">
      <ul data-ux-key={nameKey("quilt")} className="grid grid-cols-[repeat(5,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {ELEMENTS.map((element, column) => {
          const mine = letters.filter((letter) => elementOf(letter) === element);
          const hole = element === scarce && missing;
          return (
            <li key={element} className="flex min-w-0 flex-col gap-[2px]" style={{ minHeight: rows * 58 + 30 }}>
              <span className={`${KR_CAPTION} px-0.5 py-1 text-center font-bold ${ELEMENT_BAND[element]}`}>{words.elements[element]}</span>
              {mine.map((letter, i) => (
                <span
                  key={i}
                  lang="zh-Hant"
                  className="flex h-14 shrink-0 items-center justify-center bg-(--kr-saemosi) font-[family-name:var(--kr-font-ganji)] text-[32px] leading-none font-bold text-(--kr-ottchil) dark:bg-(--kr-ink-muted) dark:text-(--kr-mosi)"
                >
                  {glyphOf(letter)}
                </span>
              ))}
              {hole ? (
                <span className="flex flex-1 flex-col items-center justify-center gap-1 border-2 border-dashed border-(--kr-hongwha) bg-(--kr-bg) py-1">
                  <Needle />
                  <span className={`${KR_CAPTION} font-bold`}>{words.empty}</span>
                </span>
              ) : (
                <span className={`relative isolate flex-1 ${REST[column % REST.length]}`}>
                  {mine.length === 0 ? <span className={`${KR_CAPTION} block pt-2 text-center`}>{words.empty}</span> : null}
                  <KrWeave />
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <figcaption className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{words.title}</figcaption>
    </figure>
  );
}

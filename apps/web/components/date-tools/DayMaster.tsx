// 결과 맨 위의 「나는 어떤 글자로 태어났나」 다. 공유로 온 사람에게 보이는 카드도 같은 모양이다.
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { STEM_ELEMENT, stemIdOf, type Stem } from "@/content/date-tools/codes";
import type { ManseDayCopy } from "@/content/date-tools/manse/day";
import { fmt } from "@/i18n/format";

import { hanjaNamed, soundOf, spelledOut } from "./PillarTable";
import { StemFigure } from "./stem-figures";
import { WoodType } from "./WoodType";

export function DayMaster({
  copy,
  day,
  stem,
  titleId,
  uxKey,
  children,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  stem: Stem;
  titleId: string;
  uxKey?: (name: string) => string;
  children?: ReactNode;
}): JSX.Element {
  const id = stemIdOf(stem);
  const element = STEM_ELEMENT[stem];
  const words = day.stems[id];
  return (
    <section aria-labelledby={titleId}>
      <div className="grid grid-cols-2 gap-[2px] bg-(--kr-seam-line) p-[2px]">
        <StemFigure id={id} element={element} className="h-full w-full" />
        <div className="bg-(--kr-saemosi) p-4 dark:bg-(--kr-ottchil-raised)">
          <WoodType
            letter={{ stem }}
            sound={soundOf(copy, { stem })}
            element={copy.names.elements[element]}
            named={hanjaNamed(copy)}
            stacked={spelledOut(copy)}
            me
            size="large"
          />
        </div>
        <Patch tone="kr-saemosi" weave className="col-span-2">
          <h2 id={titleId} tabIndex={-1} data-ux-key={uxKey?.("day_title")} className={`${KR_LABEL} scroll-mt-4`}>
            {day.title}
          </h2>
          <p data-ux-key={uxKey?.("day_name")} className={`${KR_DISPLAY} mt-1`}>
            {fmt(day.heading, words)}
          </p>
          <p data-ux-key={uxKey?.("day_text")} className={`${KR_READING} mt-3`}>
            {words.text}
          </p>
          <p data-ux-key={uxKey?.("day_book")} className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>
            {words.book}
          </p>
          {children}
        </Patch>
      </div>
    </section>
  );
}

/** 올해나 곧 올 해의 천간이 나에게 어떤 십신인지 한 줄로 적는다. */
export function YearGod({
  copy,
  day,
  year,
  uxKey,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  year: { year: number; pillar: string; god: keyof ManseDayCopy["tenGods"] };
  uxKey: (name: string) => string;
}): JSX.Element {
  const vars = { year: year.year, pillar: year.pillar, god: copy.names.tenGods[year.god], meaning: day.tenGods[year.god] };
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonssuk" weave>
        <h3 className={KR_LABEL}>{fmt(day.year.title, vars)}</h3>
        <p data-ux-key={uxKey("year_god")} className={`${KR_BODY} mt-1`}>
          {fmt(day.year.text, vars)}
        </p>
      </Patch>
    </PatchGrid>
  );
}

// 결과 맨 위의 「나는 어떤 글자로 태어났나」 와, 카드를 받은 사람에게 보이는 작은 카드다.
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { STEM_ELEMENT, stemIdOf, type Stem, type TenGod } from "@/content/date-tools/codes";
import type { ManseDayCopy } from "@/content/date-tools/manse/day";
import { fmt } from "@/i18n/format";

import { dateToolKey } from "./messages";
import { hanjaNamed, soundOf, spelledOut } from "./PillarTable";
import { StemFigure } from "./stem-figures";
import { WoodType } from "./WoodType";

const key = (name: string) => dateToolKey("manse", name);

function DayType({ copy, stem, size }: { copy: DateToolScreenCopy; stem: Stem; size: "cell" | "large" }) {
  return (
    <WoodType
      letter={{ stem }}
      sound={soundOf(copy, { stem })}
      element={copy.names.elements[STEM_ELEMENT[stem]]}
      named={hanjaNamed(copy)}
      stacked={spelledOut(copy)}
      me
      size={size}
    />
  );
}

export function DayMaster({
  copy,
  day,
  stem,
  titleId,
  children,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  stem: Stem;
  titleId: string;
  /** 카드 바로 아래에 두는 저장·보내기다. */
  children?: ReactNode;
}): JSX.Element {
  const id = stemIdOf(stem);
  const words = day.stems[id];
  return (
    <section aria-labelledby={titleId}>
      <div className="grid grid-cols-2 gap-[2px] bg-(--kr-seam-line) p-[2px]">
        <StemFigure id={id} element={STEM_ELEMENT[stem]} className="h-full w-full" />
        <div className="flex items-center bg-(--kr-saemosi) p-4 dark:bg-(--kr-ottchil-raised) *:w-full">
          <DayType copy={copy} stem={stem} size="large" />
        </div>
        <Patch tone="kr-saemosi" weave className="col-span-2">
          <h2 id={titleId} tabIndex={-1} data-ux-key={key("day_title")} className={`${KR_LABEL} scroll-mt-4`}>
            {day.title}
          </h2>
          <p data-ux-key={key("day_name")} className={`${KR_DISPLAY} mt-1`}>
            {fmt(day.heading, words)}
          </p>
          <p data-ux-key={key("day_text")} className={`${KR_READING} mt-3`}>
            {words.text}
          </p>
          <p data-ux-key={key("day_book")} className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>
            {words.book}
          </p>
          {children}
        </Patch>
      </div>
    </section>
  );
}

/** 카드를 받은 사람이 보는 낮은 카드다. 바로 아래 입력 칸이 첫 화면에 함께 보이게 한 줄로 둔다. */
export function ReceivedCard({ copy, day, stem }: { copy: DateToolScreenCopy; day: ManseDayCopy; stem: Stem }): JSX.Element {
  const id = stemIdOf(stem);
  const words = day.stems[id];
  return (
    <section
      aria-labelledby="manse-received"
      className={
        "grid grid-cols-[72px_minmax(0,1fr)] gap-[2px] min-[600px]:grid-cols-[112px_minmax(0,1fr)] bg-(--kr-seam-line) p-[2px] " +
        "group-has-[[data-status=result]]/tool:hidden"
      }
    >
      <StemFigure id={id} element={STEM_ELEMENT[stem]} className="h-full w-full" />
      <Patch tone="kr-saemosi" weave className="p-3">
        <div className="flex items-center gap-3">
          <div className="w-[60px] shrink-0">
            <DayType copy={copy} stem={stem} size="cell" />
          </div>
          <div className="min-w-0">
            <h2 id="manse-received" data-ux-key={key("received_title")} className={KR_CAPTION}>
              {day.received.title}
            </h2>
            <p data-ux-key={key("received_name")} className={`${KR_BODY} font-bold`}>
              {fmt(day.heading, words)}
            </p>
            <p className={KR_CAPTION}>{day.received.note}</p>
          </div>
        </div>
      </Patch>
    </section>
  );
}

/** 올해나 곧 올 해의 천간이 나에게 어떤 십신인지 적는다. 해의 기둥은 입춘에 바뀌므로 그 날짜를 함께 밝힌다. */
export function YearGod({
  copy,
  day,
  year: { year, pillar, before, god, from },
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  year: { year: number; pillar: string; before: string; god: TenGod; from: string };
}): JSX.Element {
  const { old, scene } = day.tenGods[god];
  const vars = { year, pillar, before, god: copy.names.tenGods[god], old, scene, date: from };
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonssuk" weave>
        <h3 className={KR_BRAND}>{fmt(day.year.title, vars)}</h3>
        <p data-ux-key={key("year_god")} className={`${KR_BODY} mt-1`}>
          {fmt(day.year.text, vars)}
        </p>
        <p data-ux-key={key("year_from")} className={`${KR_CAPTION} mt-2`}>
          {fmt(day.year.from, vars)}
        </p>
      </Patch>
    </PatchGrid>
  );
}

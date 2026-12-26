/**
 * 사주를 적어 보내던 종이 한 장이다. 다섯 칸으로 접은 금이 옅게 비치고 양 끝에 청실과 홍실이 선 하나씩 지난다.
 * 입력과 답이 같은 종이를 쓴다. 서버가 그리는 보기와 브라우저의 답이 함께 쓰므로 상태를 두지 않는다.
 */
import type { JSX, ReactNode } from "react";

import { WoodType } from "@/components/date-tools/WoodType";
import { KR_BRAND, KR_CAPTION, KR_LABEL, KrWeave } from "@/components/newyear/kr-ui";
import { BRANCH_ELEMENT, STEM_ELEMENT } from "@/content/date-tools/codes";
import type { PairToolCopy } from "@/content/pair-match/types";
import type { PairPerson, PairReading } from "@/lib/pair-match/read";
import { dayName } from "@/lib/pair-match/words";

/** 다섯 칸 사이의 금 넷이다. 한쪽 면에만 그늘이 져 접힌 방향이 번갈아 보인다. */
const FOLDS = [
  { at: "left-[20%]", shade: "bg-linear-to-r" },
  { at: "left-[40%]", shade: "-translate-x-full bg-linear-to-l" },
  { at: "left-[60%]", shade: "bg-linear-to-r" },
  { at: "left-[80%]", shade: "-translate-x-full bg-linear-to-l" },
] as const;

export function PairPaper({
  children,
  className = "",
  faint = false,
}: {
  children: ReactNode;
  className?: string;
  /** 입력칸이 금을 토막 내는 자리에서는 그늘을 절반으로 옅게 해 얼룩으로 보이지 않게 한다. */
  faint?: boolean;
}): JSX.Element {
  const shadow = faint ? "opacity-[.12] dark:opacity-40" : "opacity-25 dark:opacity-80";
  return (
    <div className="border-2 border-(--kr-seam-line)">
      <div className={`relative isolate bg-(--kr-saemosi) text-(--kr-text) dark:bg-(--kr-ottchil-raised) ${className}`}>
        <KrWeave faint />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {FOLDS.map(({ at, shade }) => (
            <span key={at} className={`absolute inset-y-0 w-4 from-(--kr-seam-day) to-transparent dark:from-(--kr-seam-night) ${shadow} ${at} ${shade}`} />
          ))}
          <span className="absolute inset-y-0 left-0 w-[3px] bg-(--kr-jjok) dark:bg-(--kr-yeonjjok)" />
          <span className="absolute inset-y-0 right-0 w-[3px] bg-(--kr-hongwha)" />
        </span>
        {children}
      </div>
    </div>
  );
}

function DayColumn({ copy, name, person }: { copy: PairToolCopy; name: string; person: PairPerson }): JSX.Element {
  const { stem, branch } = person.day;
  return (
    <span className="flex min-w-0 flex-col px-1 text-center">
      <span className={`${KR_CAPTION} font-bold`}>{name}</span>
      <span className="mx-auto mt-1 block w-full max-w-[60px] min-[840px]:max-w-[72px]">
        <WoodType letter={{ stem }} sound={copy.sounds.stems[stem]} element={copy.elements[STEM_ELEMENT[stem]]} stacked={copy.romanized} />
        <WoodType letter={{ branch }} sound={copy.sounds.branches[branch]} element={copy.elements[BRANCH_ELEMENT[branch]]} stacked={copy.romanized} />
      </span>
      {/* 로마자는 활자 아래에 소리가 이미 한 줄씩 있고 이름을 다시 적으면 두 줄로 꺾인다. */}
      {copy.romanized ? null : <span className={`${KR_LABEL} mt-1 font-bold!`}>{dayName(copy, person)}</span>}
    </span>
  );
}

/** 종이의 양 끝 칸에 두 날을, 가운데 세 칸에 점수를 적는다. 읽어 주는 글은 곁의 제목이 맡는다. */
export function PairFace({ copy, names, reading }: { copy: PairToolCopy; names: readonly [string, string]; reading: PairReading }): JSX.Element {
  const [one, two] = reading.people;
  // 태국어의 「점」 은 길어서 점수 곁에 두면 좁은 폭에서 점수가 두 줄로 꺾인다. 점수 아래에 놓는다.
  const under = copy.points.length > 4;
  return (
    <span aria-hidden="true" className="grid grid-cols-5 py-3">
      <DayColumn copy={copy} name={names[0]} person={one} />
      <span className={`col-span-3 flex items-center justify-center${under ? " flex-col" : ""}`}>
        <span className="font-[family-name:var(--kr-font-serif)] text-[104px] leading-none font-bold tabular-nums">{reading.score}</span>
        <span className={`${KR_BRAND} ${under ? "mt-1" : "mt-14 ml-1"}`}>{copy.points}</span>
      </span>
      <DayColumn copy={copy} name={names[1]} person={two} />
    </span>
  );
}

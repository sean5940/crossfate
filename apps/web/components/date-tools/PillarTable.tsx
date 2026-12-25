// 네 기둥 표다. 서버가 그리는 보기 표와 브라우저의 결과가 함께 쓴다.
import type { JSX, ReactNode } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { STEM_GLYPHS } from "@/content/date-tools/codes";

import type { ManseTable } from "./compute";
import { elementOf, WoodType, type GanjiLetter } from "./WoodType";

const COLUMNS = ["hour", "day", "month", "year"] as const;

type Column = ManseTable["day"];

interface Row {
  id: string;
  label: string;
  /** 천간의 십신과 지지의 십신은 이름이 같아 읽어 주는 이름으로 가른다. */
  spoken?: string;
  cell: (column: Column) => ReactNode;
  letter?: (column: Column) => GanjiLetter;
}

/** 표의 다섯 줄이다. */
function rowsOf({ manse: words, names }: DateToolScreenCopy): readonly Row[] {
  return [
    {
      id: "stem_god",
      label: words.tenGod,
      spoken: words.stemTenGod,
      cell: ({ stemTenGod }) => (stemTenGod === "day_master" ? words.me : names.tenGods[stemTenGod]),
    },
    { id: "stem", label: words.stem, cell: () => null, letter: ({ pillar }) => ({ stem: pillar.stem }) },
    { id: "branch", label: words.branch, cell: () => null, letter: ({ pillar }) => ({ branch: pillar.branch }) },
    {
      id: "branch_god",
      label: words.tenGod,
      spoken: words.branchTenGod,
      cell: ({ branchTenGod }) => names.tenGods[branchTenGod],
    },
    {
      id: "hidden",
      label: words.hidden,
      // 칸이 좁으면 이름과 이름 사이에서만 줄을 바꾼다.
      cell: ({ hiddenStems }) =>
        hiddenStems.map(({ stem }, index) => (
          <span key={stem} className="inline-block whitespace-nowrap">
            {names.stems[stem]}
            {index < hiddenStems.length - 1 ? "·" : null}
          </span>
        )),
    },
  ];
}

/** 간지를 한 글자로 적지 않는 언어다. 좁은 칸에서 소리와 오행을 두 줄로 나눈다. */
export function spelledOut({ names }: DateToolScreenCopy): boolean {
  return names.stems.갑.length > 1;
}

/** 활자 아래에 적는 소리다. 한자 이름을 그대로 쓰는 언어는 일본어만 음독을 따로 적는다. */
export function soundOf(copy: DateToolScreenCopy, letter: GanjiLetter): string | null {
  const { sounds } = copy;
  if ("stem" in letter) return sounds.stems[letter.stem];
  return sounds.branches[letter.branch];
}

/** 간지 이름을 한자로 적는 언어다. */
export function hanjaNamed({ names }: DateToolScreenCopy): boolean {
  return names.stems.갑 === STEM_GLYPHS.charAt(0);
}

export function PillarTable({
  copy,
  table,
  labelledBy,
  uxKey,
}: {
  copy: DateToolScreenCopy;
  table: ManseTable;
  labelledBy: string;
  /** 칸마다 요소 Key 를 단다. 보기 표는 결과와 Key 가 겹치지 않게 비워 둔다. */
  uxKey?: (name: string) => string;
}): JSX.Element {
  const rows = rowsOf(copy);
  const long = spelledOut(copy);
  const head = `${KR_LABEL} py-2 text-center`;
  const plain = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
  return (
    <table
      aria-labelledby={labelledBy}
      className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line)"
    >
      <thead>
        <tr>
          <td className={`${long ? "w-[60px]" : "w-[52px]"} ${plain}`} />
          {COLUMNS.map((id) => (
            <th
              key={id}
              scope="col"
              className={`${head} ${id === "day" ? "bg-(--kr-chija) font-bold text-(--kr-ottchil)" : plain}`}
            >
              {copy.manse[id]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id: row, label, spoken, cell, letter }, index) => (
          <tr key={row}>
            <th scope="row" className={`${KR_CAPTION} ${plain} px-1 py-2 text-center font-medium`}>
              {spoken ? <span className="sr-only">{spoken}</span> : null}
              <span aria-hidden={spoken ? true : undefined}>{label}</span>
            </th>
            {COLUMNS.map((id) => {
              const column = table[id];
              if (column === null) {
                return index > 0 ? null : (
                  <td
                    key={id}
                    rowSpan={rows.length}
                    data-ux-key={uxKey?.("hour_none")}
                    className={`${KR_CAPTION} ${plain} px-2 py-2 text-center align-middle text-(--kr-text-muted)`}
                  >
                    {copy.manse.hourNone}
                  </td>
                );
              }
              const tone = id === "day" ? "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil)" : plain;
              if (letter) {
                const carved = letter(column);
                return (
                  <td key={id} className={`p-1 align-top ${tone}`}>
                    <WoodType
                      letter={carved}
                      sound={soundOf(copy, carved)}
                      element={copy.names.elements[elementOf(carved)]}
                      named={hanjaNamed(copy)}
                      me={row === "stem" && id === "day"}
                      stacked={long}
                      uxKey={uxKey?.(`${row}_${id}`)}
                    />
                  </td>
                );
              }
              return (
                <td key={id} className={`px-0.5 py-2 text-center ${KR_CAPTION} ${tone}`}>
                  <span
                    data-ux-key={uxKey?.(`${row}_${id}`)}
                    className={`align-middle ${long ? "break-words" : "whitespace-nowrap"} ${
                      row === "stem_god" && id === "day" ? "font-bold" : ""
                    }`}
                  >
                    {cell(column)}
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

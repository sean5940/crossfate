import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { BRANCH_ELEMENT, STEM_ELEMENT, type SajuElement } from "@/content/date-tools/codes";
import { fmt } from "@/i18n/format";
import { dateToolHref } from "@/lib/date-tools/entries";

import type { DateToolResult, ManseTable } from "./compute";
import { dateToolKey, pillarText } from "./messages";
import { Disclaimer, RESULT_TITLE_ID, RuleList } from "./result-parts";

const key = (name: string) => dateToolKey("manse", name);

const COLUMNS = ["hour", "day", "month", "year"] as const;

const ELEMENTS: readonly { element: SajuElement; id: string }[] = [
  { element: "목", id: "wood" },
  { element: "화", id: "fire" },
  { element: "토", id: "earth" },
  { element: "금", id: "metal" },
  { element: "수", id: "water" },
];

type Column = ManseTable["day"];

interface Row {
  id: string;
  label: string;
  /** 천간의 십신과 지지의 십신은 이름이 같아 읽어 주는 이름으로 가른다. */
  spoken?: string;
  cell: (column: Column) => ReactNode;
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
    { id: "stem", label: words.stem, cell: ({ pillar }) => names.stems[pillar.stem] },
    { id: "branch", label: words.branch, cell: ({ pillar }) => names.branches[pillar.branch] },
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

/** 간지를 한 글자로 적지 않는 언어다. 큰 글자로 그리면 좁은 칸을 넘는다. */
function spelledOut({ names }: DateToolScreenCopy): boolean {
  return names.stems.갑.length > 1;
}

function PillarTable({ copy, table }: { copy: DateToolScreenCopy; table: ManseTable }) {
  const rows = rowsOf(copy);
  const long = spelledOut(copy);
  const head = `${KR_LABEL} py-2 text-center`;
  const plain = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
  return (
    <table
      aria-labelledby={RESULT_TITLE_ID}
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
        {rows.map(({ id: row, label, spoken, cell }, index) => (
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
                    data-ux-key={key("hour_none")}
                    className={`${KR_CAPTION} ${plain} px-2 py-2 text-center align-middle text-(--kr-text-muted)`}
                  >
                    {copy.manse.hourNone}
                  </td>
                );
              }
              const letter = row === "stem" || row === "branch";
              const element = row === "stem" ? STEM_ELEMENT[column.pillar.stem] : BRANCH_ELEMENT[column.pillar.branch];
              return (
                <td
                  key={id}
                  className={`px-0.5 py-2 text-center ${KR_CAPTION} ${
                    id === "day" ? "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil)" : plain
                  }`}
                >
                  <span
                    data-ux-key={key(`${row}_${id}`)}
                    className={
                      letter ? `${long ? `${KR_BRAND} block` : KR_DISPLAY} align-middle` : long ? "break-words" : "whitespace-nowrap"
                    }
                  >
                    {cell(column)}
                  </span>
                  {letter ? (
                    <span className={`align-middle text-(--kr-text-muted) ${long ? "" : "ml-1"}`}>{copy.names.elements[element]}</span>
                  ) : null}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Luck({ copy, table }: { copy: DateToolScreenCopy; table: ManseTable }) {
  const words = copy.manse;
  return (
    <section aria-labelledby="date-tool-luck">
      <h3 id="date-tool-luck" className={KR_BRAND}>
        {words.luck}
      </h3>
      {table.daewoon === null ? (
        <p data-ux-key={key("luck_none")} className={`${KR_BODY} mt-2`}>
          {words.luckNone}
        </p>
      ) : (
        <>
          <p data-ux-key={key("note_luck")} className={`${KR_BODY} mt-2`}>
            {words.luckNote}
          </p>
          <ol className="mt-3 grid grid-cols-[repeat(5,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {table.daewoon.rows.map(({ index, startAge, pillar }) => (
              <li
                key={index}
                data-ux-key={key("luck_item")}
                className="bg-(--kr-saemosi) py-2 text-center dark:bg-(--kr-ottchil-raised)"
              >
                <span className={`${KR_CAPTION} block text-(--kr-text-muted)`}>{fmt(words.age, { age: startAge })}</span>
                <span className={spelledOut(copy) ? `${KR_CAPTION} block font-bold` : `${KR_BRAND} block`}>
                  {pillarText(copy, pillar)}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

function ElementCounts({ copy, table }: { copy: DateToolScreenCopy; table: ManseTable }) {
  const words = copy.manse;
  const total = table.hour === null ? 6 : 8;
  return (
    <>
      <h3 className={KR_BRAND}>{words.elements}</h3>
      <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>
        {total === 6 ? words.of6 : words.of8}
      </p>
      <ul className="mt-3 space-y-2">
        {ELEMENTS.map(({ element, id }) => {
          const count = table.elements[element];
          return (
            <li key={id} className={`${KR_LABEL} grid items-center gap-3 ${
                spelledOut(copy) ? "grid-cols-[52px_minmax(0,1fr)_36px]" : "grid-cols-[24px_minmax(0,1fr)_36px]"
              }`}>
              <span>{copy.names.elements[element]}</span>
              <span aria-hidden="true" className="block h-3 bg-(--kr-seam-line)">
                <span
                  className="block h-3 bg-(--kr-jjok) dark:bg-(--kr-jagae)"
                  style={{ width: `${(count * 100) / total}%` }}
                />
              </span>
              <span data-ux-key={key(`element_${id}`)} className="text-right whitespace-nowrap">
                {fmt(words.count, { count })}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function ManseResult({
  copy,
  result: { table, rules },
}: {
  copy: DateToolScreenCopy;
  result: Extract<DateToolResult, { tool: "manse" }>;
}): JSX.Element {
  const words = copy.manse;
  return (
    <>
      <div className="space-y-8 min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1">
        <section aria-labelledby={RESULT_TITLE_ID}>
          <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={key("result_title")} className={`${KR_HEADLINE} mb-3 scroll-mt-4`}>
            {words.title}
          </h2>
          <PillarTable copy={copy} table={table} />
          <div className={`${KR_BODY} mt-3 space-y-1`}>
            <p data-ux-key={key("note_ten_god")}>{words.tenGodNote}</p>
            <p data-ux-key={key("note_hidden")}>{words.hiddenNote}</p>
          </div>
        </section>
        <Luck copy={copy} table={table} />
      </div>
      <PatchGrid columns={1} className="min-[1100px]:col-start-2 min-[1100px]:row-start-2">
        <Patch tone="kr-saemosi" weave>
          <ElementCounts copy={copy} table={table} />
        </Patch>
      </PatchGrid>
      <PatchGrid
        columns={1}
        className="min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-3 min-[1100px]:self-start"
      >
        <Patch tone="kr-saemosi" weave>
          <RuleList tool="manse" title={words.rules} rules={rules} />
        </Patch>
      </PatchGrid>
      <div className="space-y-3 min-[1100px]:col-start-1 min-[1100px]:row-start-4">
        <Button href={dateToolHref("iljin", copy.locale)} uxKey={key("link_iljin")}>
          {words.toIljin}
        </Button>
        <Button variant="secondary" href={dateToolHref("taekil", copy.locale)} uxKey={key("link_taekil")}>
          {words.toTaekil}
        </Button>
        <Disclaimer tool="manse" text={table.disclaimer} />
      </div>
    </>
  );
}

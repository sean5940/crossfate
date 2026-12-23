import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolHref } from "@/lib/date-tools/entries";

import type { DateToolResult, ManseTable } from "./compute";
import { branchElement, dateToolKey, stemElement, type Element } from "./messages";
import { Disclaimer, RESULT_TITLE_ID, RuleList } from "./result-parts";

const key = (name: string) => dateToolKey("manse", name);

const COLUMNS = [
  { id: "hour", label: "시" },
  { id: "day", label: "일" },
  { id: "month", label: "월" },
  { id: "year", label: "연" },
] as const;

const ELEMENTS: readonly { element: Element; id: string }[] = [
  { element: "목", id: "wood" },
  { element: "화", id: "fire" },
  { element: "토", id: "earth" },
  { element: "금", id: "metal" },
  { element: "수", id: "water" },
];

type Column = ManseTable["day"];

/** 표의 다섯 줄이다. 천간의 십신과 지지의 십신은 이름이 같아 읽어 주는 이름으로 가른다. */
const ROWS: readonly { id: string; label: string; spoken?: string; cell: (column: Column) => ReactNode }[] = [
  {
    id: "stem_god",
    label: "십신",
    spoken: "천간의 십신",
    cell: ({ stemTenGod }) => (stemTenGod === "day_master" ? "나(일간)" : stemTenGod),
  },
  { id: "stem", label: "천간", cell: ({ pillar }) => pillar.stem },
  { id: "branch", label: "지지", cell: ({ pillar }) => pillar.branch },
  { id: "branch_god", label: "십신", spoken: "지지의 십신", cell: ({ branchTenGod }) => branchTenGod },
  { id: "hidden", label: "지장간", cell: ({ hiddenStems }) => hiddenStems.map(({ stem }) => stem).join("·") },
];

function PillarTable({ table }: { table: ManseTable }) {
  const head = `${KR_LABEL} py-2 text-center`;
  const plain = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
  return (
    <table
      aria-labelledby={RESULT_TITLE_ID}
      className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line)"
    >
      <thead>
        <tr>
          <td className={`w-[52px] ${plain}`} />
          {COLUMNS.map(({ id, label }) => (
            <th
              key={id}
              scope="col"
              className={`${head} ${id === "day" ? "bg-(--kr-chija) font-bold text-(--kr-ottchil)" : plain}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map(({ id: row, label, spoken, cell }, index) => (
          <tr key={row}>
            <th scope="row" className={`${KR_CAPTION} ${plain} px-1 py-2 text-center font-medium`}>
              {spoken ? <span className="sr-only">{spoken}</span> : null}
              <span aria-hidden={spoken ? true : undefined}>{label}</span>
            </th>
            {COLUMNS.map(({ id }) => {
              const column = table[id];
              if (column === null) {
                return index > 0 ? null : (
                  <td
                    key={id}
                    rowSpan={ROWS.length}
                    data-ux-key={key("hour_none")}
                    className={`${KR_CAPTION} ${plain} px-2 py-2 text-center align-middle text-(--kr-text-muted)`}
                  >
                    태어난 시간을 몰라 비워 두었어요.
                  </td>
                );
              }
              const letter = row === "stem" || row === "branch";
              const element = row === "stem" ? stemElement(column.pillar.stem) : branchElement(column.pillar.branch);
              return (
                <td
                  key={id}
                  className={`px-0.5 py-2 text-center ${KR_CAPTION} ${
                    id === "day" ? "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil)" : plain
                  }`}
                >
                  <span
                    data-ux-key={key(`${row}_${id}`)}
                    className={letter ? `${KR_DISPLAY} align-middle` : "whitespace-nowrap"}
                  >
                    {cell(column)}
                  </span>
                  {letter ? <span className="ml-1 align-middle text-(--kr-text-muted)">{element}</span> : null}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Luck({ table }: { table: ManseTable }) {
  return (
    <section aria-labelledby="date-tool-luck">
      <h3 id="date-tool-luck" className={KR_BRAND}>
        대운표
      </h3>
      {table.daewoon === null ? (
        <p data-ux-key={key("luck_none")} className={`${KR_BODY} mt-2`}>
          성별을 몰라 비워 두었어요. 대운은 성별에 따라 흐르는 방향이 달라요.
        </p>
      ) : (
        <>
          <p data-ux-key={key("note_luck")} className={`${KR_BODY} mt-2`}>
            대운은 열 해마다 바뀌는 큰 흐름이에요.
          </p>
          <ol className="mt-3 grid grid-cols-[repeat(5,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {table.daewoon.rows.map(({ index, startAge, pillar }) => (
              <li
                key={index}
                data-ux-key={key("luck_item")}
                className="bg-(--kr-saemosi) py-2 text-center dark:bg-(--kr-ottchil-raised)"
              >
                <span className={`${KR_CAPTION} block text-(--kr-text-muted)`}>{startAge}세</span>
                <span className={`${KR_BRAND} block`}>
                  {pillar.stem}
                  {pillar.branch}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

function ElementCounts({ table }: { table: ManseTable }) {
  const total = table.hour === null ? 6 : 8;
  return (
    <>
      <h3 className={KR_BRAND}>오행 분포</h3>
      <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>
        {total === 6 ? "여섯" : "여덟"} 글자 가운데 센 개수
      </p>
      <ul className="mt-3 space-y-2">
        {ELEMENTS.map(({ element, id }) => {
          const count = table.elements[element];
          return (
            <li key={id} className={`${KR_LABEL} grid grid-cols-[24px_minmax(0,1fr)_36px] items-center gap-3`}>
              <span>{element}</span>
              <span aria-hidden="true" className="block h-3 bg-(--kr-seam-line)">
                <span
                  className="block h-3 bg-(--kr-jjok) dark:bg-(--kr-jagae)"
                  style={{ width: `${(count * 100) / total}%` }}
                />
              </span>
              <span data-ux-key={key(`element_${id}`)} className="text-right whitespace-nowrap">
                {count}개
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function ManseResult({ result: { table, rules } }: { result: Extract<DateToolResult, { tool: "manse" }> }): JSX.Element {
  return (
    <>
      <div className="space-y-8 min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1">
        <section aria-labelledby={RESULT_TITLE_ID}>
          <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={key("result_title")} className={`${KR_HEADLINE} mb-3 scroll-mt-4`}>
            내 사주 네 기둥
          </h2>
          <PillarTable table={table} />
          <div className={`${KR_BODY} mt-3 space-y-1`}>
            <p data-ux-key={key("note_ten_god")}>십신은 나를 뜻하는 일간과 다른 글자의 관계 이름이에요.</p>
            <p data-ux-key={key("note_hidden")}>지장간은 지지 속에 들어 있는 천간이에요.</p>
          </div>
        </section>
        <Luck table={table} />
      </div>
      <PatchGrid columns={1} className="min-[1100px]:col-start-2 min-[1100px]:row-start-2">
        <Patch tone="kr-saemosi" weave>
          <ElementCounts table={table} />
        </Patch>
      </PatchGrid>
      <PatchGrid
        columns={1}
        className="min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-3 min-[1100px]:self-start"
      >
        <Patch tone="kr-saemosi" weave>
          <RuleList tool="manse" title="계산에 쓴 기준" rules={rules} />
        </Patch>
      </PatchGrid>
      <div className="space-y-3 min-[1100px]:col-start-1 min-[1100px]:row-start-4">
        <Button href={dateToolHref("iljin")} uxKey={key("link_iljin")}>
          오늘의 일진 보기
        </Button>
        <Button variant="secondary" href={dateToolHref("taekil")} uxKey={key("link_taekil")}>
          택일로 날 고르기
        </Button>
        <Disclaimer tool="manse" text={table.disclaimer} />
      </div>
    </>
  );
}

/**
 * 한 해가 한 폭인 10년치 표다. 병풍처럼 폭이 이어지고 이웃한 두 폭이 맞닿는 골에만 그늘이 진다.
 * 폭 390 은 다섯 폭씩 두 줄이고 폭 1100 부터 열 폭 한 줄이다. `display` 를 바꾸면 표의 뜻이 사라져 역할을 적어 둔다.
 */
import type { JSX } from "react";

import { JAGAE_PIECE, jagaeTone } from "@/components/newyear/JagaeHero";
import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { dayName, shortDay, shortWeekday, yearName, type LunarWords } from "@/lib/lunar/words";
import type { YearPanel } from "@/lib/lunar/years";

import { lunarKey } from "./keys";

const PAPER = ["bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)", "bg-(--kr-yeonchija) dark:bg-(--kr-jjok-night)"] as const;

/** 짝수 폭은 오른쪽이, 홀수 폭은 왼쪽이 접혀 들어간다. 글자가 놓이는 가운데에는 그늘이 닿지 않는다. */
const FOLD_SHADE = "from-[color-mix(in_srgb,var(--kr-ottchil)_20%,transparent)] to-transparent to-40% dark:from-(--kr-ottchil)";
const FOLD = [`bg-linear-to-l ${FOLD_SHADE}`, `bg-linear-to-r ${FOLD_SHADE}`] as const;

/** 폭 위에 이어 붙인 조각보다. 옆 폭은 비워 두 폭에 한 번씩 놓인다. */
const JOGAK = [
  { d: "M0 0H30L22 26H0Z", fill: "var(--kr-yeonjjok)" },
  { d: "M30 0H58V14L25.7 14Z", fill: "var(--kr-chija)" },
  { d: "M58 0H96V26H72L58 14Z", fill: "var(--kr-yeonssuk)" },
  { d: "M25.7 14H58L72 26H22Z", fill: "var(--kr-saemosi)" },
  { d: "M0 26H44V48H0Z", fill: "var(--kr-chija-mid)" },
  { d: "M44 26H66L60 48H44Z", fill: "var(--kr-jjok)" },
  { d: "M66 26H96V48H60Z", fill: "var(--kr-yeonjjok)" },
] as const;

/** 귀갑 조각을 엇갈려 박은 자리다. */
const JAGAE = Array.from({ length: 6 }, (_, column) =>
  Array.from({ length: 3 }, (_, row) => ({ x: column * 18 - 6, y: row * 20 + (column % 2) * 10 - 6, index: row + column * 3 })),
).flat();

function PanelTop({ mirrored }: { mirrored: boolean }): JSX.Element {
  const look = `h-full w-full ${mirrored ? "-scale-x-100" : ""}`;
  return (
    <>
      <svg viewBox="0 0 96 48" preserveAspectRatio="xMidYMid slice" className={look} aria-hidden="true" focusable="false" data-kr-day-only="">
        {JOGAK.map(({ d, fill }) => (
          <path key={d} d={d} fill={fill} stroke="var(--kr-seam-day)" strokeWidth={1.5} />
        ))}
      </svg>
      <svg viewBox="0 0 96 48" preserveAspectRatio="xMidYMid slice" className={look} aria-hidden="true" focusable="false" data-kr-night-only="">
        {JAGAE.map(({ x, y, index }) => (
          <path key={index} d={JAGAE_PIECE} transform={`translate(${x} ${y})`} {...jagaeTone(index)} />
        ))}
      </svg>
    </>
  );
}

export function TenYears({ words, panels, labelledBy }: { words: LunarWords; panels: readonly YearPanel[]; labelledBy: string }): JSX.Element {
  const { ten } = words.tool;
  // 「Sep 15」 처럼 달 이름을 적는 언어와 숫자 폭이 넓은 태국어는 폭 390 에서 글자를 줄인다.
  const narrow = ten.short.includes("{mon}") || words.locale === "th";
  return (
    <table role="table" aria-labelledby={labelledBy} data-ux-key={lunarKey("ten_years")} className="block w-full bg-(--kr-ottchil) p-[2px] dark:bg-(--kr-seam-night)">
      <thead role="rowgroup" className="sr-only">
        <tr role="row">
          <th role="columnheader" scope="col">
            {ten.columns.year}
          </th>
          <th role="columnheader" scope="col">
            {ten.columns.date}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="grid grid-cols-[repeat(5,minmax(0,1fr))] gap-x-px gap-y-[6px] min-[1100px]:grid-cols-[repeat(10,minmax(0,1fr))]">
        {panels.map(({ year, days }, index) => {
          const side = index % 2 === 0 ? 0 : 1;
          return (
            <tr key={year} role="row" data-year={year} className={`flex min-w-0 flex-col items-center pb-2 text-center text-(--kr-text) min-[1100px]:pb-8 ${PAPER[side]} ${FOLD[side]}`}>
              <th role="rowheader" scope="row" className={`${KR_CAPTION} w-full font-medium! tabular-nums`}>
                <span aria-hidden="true" className="block h-2 bg-(--kr-jjok) dark:bg-(--kr-jagae-deep)" />
                <span aria-hidden="true" className="mb-1 block h-4 overflow-hidden min-[1100px]:mb-5 min-[1100px]:h-14">
                  {side === 0 ? <PanelTop mirrored={index % 4 === 2} /> : null}
                </span>
                {yearName(words, year)}
              </th>
              <td role="cell" className="block">
                {days.length === 0 ? <span className={`${KR_CAPTION} block leading-[28px]!`}>{ten.none}</span> : null}
                {days.map(({ date, clamped, leap }) => (
                  <span key={date} className="block min-[1100px]:mt-1">
                    <span aria-hidden="true">
                      <span className={`${KR_BRAND} block whitespace-nowrap tabular-nums ${narrow ? "max-[1099px]:text-[15px] max-[1099px]:tracking-tight" : ""}`}>{shortDay(words, date)}</span>
                      <span className={`${KR_CAPTION} block`}>{shortWeekday(words, date)}</span>
                    </span>
                    <span className="sr-only">{dayName(words, date)}</span>
                    {clamped ? <span className={`${KR_CAPTION} block`}>{ten.clamped}</span> : null}
                    {leap ? <span className={`${KR_CAPTION} block`}>{ten.leap}</span> : null}
                  </span>
                ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

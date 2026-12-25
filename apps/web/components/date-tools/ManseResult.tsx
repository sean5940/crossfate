import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { SinsalEntry } from "@/components/sinsal/SinsalEntry";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { SajuElement } from "@/content/date-tools/codes";
import type { ManseDayCopy } from "@/content/date-tools/manse/day";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import { fmt } from "@/i18n/format";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";
import { dateToolHref } from "@/lib/date-tools/entries";
import { KOREAN_NAME_PATH } from "@/lib/korean-name/paths";

import type { DateToolResult, ManseTable } from "./compute";
import { DayCardShare } from "./DayCardShare";
import { DayMaster, YearGod } from "./DayMaster";
import { dateToolKey, dateWords, pillarText } from "./messages";
import { PillarTable, spelledOut } from "./PillarTable";
import { Disclaimer, RESULT_TITLE_ID, RuleList } from "./result-parts";
import { ELEMENT_BAND } from "./WoodType";

const key = (name: string) => dateToolKey("manse", name);
const PILLARS_TITLE_ID = "date-tool-pillars";

const ELEMENTS: readonly { element: SajuElement; id: string }[] = [
  { element: "목", id: "wood" },
  { element: "화", id: "fire" },
  { element: "토", id: "earth" },
  { element: "금", id: "metal" },
  { element: "수", id: "water" },
];

function Luck({
  copy,
  day,
  table,
  luckNow,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  table: ManseTable;
  luckNow: number | null;
}) {
  const words = copy.manse;
  const now = table.daewoon?.rows.find(({ index }) => index === luckNow);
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
                aria-current={index === luckNow ? "true" : undefined}
                // 칸의 글은 나이와 간지뿐이라 표지는 그림처럼 얹고 읽는 글은 아래 줄에 적는다.
                data-now={index === luckNow ? day.luckNow : undefined}
                className={
                  "pt-1 pb-2 text-center before:block before:text-[12px] before:leading-[18px] before:font-bold " +
                  (index === luckNow
                    ? "bg-(--kr-chija) text-(--kr-ottchil) before:content-[attr(data-now)]"
                    : "bg-(--kr-saemosi) before:content-['\\00a0'] dark:bg-(--kr-ottchil-raised)")
                }
              >
                <span className={`${KR_CAPTION} block ${index === luckNow ? "" : "text-(--kr-text-muted)"}`}>{fmt(words.age, { age: startAge })}</span>
                <span className={spelledOut(copy) ? `${KR_CAPTION} block font-bold` : `${KR_BRAND} block`}>
                  {pillarText(copy, pillar)}
                </span>
              </li>
            ))}
          </ol>
          {now ? (
            <p data-ux-key={key("luck_now")} className={`${KR_BODY} mt-3`}>
              {fmt(day.luckNowNote, { age: now.startAge, pillar: pillarText(copy, now.pillar) })}
            </p>
          ) : null}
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
              <span aria-hidden="true" className="block h-4 bg-(--kr-bg)">
                {/* 흰빛인 쇠와 어두운 판의 물이 바탕에 묻히지 않게 채운 칸마다 테두리를 두른다. */}
                {count === 0 ? null : (
                  <span
                    className={`block h-4 border border-(--kr-text-muted) ${ELEMENT_BAND[element]}`}
                    style={{ width: `${(count * 100) / total}%` }}
                  />
                )}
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
  day,
  result: { table, rules, luckNow, year },
  guide,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  result: Extract<DateToolResult, { tool: "manse" }>;
  /** 서버가 그린 읽는 법과 표다. 결과와 계산 기준 사이에 놓는다. */
  guide?: ReactNode;
}): JSX.Element {
  const words = copy.manse;
  return (
    <>
      <div className="space-y-8 min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1">
        <DayMaster copy={copy} day={day} stem={table.dayMaster} titleId={RESULT_TITLE_ID}>
          <DayCardShare copy={copy} day={day} stem={table.dayMaster} uxKey={key} />
        </DayMaster>
        <section aria-labelledby={PILLARS_TITLE_ID}>
          <h2 id={PILLARS_TITLE_ID} data-ux-key={key("result_title")} className={`${KR_HEADLINE} mb-3`}>
            {words.title}
          </h2>
          <PillarTable copy={copy} table={table} labelledBy={PILLARS_TITLE_ID} uxKey={key} />
          <div className={`${KR_BODY} mt-3 space-y-1`}>
            <p data-ux-key={key("note_ten_god")}>{words.tenGodNote}</p>
            <p data-ux-key={key("note_hidden")}>{words.hiddenNote}</p>
          </div>
          <SinsalEntry locale={copy.locale} uxKey={key("result_sinsal")} className="mt-4" />
        </section>
        <Luck copy={copy} day={day} table={table} luckNow={luckNow} />
        <YearGod
          copy={copy}
          day={day}
          year={{
            year: year.year,
            pillar: pillarText(copy, year.pillar),
            before: pillarText(copy, year.before),
            god: year.god,
            from: dateWords(copy.date, year.from).monthDay,
          }}
        />
      </div>
      <PatchGrid columns={1} className="min-[1100px]:col-start-2 min-[1100px]:row-start-2 min-[1100px]:self-start">
        <Patch tone="kr-saemosi" weave>
          <ElementCounts copy={copy} table={table} />
          {isKoreanNameIndexedLocale(copy.locale) ? (
            <Button variant="link" href={publicPath(copy.locale, KOREAN_NAME_PATH)} uxKey={key("link_korean_name")} className="mt-3">
              {KOREAN_NAME_ENTRY[copy.locale].fromChart}
            </Button>
          ) : null}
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
      {guide ? <div className="mt-6 min-w-0 min-[1100px]:col-span-2">{guide}</div> : null}
      <PatchGrid columns={1} className="min-[1100px]:col-span-2">
        <Patch tone="kr-saemosi" weave>
          <RuleList tool="manse" title={words.rules} rules={rules} />
        </Patch>
      </PatchGrid>
    </>
  );
}

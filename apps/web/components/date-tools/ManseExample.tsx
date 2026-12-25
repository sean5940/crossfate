// 넣기 전에도 보이는 보기 표다. 서버가 엔진으로 계산해 HTML 로만 보내므로 브라우저 묶음에 엔진이 딸려 가지 않는다.
import type { JSX } from "react";

import { computeManseTable } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { dateToolScreenCopy } from "@/content/date-tools";
import { manseGuideCopy } from "@/content/date-tools/manse/guide";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";

import { dateToolKey, dateWords } from "./messages";
import { PillarTable } from "./PillarTable";

/** 아직 오지 않은 날이라 누구의 생일도 아니다. 오행 다섯 가지가 다 나오는 날로 골랐다. */
export const EXAMPLE_BIRTH = { date: "2049-04-09", time: "15:20" } as const;

const TITLE_ID = "manse-example";

export function ManseExample({ locale, className }: { locale: AppLocale; className?: string }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const words = manseGuideCopy(locale).example;
  const table = computeManseTable(EXAMPLE_BIRTH);
  if (!table.ok) throw new Error(`보기 날짜를 계산하지 못했다: ${table.error}`);
  const date = fmt(copy.date.full, {
    year: Number(EXAMPLE_BIRTH.date.slice(0, 4)),
    month: dateWords(copy.date, EXAMPLE_BIRTH.date).month,
    day: Number(EXAMPLE_BIRTH.date.slice(8)),
  });
  return (
    <section aria-labelledby={TITLE_ID} className={className}>
      <h2 id={TITLE_ID} data-ux-key={dateToolKey("manse", "example_title")} className={KR_BRAND}>
        {words.title}
      </h2>
      <p data-ux-key={dateToolKey("manse", "example_note")} className={`${KR_CAPTION} mt-1 mb-3 text-(--kr-text-muted)`}>
        {fmt(words.note, { date, time: EXAMPLE_BIRTH.time })}
      </p>
      <PillarTable copy={copy} table={table} labelledBy={TITLE_ID} />
      <p className={`${KR_BODY} mt-3`}>{words.caption}</p>
    </section>
  );
}

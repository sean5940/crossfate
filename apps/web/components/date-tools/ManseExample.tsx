// 넣기 전에도 보이는 보기 표다. 서버가 엔진으로 계산해 HTML 로만 보내므로 브라우저 묶음에 엔진이 딸려 가지 않는다.
import type { JSX } from "react";

import { computeManseTable } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { dateToolScreenCopy } from "@/content/date-tools";
import { manseGuideCopy } from "@/content/date-tools/manse/guide";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { EXAMPLE_BIRTH } from "@/lib/date-tools/manse-example";

import { dateToolKey, dateWords } from "./messages";
import { PillarTable } from "./PillarTable";

const TITLE_ID = "manse-example";

export function ManseExample({ locale }: { locale: AppLocale }): JSX.Element {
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
    <section aria-labelledby={TITLE_ID}>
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

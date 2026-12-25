"use client";

/**
 * 해별 쪽에서 생일의 월과 일을 고르는 칸과, 그해 1·2월의 띠를 말하는 글과 날짜 띠다.
 * 글과 날짜 띠는 서버가 그려 두고 생일을 고르면 날짜 띠에 침이 꽂힌다. 고른 날짜는 이 부품의 상태에만 있다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import type { TurnDates, TurnRow } from "@/lib/birth-year/turns";
import type { SignFact } from "@/server/birth-year/view";

import { BirthdayAnswerPatches, BirthdayFields, useBirthday, type BirthdayToolCopy } from "./BirthdayParts";
import { SignRibbon } from "./SignRibbon";

const key = (name: string) => `ux.birth_year.05.${name}`;

export function AgeYearTool({
  locale,
  title,
  turn,
  row,
  signs,
  offsetMinutes,
  copy,
}: {
  locale: BirthYearLocale;
  title: string;
  turn: { title: string; text: string; before: string; after: string; dates: TurnDates };
  row: TurnRow;
  signs: readonly SignFact[];
  offsetMinutes: number;
  copy: BirthdayToolCopy;
}): JSX.Element {
  const birthday = useBirthday([row], offsetMinutes, row[0]);
  return (
    <>
      <section aria-labelledby="age-birthday">
        <PatchGrid columns={1}>
          <Patch tone="kr-yeonjjok" weave>
            <h2 id="age-birthday" className={`${KR_HEADLINE} mb-4`}>
              {title}
            </h2>
            <BirthdayFields birthday={birthday} tool={copy.tool} uxKey={key} />
          </Patch>
        </PatchGrid>
        {/* 위 묶음의 솔기와 겹쳐 한 장으로 이어 보이게 2px 올린다. */}
        <div role="status" className="-mt-[2px]" data-ux-key={key("result")}>
          {birthday.found === null ? null : (
            <PatchGrid columns={1}>
              <BirthdayAnswerPatches locale={locale} found={birthday.found} signs={signs} copy={copy} uxKey={key} brief />
            </PatchGrid>
          )}
        </div>
      </section>
      <section aria-labelledby="age-turn">
        <h2 id="age-turn" className={KR_HEADLINE}>
          {turn.title}
        </h2>
        <p data-ux-key={key("turn_text")} className={`${KR_BODY} mt-2 mb-6 max-w-[640px]`}>
          {turn.text}
        </p>
        <SignRibbon
          locale={locale}
          turn={turn.dates}
          before={turn.before}
          after={turn.after}
          copy={copy.ribbon}
          birthday={birthday.found?.birth ?? null}
          uxKey={key("ribbon")}
        />
      </section>
    </>
  );
}

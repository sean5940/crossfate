"use client";

/** 나이표 맨 위의 도구다. 태어난 날을 고르면 오늘 나이와 띠가 나온다. 고른 날짜는 이 부품의 상태에만 있다. */
import type { JSX } from "react";

import { KR_BODY, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import type { TurnRow } from "@/lib/birth-year/turns";
import type { SignFact } from "@/server/birth-year/view";

import { BirthdayAnswerPatches, BirthdayFields, useBirthday, type BirthdayToolCopy } from "./BirthdayParts";

const key = (name: string) => `ux.birth_year.01.${name}`;

export function BirthdayTool({
  locale,
  title,
  lead,
  turns,
  signs,
  offsetMinutes,
  copy,
}: {
  locale: BirthYearLocale;
  title: string;
  lead: string;
  turns: readonly TurnRow[];
  signs: readonly SignFact[];
  offsetMinutes: number;
  copy: BirthdayToolCopy;
}): JSX.Element {
  const birthday = useBirthday(turns, offsetMinutes);
  return (
    <div>
      <PatchGrid columns={1}>
        <Patch tone="kr-chija" weave>
          <h1 data-ux-key={key("title")} className={`${KR_DISPLAY} text-balance`}>
            {title}
          </h1>
          <p className={`${KR_BODY} mt-2 mb-5`}>{lead}</p>
          <BirthdayFields birthday={birthday} years={turns.map(([year]) => year).reverse()} tool={copy.tool} uxKey={key} />
        </Patch>
      </PatchGrid>
      {/* 위 묶음의 솔기와 겹쳐 한 장으로 이어 보이게 2px 올린다. */}
      <div role="status" className="-mt-[2px]" data-ux-key={key("result")}>
        {birthday.found === null ? null : (
          <PatchGrid columns={1}>
            <BirthdayAnswerPatches locale={locale} found={birthday.found} signs={signs} copy={copy} uxKey={key} />
          </PatchGrid>
        )}
      </div>
    </div>
  );
}

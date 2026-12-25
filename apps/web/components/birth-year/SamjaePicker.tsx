"use client";

/** 태어난 해를 고르면 그 띠의 삼재 해를 알려 준다. 고른 해는 이 부품의 상태에만 있다. */
import { useId, useState, type JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_CLASS } from "@/components/ui/Field";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { dateText } from "@/lib/birth-year/text";
import { branchOfYear, type TurnRow } from "@/lib/birth-year/turns";
import { fillTemplate } from "@/lib/fill-template";
import type { BirthYearCopy } from "@/server/birth-year/packs";
import type { SignFact } from "@/server/birth-year/view";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

const key = (name: string) => `ux.birth_year.03.${name}`;

export interface SamjaePickerCopy {
  samjae: Pick<
    BirthYearCopy["samjae"],
    "pickLabel" | "pickSign" | "pickNow" | "pickNext" | "pickBefore" | "pickBeforeNow" | "yearCell"
  >;
  stage: BirthYearCopy["stage"];
  choose: string;
}

/** 설날 전날이다. 이날까지 태어난 사람은 앞 해의 띠다. */
function eveOf([year, month, day]: TurnRow): { month: number; day: number } {
  const at = new Date(Date.UTC(year, month - 1, day - 1));
  return { month: at.getUTCMonth() + 1, day: at.getUTCDate() };
}

export function SamjaePicker({
  locale,
  thisYear,
  turns,
  signs,
  copy,
}: {
  locale: BirthYearLocale;
  thisYear: number;
  turns: readonly TurnRow[];
  signs: readonly SignFact[];
  copy: SamjaePickerCopy;
}): JSX.Element {
  const id = useId();
  const [year, setYear] = useState<number | null>(null);
  const row = turns.find(([each]) => each === year);
  const branch = year === null ? null : branchOfYear(year);
  const sign = branch === null ? undefined : signs[branch];
  const before = year === null ? undefined : signs[branchOfYear(year - 1)];
  return (
    <div>
      <label htmlFor={id} className={`${KR_LABEL} mb-1.5 block`}>
        {copy.samjae.pickLabel}
      </label>
      <select
        id={id}
        data-ux-key={key("year")}
        value={year ?? ""}
        onChange={(event) => setYear(Number(event.target.value))}
        className={`${FIELD_CLASS} max-w-[320px]`}
      >
        <option value="" disabled>
          {copy.choose}
        </option>
        {[...turns].reverse().map(([value]) => (
          <option key={value} value={value}>
            {fillTemplate(copy.samjae.yearCell, { year: value })}
          </option>
        ))}
      </select>
      <div role="status" data-ux-key={key("answer")}>
        {year === null || branch === null || sign === undefined || before === undefined || row === undefined ? null : (
          <div className="mt-5 flex items-start gap-4">
            <KitFigure asset={kitAssetOfBranch(branch)} size={160} box={96} alt={sign.alt} />
            <div className="min-w-0">
              <p className={KR_HEADLINE}>{fillTemplate(copy.samjae.pickSign, { year, name: sign.name })}</p>
              <p className={`${KR_BODY} mt-1`}>
                {sign.samjae.current === null || sign.samjae.stage === null
                  ? fillTemplate(copy.samjae.pickNext, {
                      from: sign.samjae.next[0],
                      to: sign.samjae.next[2],
                      previous: sign.samjae.previous[2],
                    })
                  : fillTemplate(copy.samjae.pickNow, {
                      year: thisYear,
                      stage: copy.stage[sign.samjae.stage],
                      from: sign.samjae.current[0],
                      to: sign.samjae.current[2],
                      next: sign.samjae.next[0],
                    })}
              </p>
              <p className={`${KR_BODY} mt-3 border-t border-(--kr-seam-line) pt-3`}>
                {fillTemplate(copy.samjae.pickBefore, { date: dateText(locale, eveOf(row)), name: before.name })}{" "}
                {fillTemplate(copy.samjae.pickBeforeNow, {
                  name: before.name,
                  from: (before.samjae.current ?? before.samjae.next)[0],
                  to: (before.samjae.current ?? before.samjae.next)[2],
                })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

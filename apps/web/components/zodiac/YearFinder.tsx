"use client";

/** 태어난 해를 고르면 띠와 그해 설날·입춘을 말한다. 고른 해는 이 부품의 상태에만 있다. */
import { useId, useState, type JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_CLASS } from "@/components/ui/Field";
import { Link } from "@/components/ui/Link";
import type { ZodiacCopy } from "@/content/zodiac";
import type { ZodiacLocale } from "@/i18n/zodiac-locales";
import { ageYearPath } from "@/lib/birth-year/years";
import { fillTemplate } from "@/lib/fill-template";
import { shownYear } from "@/server/newyear/shown-year";
import type { FinderYear } from "@/server/zodiac/view";

import { zodiacKey as key } from "./keys";
import { FIGURE_CLOTH, SignFigure } from "./SignFigure";

export function YearFinder({
  locale,
  years,
  names,
  copy,
  tableHref,
}: {
  locale: ZodiacLocale;
  years: readonly FinderYear[];
  names: readonly string[];
  copy: ZodiacCopy["finder"];
  /** 스크립트가 없는 사람이 해를 찾을 표다. */
  tableHref: string;
}): JSX.Element {
  const id = useId();
  const [year, setYear] = useState<number | null>(null);
  const found = years.find((one) => one.year === year);
  return (
    <div>
      <label htmlFor={id} className={`${KR_LABEL} mb-1.5 block`}>
        {copy.label}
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
        {[...years].reverse().map(({ year: value }) => (
          <option key={value} value={value}>
            {fillTemplate(copy.year, { year: shownYear(locale, value) })}
          </option>
        ))}
      </select>
      <noscript>
        <p className={`${KR_BODY} mt-3`}>
          <a href={tableHref} className="underline underline-offset-4">
            {copy.noScript}
          </a>
        </p>
      </noscript>
      <div role="status" data-ux-key={key("answer")}>
        {found === undefined ? null : <Answer locale={locale} found={found} names={names} copy={copy} />}
      </div>
      <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{copy.privacy}</p>
    </div>
  );
}

function Answer({ locale, found, names, copy }: { locale: ZodiacLocale; found: FinderYear; names: readonly string[]; copy: ZodiacCopy["finder"] }): JSX.Element {
  const words = { year: shownYear(locale, found.year), newYear: found.newYear, after: names[found.branch] ?? "", before: names[(found.branch + 11) % 12] ?? "" };
  return (
    <div className="mt-5">
      <div className="flex items-start gap-4">
        <SignFigure branch={found.branch} size={384} box={112} eager className={FIGURE_CLOTH} />
        <div className="min-w-0">
          <p className={KR_HEADLINE}>{fillTemplate(copy.answer, words)}</p>
          <p className={`${KR_BODY} mt-1`}>{fillTemplate(copy.before, words)}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 border-t border-(--kr-seam-line) min-[600px]:grid-cols-4">
        {[
          [copy.ganji, fillTemplate(copy.ganjiValue, { ganji: found.ganji })],
          [copy.color, found.color],
          [copy.newYear, found.newYear],
          [copy.ipchun, found.ipchun],
        ].map(([label, value]) => (
          <div key={label} className="border-b border-(--kr-seam-line) py-2.5">
            <dt className={`${KR_CAPTION} text-(--kr-text-muted)`}>{label}</dt>
            <dd className={KR_BRAND}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className={`${KR_BODY} mt-3`}>{fillTemplate(copy.saju[found.order], words)}</p>
      {found.hasPage ? (
        <Link href={ageYearPath(found.year)} prefetch={false} data-ux-key={key("to_age_year")} className={`${KR_BODY} mt-1 inline-flex min-h-12 items-center font-bold underline underline-offset-4`}>
          {fillTemplate(copy.more, words)}
        </Link>
      ) : null}
    </div>
  );
}

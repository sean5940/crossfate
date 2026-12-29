"use client";

/** 태어난 해를 고르면 네 나라의 셈을 함께 말한다. 고른 해와 「설 전에 태어났다」 는 표시는 이 부품의 상태에만 있다. */
import { useEffect, useId, useRef, useState, type JSX } from "react";

import { yearBranch } from "@crossfate/engines/birth-year/careful-years";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_CLASS } from "@/components/ui/Field";
import { HangulText } from "@/components/ui/HangulText";
import { Link } from "@/components/ui/Link";
import { FIGURE_CLOTH, SignFigure } from "@/components/zodiac/SignFigure";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { dateText } from "@/lib/birth-year/text";
import { carefulAnswers, carefulStrip, STRIP_YEARS, type Birth, type FinderCopy } from "@/lib/careful-year/answer";
import { besideCarefulYear } from "@/lib/careful-year/beside";
import { stripRows } from "@/lib/careful-year/order";
import { fillTemplate } from "@/lib/fill-template";
import type { EveRow } from "@/server/careful-year/view";
import { shownYear } from "@/server/newyear/shown-year";

import { carefulYearKey as key } from "./keys";
import { WEIGHT_FILL, WeightMark } from "./Weight";

const WEIGHTS = ["full", "part", "none"] as const;

interface Said {
  locale: CarefulYearLocale;
  /** 답이 가리키는 해다. */
  year: number;
  copy: FinderCopy;
}

export function CarefulYearFinder({ locale, year, copy, eves, signHrefs }: Said & { eves: readonly EveRow[]; /** 띠마다의 새해 운세다. 그 해의 운세가 아직 없으면 null 이다. */ signHrefs: readonly string[] | null }): JSX.Element {
  const id = useId();
  const field = useRef<HTMLSelectElement>(null);
  const [birth, setBirth] = useState<Birth | null>(null);
  const { finder, signs } = copy;
  const eve = eves.find(([one]) => one === birth?.birthYear);
  const said = birth === null ? null : carefulAnswers(locale, copy, birth, year);

  // 화면 코드가 붙기 전에 고른 해를 상태로 옮긴다. 그 뒤로는 onChange 가 맡는다.
  useEffect(() => {
    const picked = Number(field.current?.value);
    if (picked > 0) setBirth({ birthYear: picked, early: false });
  }, []);

  return (
    <div>
      <label htmlFor={id} className={`${KR_LABEL} mb-1.5 block`}>
        {finder.label}
      </label>
      <select ref={field} id={id} autoComplete="off" data-ux-key={key("year")} value={birth?.birthYear ?? ""} onChange={(event) => setBirth({ birthYear: Number(event.target.value), early: false })} className={`${FIELD_CLASS} max-w-[320px]`}>
        <option value="" disabled>
          {finder.choose}
        </option>
        {[...eves].reverse().map(([one]) => (
          <option key={one} value={one}>
            {fillTemplate(finder.option, { birth: shownYear(locale, one), beside: besideCarefulYear(locale, one) ?? "", sign: signs[yearBranch(one)] ?? "", year: shownYear(locale, year) })}
          </option>
        ))}
      </select>
      <noscript>
        <p className={`${KR_BODY} mt-3`}>
          <a href="#careful-table" className="underline underline-offset-4">
            {finder.noScript}
          </a>
        </p>
      </noscript>
      {birth === null || eve === undefined ? null : (
        <label className={`${KR_LABEL} mt-2 flex min-h-12 cursor-pointer items-center gap-2.5`}>
          <input type="checkbox" checked={birth.early} onChange={(event) => setBirth({ ...birth, early: event.target.checked })} data-ux-key={key("early")} className="size-5 shrink-0 accent-(--kr-jjok) dark:accent-(--kr-jagae)" />
          {fillTemplate(finder.early, { eve: dateText(locale, { month: eve[1], day: eve[2] }) })}
        </label>
      )}
      <div data-ux-key={key("answer")}>
        {/* 화면을 읽어 주는 도구가 고를 때마다 표까지 다 읽지 않게 요약만 알린다. */}
        <div role="status">{said === null ? null : <Summary said={said} />}</div>
        {birth === null || said === null ? null : <Details locale={locale} year={year} copy={copy} birth={birth} said={said} href={signHrefs?.[said.sign]} />}
      </div>
      <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{finder.privacy}</p>
    </div>
  );
}

type Answers = ReturnType<typeof carefulAnswers>;

/** 띠와 꼽는 나라의 수다. */
function Summary({ said: { sign, born, earlyNote, count } }: { said: Answers }): JSX.Element {
  return (
    <div className="mt-3">
      <div className="flex items-center gap-4">
        <SignFigure branch={sign} size={384} box={96} eager className={FIGURE_CLOTH} />
        <div className="min-w-0">
          <p className={`${KR_HEADLINE} kr-by-word break-keep`}>{born}</p>
          <p className={`${KR_BODY} mt-1`}>{count.title}</p>
          {count.split === null ? null : (
            <p className={`${KR_BODY} flex flex-wrap gap-x-5`}>
              {count.split.map(({ who, text }) => (
                <span key={who}>
                  {who} <strong>{text}</strong>
                </span>
              ))}
            </p>
          )}
          {count.notes.map((note) => (
            <p key={note} className={KR_CAPTION}>
              {note}
            </p>
          ))}
        </div>
      </div>
      {earlyNote === null ? null : <p className={`${KR_LABEL} mt-3`}>{earlyNote}</p>}
    </div>
  );
}

/** 나라마다의 답과 앞으로 열두 해다. */
function Details({ locale, year, copy, birth, said: { toDdi, answers }, href }: Said & { birth: Birth; said: Answers; href: string | undefined }): JSX.Element {
  return (
    <>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {answers.map(({ key: row, label, lines }) => (
          <li key={row} className="border-b border-(--kr-seam-line) py-3 min-[600px]:grid min-[600px]:grid-cols-[160px_minmax(0,1fr)] min-[600px]:gap-x-4">
            <p className={`${KR_LABEL} font-bold!`}>
              <HangulText text={label} locale={locale} />
            </p>
            {lines.map(({ who, text, weight }, at) => (
              <p key={who ?? row} className={`${KR_BODY} mt-1 grid grid-cols-[16px_minmax(0,1fr)] gap-x-2.5 min-[600px]:col-start-2 ${at === 0 ? "min-[600px]:mt-0" : ""}`}>
                <WeightMark weight={weight} className="mt-[5px]" />
                <span>
                  {who === null ? null : (
                    <>
                      <strong>{who}</strong>{" "}
                    </>
                  )}
                  <HangulText text={text} locale={locale} />
                </span>
              </p>
            ))}
          </li>
        ))}
      </ul>
      <p className={`${KR_CAPTION} mt-2`}>{copy.finder.age}</p>
      <Strip locale={locale} year={year} copy={copy} birth={birth} />
      {href === undefined ? null : (
        <Link href={href} prefetch={false} data-ux-key={key("to_sign")} className={`${KR_BODY} mt-2 inline-flex min-h-12 items-center font-bold underline underline-offset-4`}>
          {toDdi}
        </Link>
      )}
    </>
  );
}

/** 앞으로 열두 해를 조각 천처럼 이은 표다. 해 머리는 뒤 두 자리만 보이고 읽는 글에는 해를 다 적는다. */
function Strip({ locale, year, copy, birth }: Said & { birth: Birth }): JSX.Element {
  const { strip } = copy;
  const weights = carefulStrip(birth, year);
  const years = Array.from({ length: STRIP_YEARS }, (_, index) => shownYear(locale, year + index));
  return (
    <div className="mt-5">
      <p id="careful-strip" className={KR_BRAND}>
        {strip.title}
      </p>
      <table aria-labelledby="careful-strip" data-ux-key={key("strip")} className="mt-2 w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) tabular-nums">
        <thead>
          <tr>
            <td className="w-[76px] bg-(--kr-saemosi) min-[600px]:w-[120px] dark:bg-(--kr-ottchil-raised)" />
            {years.map((one, index) => (
              <th key={one} scope="col" className={`${KR_CAPTION} px-0 py-1 text-center font-bold ${index === 0 ? "bg-(--kr-text) text-(--kr-bg) max-[374px]:shadow-[0_0_0_2px_var(--kr-text)]" : "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)"}`}>
                <span className="sr-only">{one}</span>
                {/* 좁은 폭에서는 숫자가 칸보다 넓어 한 해 걸러 보이고 첫 칸의 바탕을 이음새까지 넓힌다. */}
                <span aria-hidden="true" className={`-mx-2 block whitespace-nowrap ${index % 2 === 1 ? "max-[429px]:invisible" : ""}`}>
                  {String(one).slice(-2)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stripRows(locale).map((row) => (
            <tr key={row}>
              <th scope="row" className={`${KR_CAPTION} bg-(--kr-saemosi) px-1.5 py-1.5 text-left font-bold dark:bg-(--kr-ottchil-raised)`}>
                {strip.rows[row]}
              </th>
              {weights[row].map((weight, index) => (
                <td key={years[index]} data-weight={weight} className={`${WEIGHT_FILL[weight]} p-0`}>
                  <span className="sr-only">{strip[weight]}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={`${KR_CAPTION} mt-2 flex flex-wrap gap-x-4 gap-y-1`}>
        {WEIGHTS.map((weight) => (
          <li key={weight} className="flex items-start gap-1.5">
            <WeightMark weight={weight} className="mt-0.5" />
            {strip[weight]}
          </li>
        ))}
      </ul>
    </div>
  );
}

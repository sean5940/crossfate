/** 신년 화면에서 나이표·해 소개·삼재 쪽으로 잇는 조각이다. 그 글이 없는 언어에서는 아무것도 그리지 않는다. */
import Link from "next/link";
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH, SAMJAE_PATH, yearInfoPath } from "@/lib/birth-year/years";
import { birthYearPack } from "@/server/birth-year/packs";
import { signAgesIn } from "@/server/birth-year/view";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "./AgeIndex";

const key = (name: string) => `ux.birth_year.04.${name}`;

/** 신년 입력 화면 아래의 이어지는 길이다. */
export function NewyearBirthYearLinks({ locale, className = "" }: { locale: NewyearLocale; className?: string }): JSX.Element | null {
  if (!isBirthYearLocale(locale)) return null;
  const { nav } = birthYearPack(locale).copy;
  const year = NEWYEAR_TARGET_YEAR;
  const links = [
    { name: "year", href: yearInfoPath(year), label: fmt(nav.year, { year }) },
    { name: "samjae", href: SAMJAE_PATH, label: fmt(nav.samjae, { year }) },
    { name: "age", href: AGE_PATH, label: nav.age },
  ];
  return (
    <KrPiece className={className}>
      <h2 className={KR_BRAND}>{nav.more}</h2>
      <ul className="mt-2">
        {links.map(({ name, href, label }) => (
          <li key={name} className="border-t border-(--kr-seam-line)">
            <Link
              href={publicPath(locale, href)}
              prefetch={false}
              data-ux-key={key(`to_${name}`)}
              className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}
            >
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

/** 띠 쪽에 놓는 태어난 해별 나이 표다. */
export function DdiAges({ locale, branch }: { locale: NewyearLocale; branch: number }): JSX.Element | null {
  if (!isBirthYearLocale(locale)) return null;
  const { title, note, link, columns, rows } = signAgesIn(locale, branch, NEWYEAR_TARGET_YEAR);
  return (
    <KrPiece>
      <h2 className={KR_BRAND}>{title}</h2>
      <table data-ux-key={key("ddi_ages")} className={`${TABLE_CLASS} mt-2`}>
        <thead>
          <tr>
            {[columns.year, columns.full, columns.counting].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.year}>
              <th scope="row" className={`${BODY_CELL} font-bold!`}>
                {row.year}
              </th>
              <td className={BODY_CELL}>{row.full}</td>
              <td className={BODY_CELL}>{row.counting}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3`}>{note}</p>
      <Link
        href={publicPath(locale, AGE_PATH)}
        prefetch={false}
        data-ux-key={key("ddi_to_age")}
        className={`${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`}
      >
        {link}
      </Link>
    </KrPiece>
  );
}

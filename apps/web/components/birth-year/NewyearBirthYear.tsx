/** 신년 화면에서 나이표·해 소개·삼재 쪽으로 잇는 조각이다. 그 글이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { calendarCopy } from "@/content/calendar";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH, SAMJAE_PATH, yearInfoPath } from "@/lib/birth-year/years";
import { CALENDAR_PATH } from "@/lib/calendar/paths";
import { birthYearPack } from "@/server/birth-year/packs";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";

const key = (name: string) => `ux.birth_year.04.${name}`;

/** 신년 입력 화면 아래의 이어지는 길이다. */
export function NewyearBirthYearLinks({ locale, className = "" }: { locale: NewyearLocale; className?: string }): JSX.Element | null {
  if (!isBirthYearLocale(locale)) return null;
  const { nav } = birthYearPack(locale).copy;
  const year = NEWYEAR_TARGET_YEAR;
  const links = [
    { name: "year", href: yearInfoPath(year), label: fmt(nav.year, { year }) },
    { name: "calendar", href: CALENDAR_PATH, label: calendarCopy(locale).entry },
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

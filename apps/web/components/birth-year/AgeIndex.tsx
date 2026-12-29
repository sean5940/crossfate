/** 만 나이 계산기와 나이표다(`/age`). 도구 밖의 글과 표는 모두 서버가 그려 스크립트 없이도 읽힌다. */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { ZODIAC_MATCH_ENTRY } from "@/content/zodiac-match/entry";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { lunarCopy } from "@/content/lunar";
import { zodiacCopy } from "@/content/zodiac";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH, ageYearPath, hasAgeYear, SAMJAE_PATH, yearInfoPath } from "@/lib/birth-year/years";
import { ZODIAC_MATCH_PATH } from "@/lib/zodiac-match/paths";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { birthMatchPath } from "@/lib/pair-match/href";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { birthYearPack } from "@/server/birth-year/packs";
import { ageIndexView, signFacts, turnTable, type AgeIndexView } from "@/server/birth-year/view";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

import { BirthdayTool } from "./BirthdayTool";
import { BirthYearFrame, MoreLinks } from "./BirthYearFrame";

const key = (name: string) => `ux.birth_year.01.${name}`;

export const TABLE_CLASS = "w-full border-collapse text-center tabular-nums";
export const HEAD_CELL = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 align-bottom font-bold max-[359px]:px-0.5`;
export const BODY_CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-1 py-2.5 max-[359px]:px-0.5`;

function DecadeTable({
  locale,
  decade,
  columns,
}: {
  locale: BirthYearLocale;
  decade: AgeIndexView["decades"][number];
  columns: AgeIndexView["columns"];
}) {
  return (
    <section aria-labelledby={decade.id} className="scroll-mt-4">
      <h3 id={decade.id} className={`${KR_BRAND} mb-2 scroll-mt-4`}>
        {decade.title}
      </h3>
      <table className={`${TABLE_CLASS} max-[359px]:-mx-1 max-[359px]:w-[calc(100%+8px)]`}>
        <thead>
          <tr>
            {[columns.year, ...columns.full, columns.counting, columns.sign, columns.newYear].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {decade.rows.map((row) => (
            <tr key={row.year}>
              <th scope="row" className={`${BODY_CELL} font-bold!`}>
                {hasAgeYear(row.year) ? (
                  <Link
                    href={publicPath(locale, ageYearPath(row.year))}
                    prefetch={false}
                    data-ux-key={key("to_year")}
                    className="-my-2.5 flex min-h-11 items-center justify-center underline decoration-1 underline-offset-4"
                  >
                    {row.year}
                  </Link>
                ) : (
                  row.year
                )}
              </th>
              {row.ages.map((age, index) => (
                <td key={index} className={BODY_CELL}>
                  {age}
                </td>
              ))}
              <td className={BODY_CELL}>{row.counting}</td>
              <td className={BODY_CELL}>{row.sign}</td>
              <td className={BODY_CELL}>{row.newYear}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function AgeIndex({ locale, now }: { locale: BirthYearLocale; now: Date }): JSX.Element {
  const view = ageIndexView(locale, now);
  const { copy, rules } = birthYearPack(locale);
  return (
    <BirthYearFrame locale={locale} path={AGE_PATH}>
      <BirthdayTool
        locale={locale}
        title={view.title}
        lead={view.lead}
        turns={turnTable(locale, view.clock.thisYear)}
        signs={signFacts(locale, view.clock.thisYear)}
        offsetMinutes={rules.offsetMinutes}
        copy={{ tool: copy.tool, ribbon: copy.ribbon, weekdays: copy.weekdays, stageOrder: copy.stageOrder }}
      />

      <section aria-labelledby="age-table">
        <h2 id="age-table" className={KR_HEADLINE}>
          {copy.age.tableTitle}
        </h2>
        <p className={`${KR_BODY} mt-2`}>{copy.age.tableNote}</p>
        <nav aria-label={copy.age.tableTitle} className="mt-3 flex flex-wrap gap-x-4">
          {view.decades.map(({ id, jump }) => (
            <a
              key={id}
              href={`#${id}`}
              className={`${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`}
            >
              {jump}
            </a>
          ))}
        </nav>
        <div data-ux-key={key("table")} className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-8">
          {view.decades.map((decade) => (
            <DecadeTable key={decade.id} locale={locale} decade={decade} columns={view.columns} />
          ))}
        </div>
      </section>

      <section aria-labelledby="age-signs">
        <h2 id="age-signs" className={KR_HEADLINE}>
          {copy.age.signsTitle}
        </h2>
        <p className={`${KR_BODY} mt-2`}>{view.signsNote}</p>
        <ul data-ux-key={key("signs")} className="mt-4 border-t border-(--kr-seam-line)">
          {view.signs.map(({ branch, name, years }) => (
            <li key={branch} className="flex items-center gap-4 border-b border-(--kr-seam-line) py-3">
              <KitFigure
                asset={kitAssetOfBranch(branch)}
                size={160}
                box={64}
                alt={kitAlt(locale, "grid", kitAssetOfBranch(branch))}
              />
              <div className="min-w-0">
                <h3 className={KR_BRAND}>{name}</h3>
                <p className={`${KR_LABEL} flex flex-wrap gap-x-3 tabular-nums`}>
                  {years.map((year) => (
                    <span key={year} className="whitespace-nowrap">
                      {year}
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={KR_HEADLINE}>{copy.age.rulesTitle}</h2>
          <dl data-ux-key={key("rules")} className="mt-3 grid gap-4 min-[1100px]:grid-cols-3">
            {copy.age.rules.map(({ name, text }) => (
              <div key={name}>
                <dt className={KR_BRAND}>{name}</dt>
                <dd className={`${KR_BODY} mt-1`}>{text}</dd>
              </div>
            ))}
          </dl>
          <p className={`${KR_BODY} mt-4 border-t border-(--kr-seam-line) pt-3`}>{copy.age.signBasis}</p>
        </Patch>
      </PatchGrid>

      <MoreLinks
        locale={locale}
        title={copy.nav.more}
        uxKey={key}
        first={{ key: "newyear", href: "/newyear", label: fmt(copy.nav.newyear, { year: NEWYEAR_TARGET_YEAR }) }}
        rest={[
          { key: "hwangap", href: HWANGAP_PATH, label: HWANGAP_ENTRY.fromAge },
          { key: "lunar", href: LUNAR_PATH, label: lunarCopy(locale).entry.title },
          { key: "samjae", href: SAMJAE_PATH, label: view.links.samjae },
          { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
          { key: "year", href: yearInfoPath(view.links.yearInfo.year), label: view.links.yearInfo.label },
          { key: "zodiac_match", href: ZODIAC_MATCH_PATH, label: ZODIAC_MATCH_ENTRY[locale].name },
          { key: "birth", href: "/birth", label: copy.nav.birth },
          { key: "match", href: birthMatchPath(locale), label: copy.nav.match },
        ]}
      />
    </BirthYearFrame>
  );
}

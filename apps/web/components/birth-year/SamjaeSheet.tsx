/** 삼재띠와 삼재 해를 찾는 쪽이다(`/samjae`). 표만으로 답이 보여 스크립트가 없어도 된다. */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { carefulYearCopy } from "@/content/careful-year";
import { zodiacCopy } from "@/content/zodiac";
import { tojeongCopy } from "@/content/tojeong";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { AGE_PATH, nearestYearInfo, SAMJAE_PATH, yearInfoPath } from "@/lib/birth-year/years";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { birthYearPack } from "@/server/birth-year/packs";
import { samjaeView, signFacts, turnTable } from "@/server/birth-year/view";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { TOJEONG_PATH } from "@/server/newyear/paths";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "./AgeIndex";
import { BirthYearFrame, MoreLinks } from "./BirthYearFrame";
import { SamjaePicker } from "./SamjaePicker";

const key = (name: string) => `ux.birth_year.03.${name}`;

export function SamjaeSheet({ locale, now }: { locale: BirthYearLocale; now: Date }): JSX.Element {
  const view = samjaeView(locale, now);
  const { copy } = birthYearPack(locale);
  const { thisYear, titleYear } = view.clock;
  const yearInfo = nearestYearInfo(titleYear);
  return (
    <BirthYearFrame locale={locale} path={SAMJAE_PATH}>
      <PatchGrid columns={1}>
        <Patch tone="kr-chija" weave>
          <h1 data-ux-key={key("title")} className={`${KR_DISPLAY} text-balance`}>
            {view.title}
          </h1>
          <p data-ux-key={key("lead")} className={`${KR_BODY} mt-2 font-bold`}>
            {view.lead}
          </p>
          {view.thisYearLead === null ? null : <p className={KR_BODY}>{view.thisYearLead}</p>}
          <div className="mt-4 flex justify-center gap-3 min-[1100px]:justify-start min-[1100px]:gap-8">
            {view.branches.map((branch) => (
              <KitFigure
                key={branch}
                asset={kitAssetOfBranch(branch)}
                size={384}
                box={104}
                alt={kitAlt(locale, "ddi", kitAssetOfBranch(branch))}
                surface="head"
                eager
                className="max-[411px]:size-[calc((100vw-100px)/3)]! min-[1100px]:size-[120px]!"
              />
            ))}
          </div>
        </Patch>
        <Patch tone="kr-saemosi">
          <h2 className={`${KR_HEADLINE} mb-4`}>{copy.samjae.pickTitle}</h2>
          <SamjaePicker
            locale={locale}
            thisYear={thisYear}
            turns={turnTable(locale, thisYear)}
            signs={signFacts(locale, thisYear)}
            copy={{
              samjae: {
                pickLabel: copy.samjae.pickLabel,
                pickSign: copy.samjae.pickSign,
                pickNow: copy.samjae.pickNow,
                pickNext: copy.samjae.pickNext,
                pickBefore: copy.samjae.pickBefore,
                pickBeforeNow: copy.samjae.pickBeforeNow,
                yearCell: copy.samjae.yearCell,
              },
              stage: copy.stage,
              choose: copy.tool.choose,
            }}
          />
        </Patch>
      </PatchGrid>

      <section aria-labelledby="samjae-table">
        <h2 id="samjae-table" className={`${KR_HEADLINE} mb-3`}>
          {copy.samjae.tableTitle}
        </h2>
        <table data-ux-key={key("table")} className={TABLE_CLASS}>
          <thead>
            <tr>
              {[copy.samjae.columns.year, copy.samjae.columns.signs, copy.samjae.columns.stage].map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.table.map((row) => (
              // 새 세 띠가 드는 해마다 굵은 선을 그어 세 해가 한 묶음으로 보이게 한다.
              <tr
                key={row.year}
                className={`${row.starts ? "border-t-2 border-(--kr-text)" : ""} ${row.year === titleYear ? "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" : ""}`}
              >
                <th scope="row" className={`${BODY_CELL} font-bold!`}>
                  <span className="whitespace-nowrap">{row.label}</span>
                  <span className={`${KR_CAPTION} block font-normal`}>{row.badge === null ? row.ganji : `${row.badge} · ${row.ganji}`}</span>
                </th>
                <td className={BODY_CELL}>{row.signs}</td>
                <td className={BODY_CELL}>{row.stage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="samjae-groups">
        <h2 id="samjae-groups" className={`${KR_HEADLINE} mb-3`}>
          {copy.samjae.groupsTitle}
        </h2>
        <ul data-ux-key={key("groups")} className="border-t border-(--kr-seam-line) min-[1100px]:grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-6">
          {view.groups.map(({ branches, signs, years, when }) => (
            <li key={signs} className="border-b border-(--kr-seam-line) py-4">
              <span className="flex gap-2">
                {branches.map((branch) => (
                  <KitFigure
                    key={branch}
                    asset={kitAssetOfBranch(branch)}
                    size={160}
                    box={64}
                    alt={kitAlt(locale, "grid", kitAssetOfBranch(branch))}
                  />
                ))}
              </span>
              <h3 className={`${KR_BRAND} mt-2`}>{signs}</h3>
              <p className={KR_BODY}>{years}</p>
              <p className={KR_BODY}>{when}</p>
            </li>
          ))}
        </ul>
      </section>

      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={KR_HEADLINE}>{copy.samjae.meaningTitle}</h2>
          <div data-ux-key={key("meaning")} className="mt-3 max-w-[680px] space-y-3">
            {copy.samjae.meaning.map((text) => (
              <p key={text} className={KR_BODY}>
                {text}
              </p>
            ))}
            <p className={`${KR_BODY} font-bold`}>{copy.samjae.meaningNote}</p>
          </div>
          <h3 className={`${KR_LABEL} mt-4 border-t border-(--kr-seam-line) pt-3`}>{copy.samjae.sourcesTitle}</h3>
          <ul>
            {copy.samjae.sources.map(({ name, url }) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={`${KR_LABEL} inline-flex min-h-11 items-center underline decoration-1 underline-offset-4`}
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </Patch>
      </PatchGrid>

      <MoreLinks
        locale={locale}
        title={copy.nav.more}
        uxKey={key}
        first={{ key: "newyear", href: "/newyear", label: fmt(copy.nav.newyear, { year: NEWYEAR_TARGET_YEAR }) }}
        rest={[
          { key: "careful_year", href: CAREFUL_YEAR_PATH, label: carefulYearCopy(locale).entry },
          { key: "ddi_index", href: "/newyear/ddi", label: ddiStoryCopy(locale).hub.title },
          { key: "tojeong", href: TOJEONG_PATH, label: tojeongCopy(locale).entry },
          { key: "year", href: yearInfoPath(yearInfo), label: fmt(copy.nav.year, { year: yearInfo }) },
          { key: "age", href: AGE_PATH, label: copy.nav.age },
          { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
          { key: "birth", href: "/birth", label: copy.nav.birth },
        ]}
      />
    </BirthYearFrame>
  );
}

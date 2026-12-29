/** 한 해를 소개하는 쪽이다(`/year/2027`). 해가 지나면 글이 지난해를 말하는 꼴로 바뀐다. */
import type { JSX } from "react";

import { IpchunLink } from "@/components/ipchun/IpchunLink";
import { JeolgiLink } from "@/components/jeolgi/JeolgiLink";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KrFaq } from "@/components/newyear/KrFaq";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { SeollalLink } from "@/components/seollal/SeollalLink";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { calendarCopy } from "@/content/calendar";
import { carefulYearCopy } from "@/content/careful-year";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { ganjiTexts } from "@/content/ganji/seo";
import { SEOLLAL_YEAR } from "@/content/seollal/year-2027";
import { zodiacCopy } from "@/content/zodiac";
import { tojeongCopy } from "@/content/tojeong";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { clockText, dateText } from "@/lib/birth-year/text";
import { AGE_PATH, SAMJAE_PATH, YEAR_INFO_YEARS, yearInfoPath } from "@/lib/birth-year/years";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { birthMatchPath } from "@/lib/pair-match/href";
import { GANJI_PATH } from "@/lib/ganji/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { CALENDAR_PATH } from "@/lib/calendar/paths";
import { birthYearPack } from "@/server/birth-year/packs";
import { newYearEve, yearInfoView } from "@/server/birth-year/view";
import { yearNameView } from "@/server/birth-year/year-name";
import { CALENDAR_YEAR } from "@/server/calendar/year-calendar";
import { DDI_HANJA, NEWYEAR_TARGET_YEAR, ddiSlugOf } from "@/server/newyear/constants";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { TOJEONG_PATH } from "@/server/newyear/paths";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "./AgeIndex";
import { BirthYearFrame, MoreLinks, type MoreLink } from "./BirthYearFrame";
import { SignRibbon } from "./SignRibbon";
import { TwoSigns } from "./TwoSigns";
import { YearMeaning, YearPast, YearSources, YearTale } from "./YearName";

const key = (name: string) => `ux.birth_year.02.${name}`;

export function YearInfoSheet({ locale, year, now }: { locale: BirthYearLocale; year: number; now: Date }): JSX.Element {
  const view = yearInfoView(locale, year, now);
  const { copy } = birthYearPack(locale);
  const { turn, dates, samjae, people, milestones } = view;
  const naming = yearNameView(locale, year);
  const asset = kitAssetOfBranch(view.branch);
  const { ipchun } = turn.dates;
  const ddi: MoreLink = {
    key: "ddi",
    href: `/newyear/ddi/${ddiSlugOf(view.branch)}`,
    label: fmt(copy.nav.ddi, { year, name: view.ddi }),
  };
  return (
    <BirthYearFrame locale={locale} path={yearInfoPath(year)}>
      <div className="grid gap-[2px]">
        {view.newer === null ? null : (
          <Link
            href={publicPath(locale, yearInfoPath(view.newer.year))}
            prefetch={false}
            data-ux-key={key("newer")}
            className={`${KR_BODY} mb-3 flex min-h-12 items-center justify-between gap-3 border-y border-(--kr-text) py-2 font-bold`}
          >
            {view.newer.label}
            <KrIcon name="next" size={20} />
          </Link>
        )}
        <NewyearHeadPanel
          title={view.title}
          subtitle={view.lead}
          asset={asset}
          alt={kitAlt(locale, "ddi", asset)}
          hanja={DDI_HANJA[view.branch] ?? ""}
          kind="result"
        />
        <Patch tone="kr-saemosi" weave className="pt-8! outline-2 outline-(--kr-seam-line)">
          <h2 className={KR_HEADLINE}>{dates.title}</h2>
          <p className={`${KR_BODY} mt-1`}>{view.countdown}</p>
          <dl data-ux-key={key("dates")} className="mt-4 grid gap-4 min-[1100px]:grid-cols-3">
            {dates.items.map(({ key: name, name: label, date, weekday, notes }) => (
              <div key={name} className="border-t border-(--kr-seam-line) pt-3">
                <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{label}</dt>
                <dd>
                  <span className={`${KR_HEADLINE} block`}>
                    {date} {weekday}
                  </span>
                  {notes.map((note) => (
                    <span key={note} className={`${KR_BODY} mt-1 block`}>
                      {note}
                    </span>
                  ))}
                  {name === "newYear" && year === SEOLLAL_YEAR ? <SeollalLink locale={locale} uxKey={key("to_seollal")} /> : null}
                </dd>
              </div>
            ))}
            <div className="border-t border-(--kr-seam-line) pt-3">
              <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{copy.year.ipchun}</dt>
              <dd>
                <span className={`${KR_HEADLINE} block`}>{dateText(locale, ipchun.date)}</span>
                <span className={`${KR_BODY} mt-1 block`}>{fmt(copy.year.ipchunNote, { clock: clockText(locale, ipchun) })}</span>
                <div className="flex flex-wrap gap-x-4">
                  <JeolgiLink locale={locale} uxKey={key("to_jeolgi")} />
                  <IpchunLink locale={locale} uxKey={key("to_ipchun")} />
                </div>
              </dd>
            </div>
          </dl>
        </Patch>
      </div>

      <YearMeaning meaning={naming.meaning} uxKey={key("meaning")} />

      <section aria-labelledby="year-turn">
        <h2 id="year-turn" className={KR_HEADLINE}>
          {turn.title}
        </h2>
        <p data-ux-key={key("turn_text")} className={`${KR_BODY} mt-2 mb-6 max-w-[640px]`}>
          {turn.text}
        </p>
        <TwoSigns
          locale={locale}
          before={{ ...turn.before, when: fmt(copy.year.until, { date: dateText(locale, newYearEve(turn.dates.newYear)) }) }}
          after={{ ...turn.after, when: fmt(copy.year.from, { date: dateText(locale, turn.dates.newYear) }) }}
        />
        <div className="mt-6">
          <SignRibbon
            locale={locale}
            turn={turn.dates}
            before={turn.before.name}
            after={turn.after.name}
            copy={copy.ribbon}
            uxKey={key("ribbon")}
          />
        </div>
        <p data-ux-key={key("basis")} data-cf-template="" className={`${KR_BODY} max-w-[640px]`}>
          {copy.year.basisNote}
        </p>
        {turn.note === null ? null : <p className={`${KR_LABEL} mt-2 text-(--kr-text-muted)`}>{turn.note}</p>}
      </section>

      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={KR_HEADLINE}>{samjae.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="flex gap-2">
              {samjae.branches.map((branch) => (
                <KitFigure
                  key={branch}
                  asset={kitAssetOfBranch(branch)}
                  size={160}
                  box={72}
                  alt={kitAlt(locale, "grid", kitAssetOfBranch(branch))}
                />
              ))}
            </span>
            <p data-ux-key={key("samjae_text")} className={`${KR_BODY} min-w-[240px] flex-1`}>
              {samjae.text}
            </p>
          </div>
        </Patch>
      </PatchGrid>

      <div className="grid gap-10 min-[1100px]:grid-cols-2 min-[1100px]:gap-6">
        <section aria-labelledby="year-people">
          <h2 id="year-people" className={KR_HEADLINE}>
            {people.title}
          </h2>
          <p className={`${KR_BODY} mt-2 mb-3`}>{people.note}</p>
          <table data-ux-key={key("people")} className={TABLE_CLASS}>
            <thead>
              <tr>
                {[copy.year.peopleColumns.year, copy.year.peopleColumns.full, copy.year.peopleColumns.counting].map((name) => (
                  <th key={name} scope="col" className={HEAD_CELL}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {people.rows.map((row) => (
                <tr key={row.year} className={row.same ? "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" : ""}>
                  <th scope="row" className={`${BODY_CELL} font-bold!`}>
                    {row.year}
                  </th>
                  <td className={BODY_CELL}>{row.full}</td>
                  <td className={BODY_CELL}>{row.counting}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="year-milestones">
          <h2 id="year-milestones" className={KR_HEADLINE}>
            {milestones.title}
          </h2>
          <p data-cf-template="" className={`${KR_BODY} mt-2 mb-3`}>
            {copy.year.milestonesNote}
          </p>
          <dl data-ux-key={key("milestones")} className="border-t-2 border-(--kr-text)">
            {milestones.items.map(({ key: name, name: label, note, born }) => (
              <div key={name} className="flex items-baseline justify-between gap-4 border-b border-(--kr-seam-line) py-2.5">
                <dt className="min-w-0">
                  <span className={`${KR_BODY} block font-bold`}>{label}</span>
                  <span className={`${KR_LABEL} block text-(--kr-text-muted)`}>{note}</span>
                </dt>
                <dd className={`${KR_BRAND} whitespace-nowrap`}>{born}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {naming.tale === null ? null : <YearTale tale={naming.tale} uxKey={key("tale")} />}
      {naming.past === null ? null : <YearPast past={naming.past} uxKey={key("past")} />}
      <KrFaq title={naming.faq.title} items={naming.faq.items} uxKey={key("faq")} />
      <YearSources sources={naming.sources} uxKey={key("sources")} />

      <MoreLinks
        locale={locale}
        title={copy.nav.more}
        uxKey={key}
        first={
          year === NEWYEAR_TARGET_YEAR
            ? { key: "newyear", href: "/newyear", label: fmt(copy.nav.newyear, { year }) }
            : { key: "birth", href: "/birth", label: copy.nav.birth }
        }
        rest={[
          { key: "hwangap", href: HWANGAP_PATH, label: HWANGAP_ENTRY.fromYear },
          ...(year === NEWYEAR_TARGET_YEAR
            ? [
                ddi,
                { key: "ddi_index", href: "/newyear/ddi", label: ddiStoryCopy(locale).hub.title },
                { key: "tojeong", href: TOJEONG_PATH, label: tojeongCopy(locale).entry },
              ]
            : []),
          ...(year === CALENDAR_YEAR ? [{ key: "calendar", href: CALENDAR_PATH, label: calendarCopy(locale).entry }] : []),
          // 맨 위에서 이미 보내는 해는 빼고 다른 해의 소개로 잇는다.
          ...YEAR_INFO_YEARS.filter((other) => other !== year && other !== view.newer?.year).map((other) => ({
            key: "year",
            href: yearInfoPath(other),
            label: fmt(copy.nav.year, { year: other }),
          })),
          { key: "samjae", href: SAMJAE_PATH, label: fmt(copy.nav.samjae, { year: view.clock.titleYear }) },
          { key: "careful_year", href: CAREFUL_YEAR_PATH, label: carefulYearCopy(locale).entry },
          { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
          { key: "ganji", href: GANJI_PATH, label: ganjiTexts(locale).entry },
          { key: "age", href: AGE_PATH, label: copy.nav.age },
          { key: "match", href: birthMatchPath(locale), label: copy.nav.match },
        ]}
      />
    </BirthYearFrame>
  );
}

/** 해외 사람에게 한국 설날과 그해 띠를 알리는 쪽이다(`/en/year/2027`). 중국 춘절과 하루 갈리는 까닭이 맨 앞이다. */
import { Fragment } from "react";
import type { JSX, ReactNode } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { NEWYEAR_SQUEEZE } from "@/components/newyear/squeeze";
import { HangulText } from "@/components/ui/HangulText";
import { QuestionText } from "@/components/ui/HeadingText";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { bellCopy } from "@/content/bell";
import { calendarCopy } from "@/content/calendar";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import { greetingsCopy } from "@/content/newyear-greetings";
import { carefulYearCopy } from "@/content/careful-year";
import { zodiacCopy } from "@/content/zodiac";
import { tojeongCopy } from "@/content/tojeong";
import type { AbroadYear, AbroadYearLocale } from "@/i18n/birth-year-locales";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";
import { heldWords } from "@/lib/i18n/line-breaks";
import { abroadYearShareUrl, yearInfoPath } from "@/lib/birth-year/years";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { CALENDAR_PATH } from "@/lib/calendar/paths";
import { KOREAN_NAME_PATH } from "@/lib/korean-name/paths";
import { abroadYearView, type AbroadYearView } from "@/server/birth-year/abroad-view";
import { CALENDAR_YEAR } from "@/server/calendar/year-calendar";
import { DDI_HANJA, ddiSlugOf } from "@/server/newyear/constants";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { NEWYEAR_GREETINGS_PATH, TOJEONG_PATH } from "@/server/newyear/paths";
import { absoluteUrl } from "@/server/seo/site-origin";
// 일본어 그림 설명은 이 모듈이 불릴 때 채워진다.
import "@/server/newyear/locale-packs";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "./AgeIndex";
import { BirthYearFrame, MoreLinks } from "./BirthYearFrame";
import { MoonFigure } from "./MoonFigure";
import { AFTER, BEFORE, SignRibbon } from "./SignRibbon";
import { TwoSigns } from "./TwoSigns";

const key = (name: string) => `ux.birth_year.06.${name}`;

const SAME_ROW = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";
const SECTION_TITLE = `${KR_HEADLINE} text-balance`;

const PHONE = /(\+82-2-1330)/;

/** 이 쪽의 문단과 이름이다. 전화번호는 복사해서 거는 값이라 이음 글자를 섞지 않고 한 줄에 붙든다. */
function Words({ text, locale }: { text: string; locale: AbroadYearLocale }): JSX.Element {
  return (
    <>
      {text.split(PHONE).map((part, at) =>
        at % 2 === 0 ? <HangulText key={at} text={heldWords(part, locale)} locale={locale} /> : (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}

function Title({ text, locale }: { text: string; locale: AbroadYearLocale }): JSX.Element {
  return <QuestionText text={heldWords(text, locale)} locale={locale} />;
}

const HEADING_PART: Partial<Record<AbroadYearLocale, RegExp>> = {
  ja: /(\d+\u5e74\u306e|\u97d3\u56fd\u306e)/,
  "zh-hant": /(\d+\u5e74|\u97d3\u570b)/,
};

/** 일본어와 번체의 큰 제목은 빈칸이 없어 나라 이름 가운데나 끝의 한 글자 앞에서 줄이 갈린다. 해와 나라 이름 뒤에서 줄을 바꾸게 한다. */
function heading(text: string, locale: AbroadYearLocale): ReactNode {
  const part = HEADING_PART[locale];
  if (part === undefined) return text;
  const pieces = text.split(part).filter((piece) => piece !== "");
  return pieces.map((piece, at) => (
    <Fragment key={piece}>
      {at === 0 ? null : <wbr />}
      {piece}
    </Fragment>
  ));
}

/** 표의 첫 칸이다. 대만은 민국 해를, 태국은 서기를 아래에 작게 적는다. */
function YearCell({ year, beside }: { year: number; beside: string | null }): JSX.Element {
  return (
    <th scope="row" className={`${BODY_CELL} font-bold!`}>
      {year}
      {beside === null ? null : <span className={`${KR_CAPTION} block font-normal text-(--kr-text-muted)`}>{beside}</span>}
    </th>
  );
}

/** 설 연휴에 한국에 가면 무엇이 열려 있나를 알리는 절이다. */
function Visit({ locale, copy, visit }: { locale: AbroadYearLocale; copy: AbroadYearView["copy"]["visit"]; visit: NonNullable<AbroadYearView["visit"]> }): JSX.Element {
  return (
    <section aria-labelledby="year-visit">
      <h2 id="year-visit" className={SECTION_TITLE}>
        <Title text={copy.title} locale={locale} />
      </h2>
      <p className={`${KR_BODY} mt-2 mb-4 max-w-[640px]`}>
        <Words text={copy.lead} locale={locale} />
      </p>
      <dl data-ux-key={key("visit")} className="border-t-2 border-(--kr-text)">
        {visit.rows.map(({ key: name, name: label, text }) => (
          <div
            key={name}
            className="grid gap-x-8 gap-y-1 border-b border-(--kr-seam-line) py-4 dark:border-(--kr-ink-muted) min-[840px]:grid-cols-[220px_minmax(0,1fr)]"
          >
            <dt className={KR_BRAND}>{label}</dt>
            <dd className={`${KR_BODY} max-w-[640px]`}>
              <Words text={text} locale={locale} />
            </dd>
          </div>
        ))}
      </dl>
      <h3 id="year-visit-sources" className={`${KR_LABEL} mt-5 font-bold!`}>
        {copy.sourcesTitle}
      </h3>
      <ul data-ux-key={key("visit_sources")} aria-labelledby="year-visit-sources" className="mt-1">
        {visit.sources.map(({ name, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener" className={`${KR_CAPTION} inline-flex min-h-8 items-center underline underline-offset-4`}>
              <span>
                <Words text={name} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AbroadYearSheet({ locale, year, now }: { locale: AbroadYearLocale; year: AbroadYear; now: Date }): JSX.Element {
  const view = abroadYearView(locale, year, now);
  const { copy, turn } = view;
  const sendCopy = bellCopy(locale).share;
  const asset = kitAssetOfBranch(view.branch);
  return (
    <BirthYearFrame locale={locale} path={yearInfoPath(year)}>
      <div className={`${NEWYEAR_SQUEEZE} grid grid-cols-[minmax(0,1fr)] gap-[2px]`}>
        <NewyearHeadPanel
          title={heading(copy.seo.heading, locale)}
          subtitle={<Words text={copy.lead} locale={locale} />}
          asset={asset}
          alt={kitAlt(locale, "ddi", asset)}
          hanja={DDI_HANJA[view.branch] ?? ""}
          kind="year"
        />
        {view.shareText === null ? null : (
          <Patch tone="kr-yeonchija" weave className="pt-8! outline-2 outline-(--kr-seam-line) print:hidden">
            <div className="max-w-[420px]">
              {/* 해외 언어에는 카카오톡 단추가 없다. 그림은 카카오톡 말풍선에만 쓰여 비워 둔다. */}
              <ShareLink
                copy={{ copy: sendCopy.copy, copied: sendCopy.copied, copyFailed: sendCopy.copyFailed }}
                label={copy.share.label}
                url={abroadYearShareUrl(absoluteUrl(publicPath(locale, yearInfoPath(year))))}
                text={view.shareText}
                image=""
                kakaoKey={null}
                quiet={false}
                uxKeys={{ pass: key("send"), copy: key("copy") }}
              />
            </div>
          </Patch>
        )}
        <Patch tone="kr-saemosi" weave className="pt-8! outline-2 outline-(--kr-seam-line)">
          <h2 className={SECTION_TITLE}>
            <Title text={copy.dates.title} locale={locale} />
          </h2>
          <p className={`${KR_BODY} mt-1`}>
            <Words text={view.countdown} locale={locale} />
          </p>
          <dl data-ux-key={key("dates")} className="mt-4 grid gap-4 min-[1100px]:grid-cols-3">
            {view.dates.map(({ key: name, name: label, value, note }) => (
              <div key={name} className="border-t border-(--kr-seam-line) pt-3">
                <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>
                  <Words text={label} locale={locale} />
                </dt>
                <dd>
                  <span className={`${KR_HEADLINE} block`}>
                    <Words text={value} locale={locale} />
                  </span>
                  {note === null ? null : (
                    <span className={`${KR_BODY} mt-1 block`}>
                      <Words text={note} locale={locale} />
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Patch>
        <Patch tone="kr-saemosi" weave className="outline-2 outline-(--kr-seam-line)">
          <h2 className={SECTION_TITLE}>
            <Title text={copy.who.title} locale={locale} />
          </h2>
          <p className={`${KR_BODY} mt-2`}>
            <Words text={copy.who.answer} locale={locale} />
          </p>
          <table data-ux-key={key("who")} className="mt-4 w-full max-w-[640px] border-collapse wrap-anywhere">
            <caption className={`${KR_LABEL} mb-2 text-left font-bold!`}>{copy.who.caption}</caption>
            <tbody>
              {/* 두 날의 색은 바로 아래 합삭 그림의 두 날과 같다. */}
              {view.who.rows.map(({ date, places }, index) => (
                <tr key={date}>
                  <th scope="row" className={`${KR_BODY} ${index === 0 ? BEFORE : AFTER} w-[124px] border-2 border-(--kr-text) px-2 py-3 text-left font-bold!`}>
                    {date}
                  </th>
                  <td className={`${KR_BODY} border-2 border-(--kr-text) px-2 py-3`}>
                    {/* 나라 이름 가운데서 줄이 바뀌지 않게 이름마다 한 덩이로 둔다. */}
                    {places.split(/(?<=[,、])/).map((place) => (
                      <Fragment key={place}>
                        {place.startsWith(" ") ? " " : null}
                        <span className="inline-block">{place.trim()}</span>
                      </Fragment>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {copy.who.note === undefined ? null : (
            <p className={`${KR_BODY} mt-4 max-w-[640px]`}>
              <Words text={copy.who.note} locale={locale} />
            </p>
          )}
        </Patch>
      </div>

      <section aria-labelledby="year-why">
        <h2 id="year-why" className={SECTION_TITLE}>
          <Title text={copy.why.title} locale={locale} />
        </h2>
        <p data-ux-key={key("why")} className={`${KR_BODY} mt-2 mb-6 max-w-[640px]`}>
          <Words text={view.why.text} locale={locale} />
        </p>
        <MoonFigure figure={view.why.figure} moon={copy.why.moon} caption={copy.why.caption} uxKey={key("moon")} />
        <p className={`${KR_BODY} mt-4 max-w-[640px]`}>
          <Words text={view.why.vietnam} locale={locale} />
        </p>
      </section>

      {view.visit === null ? null : <Visit locale={locale} copy={copy.visit} visit={view.visit} />}

      <section aria-labelledby="year-other">
        <h2 id="year-other" className={SECTION_TITLE}>
          <Title text={copy.other.title} locale={locale} />
        </h2>
        <p className={`${KR_BODY} mt-2 mb-3 max-w-[640px]`}>
          <Words text={view.other.text} locale={locale} />
        </p>
        <table data-ux-key={key("other")} className={TABLE_CLASS}>
          <thead>
            <tr>
              {[copy.other.columns.year, copy.other.columns.korea, copy.other.columns.china].map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.other.rows.map((row) => (
              <tr key={row.year} className={row.same ? SAME_ROW : ""}>
                <YearCell year={row.year} beside={row.beside} />
                <td className={BODY_CELL}>{row.korea}</td>
                <td className={BODY_CELL}>{row.china}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={SECTION_TITLE}>
            <Title text={copy.animal.title} locale={locale} />
          </h2>
          <p data-ux-key={key("animal")} className={`${KR_BODY} mt-2 max-w-[640px]`}>
            <Words text={copy.animal.text} locale={locale} />
          </p>
        </Patch>
      </PatchGrid>

      <section aria-labelledby="year-turn">
        <h2 id="year-turn" className={SECTION_TITLE}>
          <Title text={copy.turn.title} locale={locale} />
        </h2>
        <p data-ux-key={key("turn")} className={`${KR_BODY} mt-2 mb-6 max-w-[640px]`}>
          <Words text={turn.text} locale={locale} />
        </p>
        <TwoSigns
          locale={locale}
          before={{ branch: view.previousBranch, name: copy.turn.before, when: turn.until }}
          after={{ branch: view.branch, name: copy.turn.after, when: turn.from }}
        />
        <div className="mt-6">
          <SignRibbon
            locale={locale}
            turn={turn.dates}
            before={copy.turn.before}
            after={copy.turn.after}
            copy={copy.turn.ribbon}
            uxKey={key("ribbon")}
          />
        </div>
      </section>

      <section aria-labelledby="year-people">
        <h2 id="year-people" className={SECTION_TITLE}>
          <Title text={copy.people.title} locale={locale} />
        </h2>
        <p className={`${KR_BODY} mt-2 mb-3 max-w-[640px]`}>
          <Words text={copy.people.note} locale={locale} />
        </p>
        <table data-ux-key={key("people")} className={TABLE_CLASS}>
          <thead>
            <tr>
              {(["year", "full", "counting", "newYear"] as const).map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {copy.people.columns[name]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.people.map((row) => (
              <tr key={row.year} className={row.same ? SAME_ROW : ""}>
                <YearCell year={row.year} beside={row.beside} />
                <td className={BODY_CELL}>{row.full}</td>
                <td className={BODY_CELL}>{row.counting}</td>
                {/* 좁은 화면에서는 태국어의 날과 달을 두 줄로 나눈다. 붙들면 달 이름 가운데가 갈린다. */}
                <td className={BODY_CELL}>{row.newYear.replaceAll("\u00a0", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`${KR_LABEL} mt-3`}>
          <Words text={copy.people.same} locale={locale} />
        </p>
      </section>

      <MoreLinks
        locale={locale}
        title={copy.nav.more}
        quiet={view.shareText !== null}
        uxKey={key}
        first={{ key: "newyear", href: "/newyear", label: copy.nav.newyear }}
        rest={[
          { key: "greetings", href: NEWYEAR_GREETINGS_PATH, label: greetingsCopy(locale).entry },
          ...(year === CALENDAR_YEAR ? [{ key: "calendar", href: CALENDAR_PATH, label: calendarCopy(locale).entry }] : []),
          { key: "ddi", href: `/newyear/ddi/${ddiSlugOf(view.branch)}`, label: copy.nav.ddi },
          { key: "ddi_before", href: `/newyear/ddi/${ddiSlugOf(view.previousBranch)}`, label: copy.nav.horse },
          { key: "ddi_index", href: "/newyear/ddi", label: ddiStoryCopy(locale).hub.title },
          { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
          { key: "careful_year", href: CAREFUL_YEAR_PATH, label: carefulYearCopy(locale).entry },
          { key: "tojeong", href: TOJEONG_PATH, label: tojeongCopy(locale).entry },
          { key: "birth", href: "/birth", label: copy.nav.birth },
          ...(isKoreanNameIndexedLocale(locale) ? [{ key: "korean_name", href: KOREAN_NAME_PATH, label: KOREAN_NAME_ENTRY[locale].name }] : []),
          { key: "bell", href: "/bell", label: copy.nav.bell },
        ]}
      />
    </BirthYearFrame>
  );
}

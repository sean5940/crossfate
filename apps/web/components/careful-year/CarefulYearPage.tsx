/** 네 나라의 조심하는 해다(`/careful-year`). 태어난 해를 고르는 칸 말고는 모두 서버가 그려 스크립트 없이도 읽힌다. */
import { Fragment, type JSX, type ReactNode } from "react";

import type { CarefulCountry, CarefulWeight } from "@crossfate/engines/birth-year/careful-years";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { BirthYearFrame, MoreLinks, type MoreLink } from "@/components/birth-year/BirthYearFrame";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { newyearCopy, newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText, QuestionText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid, type PatchTone } from "@/components/ui/Patch";
import { FIGURE_CLOTH, SignFigure } from "@/components/zodiac/SignFigure";
import { RING_RADIUS, RingLine, ringPoint, SignRing } from "@/components/zodiac/SignRing";
import { carefulYearCopy, type CarefulYearCopy } from "@/content/careful-year";
import { tojeongCopy } from "@/content/tojeong";
import { zodiacCopy } from "@/content/zodiac";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { publicPath } from "@/i18n/public-path";
import { SAMJAE_PATH } from "@/lib/birth-year/years";
import { finderCopy } from "@/lib/careful-year/answer";
import { COUNTRY_ORDER } from "@/lib/careful-year/order";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { fillTemplate } from "@/lib/fill-template";
import { listComma, wordGap } from "@/lib/i18n/word-gap";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { carefulYearView, type CarefulYearView } from "@/server/careful-year/view";
import { DDI_SLUGS, NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
// 한국어와 영어 밖의 신년 글은 이 모듈이 불릴 때 채워진다.
import "@/server/newyear/locale-packs";
import { newyearDdiHubPath, newyearDdiPagePath, TOJEONG_PATH } from "@/server/newyear/paths";
import { shownYear } from "@/server/newyear/shown-year";

import { CarefulYearFinder } from "./CarefulYearFinder";
import { carefulYearKey as key } from "./keys";

interface Part {
  locale: CarefulYearLocale;
  copy: CarefulYearCopy;
  view: CarefulYearView;
}

const TAG = `${KR_LABEL} inline-block px-2 py-0.5 font-bold!`;
/** 일부에서만 꼽는 띠의 이름표는 속을 비운다. */
const TAG_LOOK: Readonly<Record<CarefulWeight, string>> = {
  full: "bg-(--kr-jjok) text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)",
  part: "border border-(--kr-text)",
  none: "",
};

/** 두루 꼽는 칸은 쪽물 바탕에 굵게, 일부에서만 꼽는 칸은 옅게 적는다. */
const CELL_LOOK: Readonly<Record<CarefulWeight, string>> = {
  full: "bg-(--kr-yeonjjok) font-bold! dark:bg-(--kr-jjok-night)",
  part: "text-(--kr-text-muted)",
  none: "",
};

/** 큰 제목이다. 일본어는 묶음표 안의 연호가 갈리지 않게 닫는 묶음표와 쉼표까지를 한 마디로 붙든다. */
function Title({ text, locale }: { text: string; locale: CarefulYearLocale }): JSX.Element {
  if (locale !== "ja") return <QuestionText text={text} locale={locale} />;
  const clauses = text.match(/[^\uff09\u3001]*[\uff09\u3001]|[^\uff09\u3001]+$/g) ?? [text];
  return (
    <>
      {clauses.map((clause) => (
        <span key={clause} className="inline-block">
          {clause}
        </span>
      ))}
    </>
  );
}

/** 문장을 잇는다. 일본어와 번체는 마침표가 이미 자리를 차지해 띄우지 않는다. */
const sentences = (locale: CarefulYearLocale, parts: readonly string[]): string => parts.join(locale === "ja" ? "" : wordGap(locale));

function Head({ locale, copy, view }: Part): JSX.Element {
  const linked = view.year === NEWYEAR_TARGET_YEAR;
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-chija" weave>
        <h1 data-ux-key={key("title")} className={`${KR_HEADLINE} text-balance min-[600px]:text-[32px] min-[600px]:leading-[40px]`}>
          <Title text={view.say(copy.title)} locale={locale} />
        </h1>
        <div data-ux-key={key("lead")} className="mt-2 max-w-[680px]">
          {copy.lead.map((one, at) => (
            <p key={one} className={`${KR_BODY} ${at === 0 ? "font-bold" : ""}`}>
              <HangulText text={view.say(one)} locale={locale} />
            </p>
          ))}
        </div>
      </Patch>
      <Patch tone="kr-saemosi">
        <h2 className={`${KR_BRAND} mb-3`}>
          <HeadingText text={copy.finder.title} locale={locale} />
        </h2>
        <CarefulYearFinder locale={locale} year={view.year} copy={finderCopy(copy)} eves={view.eves} signHrefs={linked ? DDI_SLUGS.map((slug) => newyearDdiPagePath(locale, slug)) : null} />
      </Patch>
    </PatchGrid>
  );
}

const PIECE_TONES: readonly PatchTone[] = ["kr-saemosi", "kr-yeonjjok", "kr-yeonssuk", "kr-yeonchija"];

/** 나라마다 한 조각이다. 넓은 폭에서는 그 언어의 나라가 두 칸을 다 쓴다. */
function Pieces(part: Part): JSX.Element {
  const { locale, view } = part;
  const { title, signs, text, notes } = view.everyone;
  return (
    <PatchGrid columns={1} className="min-[1100px]:grid-cols-[repeat(2,minmax(0,1fr))]">
      {COUNTRY_ORDER[locale].map((country, at) => (
        <Patch key={country} tone={PIECE_TONES[at] ?? "kr-saemosi"} weave className={at === 0 ? "min-[1100px]:col-span-2" : ""}>
          <Piece {...part} country={country} home={at === 0} />
        </Patch>
      ))}
      <Patch tone="kr-saemosi" weave>
        <section aria-labelledby="careful-everyone" data-ux-key={key("everyone")}>
          <h2 id="careful-everyone" className={KR_HEADLINE}>
            <HeadingText text={title} locale={locale} />
          </h2>
          <div className="mt-3 flex gap-3">
            {signs.map((sign) => (
              <SignFigure key={sign} branch={sign} size={384} box={72} className={FIGURE_CLOTH} />
            ))}
          </div>
          <p className={`${KR_BODY} mt-3 font-bold`}>{text}</p>
          <div className="mt-3 space-y-3">
            {notes.map((note) => (
              <p key={note} className={KR_BODY}>
                <HangulText text={note} locale={locale} />
              </p>
            ))}
          </div>
        </section>
      </Patch>
    </PatchGrid>
  );
}

function Piece({ locale, copy, view, country, home }: Part & { country: CarefulCountry; home: boolean }): JSX.Element {
  const piece = copy.pieces[country];
  const said = [country === "taiwan" ? view.taiwanLists : null, country === "thailand" ? view.thailandSome : null].filter((one) => one !== null);
  return (
    <section aria-labelledby={`careful-${country}`} data-ux-key={key(country)}>
      <h2 id={`careful-${country}`} className={KR_HEADLINE}>
        <HangulText text={piece.title} locale={locale} />
      </h2>
      <p className={`${KR_BODY} mt-2 max-w-[680px] font-bold`}>
        <HangulText text={view.say(piece.answer)} locale={locale} />
      </p>
      {said.map((one) => (
        <p key={one} className={`${KR_BODY} max-w-[680px]`}>
          <HangulText text={one} locale={locale} />
        </p>
      ))}
      {country === "japan" ? <Ages locale={locale} copy={copy} view={view} /> : null}
      <div className="mt-3 max-w-[680px] space-y-3">
        {piece.text.map((one) => (
          <p key={one} className={KR_BODY}>
            <HangulText text={view.say(one)} locale={locale} />
          </p>
        ))}
      </div>
      {home ? <Home locale={locale} copy={copy} view={view} /> : null}
    </section>
  );
}

/** 그 언어를 쓰는 사람의 나라에서 꼽는 띠와 태어난 해다. 일본은 나이표가 이 일을 해 길만 남는다. */
function Home({ locale, copy, view }: Part): JSX.Element {
  return (
    <>
      {view.home === null ? null : (
        <>
          <h3 className={`${KR_BRAND} mt-5`}>
            <HeadingText text={view.say(view.home.title)} locale={locale} />
          </h3>
          <ul data-ux-key={key("home_signs")} className="mt-2 grid border-b border-(--kr-seam-line) min-[1100px]:grid-cols-2 min-[1100px]:gap-x-6">
            {view.home.signs.map(({ sign, name, tag, born }) => (
              <li key={sign} className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 border-t border-(--kr-seam-line) py-3">
                <SignFigure branch={sign} box={56} className={FIGURE_CLOTH} />
                <div className="min-w-0">
                  <p className={`${KR_BRAND} flex flex-wrap items-center gap-x-2.5 gap-y-1`}>
                    {name}
                    {tag === null ? null : <span className={`${TAG} ${TAG_LOOK[tag.weight]}`}>{tag.text}</span>}
                  </p>
                  {/* 번체는 묶음표 안의 민국 해를 한 덩이로 다음 줄에 둔다. */}
                  <p className={`${KR_LABEL} mt-1 tabular-nums`}>
                    {born.split(/(?=\uff08)/).map((years) => (
                      <span key={years} className="inline-block">
                        {years}
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {/* 띠별 운세는 제목의 해보다 늦게 넘어갈 수 있어 여는 쪽의 해를 적는다. */}
      <Link href={locale === "ko" ? publicPath(locale, SAMJAE_PATH) : newyearDdiHubPath(locale)} prefetch={false} data-ux-key={key("to_home")} className={`${KR_BODY} mt-2 inline-flex min-h-12 items-center font-bold underline underline-offset-4`}>
        {fillTemplate(copy.home.link, { year: shownYear(locale, NEWYEAR_TARGET_YEAR) })}
      </Link>
    </>
  );
}

/** 일본 액년의 나이마다 태어난 해를 적는다. 가운데 칸이 액년이고 양옆이 그 앞뒤 해다. */
function Ages({ locale, copy, view }: Part): JSX.Element {
  const { title, columns, bracket } = copy.ages;
  return (
    <div className="mt-4">
      <h3 id="careful-ages" className={KR_BRAND}>
        <HeadingText text={view.say(title)} locale={locale} />
      </h3>
      <table aria-labelledby="careful-ages" data-ux-key={key("ages")} className={`${TABLE_CLASS} mt-1 max-w-[680px]`}>
        <thead>
          <tr>
            {[columns.age, columns.before, columns.main, columns.after].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        {view.ages.map(({ sex, rows }) => (
          <tbody key={sex}>
            {/* 남녀를 왼쪽 칸으로 두면 폭 320 에서 영어 표가 조각 밖으로 나간다. */}
            <tr>
              <th scope="rowgroup" colSpan={4} className={`${BODY_CELL} pt-4 text-left font-bold!`}>
                {sex}
              </th>
            </tr>
            {rows.map(({ age, bracket: maybe, before, main, after }) => (
              <tr key={age} className={maybe ? "text-(--kr-text-muted)" : ""}>
                <th scope="row" className={`${BODY_CELL} font-bold!`}>
                  {maybe ? `(${age})` : age}
                </th>
                {[before, main, after].map(({ year, beside }, place) => (
                  <td key={year} className={`${BODY_CELL} ${place === 1 ? "font-bold!" : ""}`}>
                    <span className="block whitespace-nowrap">{year}</span>
                    {/* 연호가 바뀐 해는 두 연호를 한 줄씩 적는다. */}
                    {beside?.split("\u30fb").map((era) => (
                      <span key={era} className={`${KR_CAPTION} block whitespace-nowrap`}>
                        {era}
                      </span>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className={`${KR_CAPTION} mt-2`}>{bracket}</p>
    </div>
  );
}

/** 언어마다 해를 적는 자리가 달라 제목과 글을 여기서 채운다. */
function Section({ locale, view, id, title, text, children }: Part & { id: string; title: string; text?: string; children: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`careful-${id}`}>
      <h2 id={`careful-${id}`} className={`${KR_HEADLINE} scroll-mt-4`}>
        <HeadingText text={view.say(title)} locale={locale} />
      </h2>
      {text === undefined ? null : (
        <p className={`${KR_BODY} mt-2 max-w-[640px]`}>
          <HangulText text={view.say(text)} locale={locale} />
        </p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** 꼽는 띠를 줄로 이으면 한국은 세모, 대만의 여러 사당과 태국은 네모가 된다. */
function Ring(part: Part): JSX.Element {
  const { locale, copy, view } = part;
  return (
    <Section {...part} id="ring" title={copy.wheel.title}>
      <SignRing
        name="careful-year-ring"
        legend={copy.wheel.legend}
        uxKey={key}
        tiles={copy.short}
        views={view.ring.map(({ country, label, notes, names, dotted, corners, facing, marks }) => ({
          id: country,
          label,
          alt: `${view.say(copy.wheel.alt)} ${label}: ${names.join(listComma(locale))}${dotted.length === 0 ? "" : ` (${copy.wheel.part}: ${dotted.join(listComma(locale))})`}`,
          note: <HangulText text={sentences(locale, notes.map(view.say))} locale={locale} />,
          lines: (
            <>
              {corners.map((from, at) => (
                <RingLine key={from} from={from} to={corners[(at + 1) % corners.length] ?? from} stroke="stroke-(--kr-jjok)" />
              ))}
              {facing === null ? null : <RingLine from={facing[0]} to={facing[1]} stroke="stroke-(--kr-jjok)" width={9} />}
              {marks.map(({ sign, weight }) => {
                const { x, y } = ringPoint(sign, RING_RADIUS.animal);
                return <circle key={sign} cx={x} cy={y} r={25} className="fill-(--kr-saemosi) stroke-(--kr-jjok)" strokeWidth={3} strokeDasharray={weight === "part" ? "5 4" : undefined} />;
              })}
            </>
          ),
        }))}
      />
    </Section>
  );
}

function SignTable(part: Part): JSX.Element {
  const { locale, copy, view } = part;
  const { title, text, columns, none, part: some } = copy.table;
  return (
    <Section {...part} id="table" title={title} text={text}>
      <table data-ux-key={key("table")} className={`${TABLE_CLASS} table-fixed`}>
        <thead>
          <tr>
            {[columns.sign, ...(view.signs[0]?.cells ?? []).map(({ country }) => columns[country])].map((name) => (
              <th key={name} scope="col" className={`${HEAD_CELL} kr-by-word break-keep`}>
                <HangulText text={name} locale={locale} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.signs.map(({ sign, name, cells }) => (
            <tr key={sign}>
              <th scope="row" className={`${BODY_CELL} font-bold!`}>
                <SignFigure branch={sign} box={40} className={`${FIGURE_CLOTH} mx-auto`} />
                {name}
              </th>
              {cells.map(({ country, text: said, weight }) => (
                <td key={country} data-weight={weight} className={`${BODY_CELL} ${CELL_LOOK[weight]}`}>
                  {weight === "none" ? (
                    <>
                      <span className="sr-only">{none}</span>
                      <span aria-hidden="true">{"\u2013"}</span>
                    </>
                  ) : (
                    said
                  )}
                  {/* 옅은 글자가 뜻하는 것을 읽는 글로도 남긴다. */}
                  {weight === "part" ? <span className="sr-only"> ({some})</span> : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{sentences(locale, view.tableNotes)}</p>
    </Section>
  );
}

function YearTable(part: Part): JSX.Element {
  const { locale, copy, view } = part;
  const { title, columns, note } = copy.years;
  return (
    <Section {...part} id="years" title={title}>
      <table data-ux-key={key("years")} className={`${TABLE_CLASS} table-fixed`}>
        <thead>
          <tr>
            {[columns.year, ...(view.years[0]?.cells ?? []).map(({ country }) => columns[country])].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.years.map(({ year, label, cells }) => (
            <tr key={year} className={year === view.year ? "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" : ""}>
              <th scope="row" className={`${BODY_CELL} font-bold!`}>
                {label}
              </th>
              {cells.map(({ country, names }) => (
                <td key={country} className={BODY_CELL}>
                  {/* 띠 이름의 가운데에서 줄이 바뀌지 않게 쉼표까지 묶는다. 쉼표 뒤의 빈칸은 묶음 밖에 두어야 보인다. */}
                  {names.map((name, at) => {
                    const last = at === names.length - 1;
                    return (
                      <Fragment key={name}>
                        <span className="inline-block whitespace-nowrap">
                          {name}
                          {last ? "" : listComma(locale).trimEnd()}
                        </span>
                        {last ? "" : wordGap(locale)}
                      </Fragment>
                    );
                  })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{note}</p>
    </Section>
  );
}

function Sources({ locale, copy }: Part): JSX.Element {
  return (
    <section aria-labelledby="careful-sources">
      <h2 id="careful-sources" className={KR_BRAND}>
        {copy.sources.title}
      </h2>
      <ul data-ux-key={key("sources")} className="mt-2">
        {copy.sources.items.map(({ name, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer" className={`${KR_CAPTION} inline-flex min-h-8 items-center underline underline-offset-4`}>
              <span>
                <HangulText text={name} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 한국어는 나라 조각이 삼재 쪽으로 보내서 띠별 운세를 여기 둔다. 다른 언어는 나라 조각이 이미 그리로 보낸다. */
function moreLinks(locale: CarefulYearLocale): readonly MoreLink[] {
  const links: readonly MoreLink[] = [
    { key: "ddi_index", href: "/newyear/ddi", label: ddiStoryCopy(locale).hub.title },
    { key: "family", href: "/newyear/family", label: newyearFamilyCopy(locale).title },
    { key: "tojeong", href: TOJEONG_PATH, label: tojeongCopy(locale).entry },
    { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
  ];
  return locale === "ko" ? links : links.slice(1);
}

export function CarefulYearPage({ locale, now }: { locale: CarefulYearLocale; now: Date }): JSX.Element {
  const part: Part = { locale, copy: carefulYearCopy(locale), view: carefulYearView(locale, now) };
  const { copy, view } = part;
  return (
    <BirthYearFrame locale={locale} path={CAREFUL_YEAR_PATH}>
      <Head {...part} />
      <Pieces {...part} />
      <Ring {...part} />
      <SignTable {...part} />
      <YearTable {...part} />
      <KrFaq title={copy.faq.title} uxKey={key("faq")} items={view.faq.map(({ q, a }) => ({ q, ask: <QuestionText text={q} locale={locale} />, a: <HangulText text={a} locale={locale} /> }))} />
      <MoreLinks locale={locale} title={copy.more} uxKey={key} first={{ key: "newyear", href: "/newyear", label: newyearCopy(locale).title }} rest={moreLinks(locale)} />
      <Sources {...part} />
    </BirthYearFrame>
  );
}

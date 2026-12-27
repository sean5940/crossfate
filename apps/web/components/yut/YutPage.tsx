/** 윷놀이 쪽의 본문이다(`/yut`). 표와 규칙과 윷판은 모두 서버가 그려 스크립트 없이도 읽힌다. 던지기와 보내기만 브라우저가 맡는다. */
import type { JSX, ReactNode } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { BirthYearFrame } from "@/components/birth-year/BirthYearFrame";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { TABLE_CELL, TABLE_HEAD } from "@/components/newyear/KrTable";
import { Link } from "@/components/ui/Link";
import { YUT_COPY } from "@/content/yut";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import type { YutLocale } from "@/i18n/yut-locales";
import { ROUTES } from "@/lib/yut/board";
import { YUT_PATH, yutKey as key, yutShareUrl } from "@/lib/yut/paths";
import type { Sticks, YutName } from "@/lib/yut/throw";
import { CALENDAR_YEAR } from "@/server/calendar/year-calendar";
import { kakaoJsKey } from "@/server/kakao-key";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";
import { yutShareImage } from "@/server/seo/yut-head";
import { yutSeason, type YutLinkKey } from "@/server/yut/view";

import { SmallSticks } from "./Sticks";
import { ThrowTool } from "./ThrowTool";
import { RouteBoard, YutBoard } from "./YutBoard";

const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;
const NAMES = ["do", "gae", "geol", "yut", "mo"] as const satisfies readonly YutName[];
const BELLIES: Readonly<Record<YutName, number>> = { do: 1, gae: 2, geol: 3, yut: 4, mo: 0 };
const sticksOf = (name: YutName): Sticks => [0, 1, 2, 3].map((index) => index < BELLIES[name]) as unknown as Sticks;

export function YutPage({ locale, now }: { locale: YutLocale; now: Date }): JSX.Element {
  return (
    <BirthYearFrame locale={locale} path={YUT_PATH}>
      <div data-cf-body="" className="grid max-w-[936px] grid-cols-[minmax(0,1fr)] gap-10">
        <Hero locale={locale} />
        <Score />
        <Rules />
        <Board />
        <Homes />
        <Draw />
        <Odds />
        <Season locale={locale} now={now} />
        <Sources />
      </div>
    </BirthYearFrame>
  );
}

function Hero({ locale }: { locale: YutLocale }): JSX.Element {
  const { heading, jumps, tool, names, send } = YUT_COPY;
  return (
    <div data-ux-key={key("hero")} className="-mt-2 min-[840px]:mt-0">
      <div className="mb-1 flex min-h-12 items-center justify-between gap-4">
        <h1 className={KR_DISPLAY}>{heading}</h1>
        <nav aria-label={heading} className="flex gap-5 print:hidden">
          {([["rules", jumps.rules], ["board", jumps.board]] as const).map(([id, label]) => (
            <a key={id} href={`#${id}`} data-ux-key={key(`jump_${id}`)} className={TEXT_LINK}>
              {label}
            </a>
          ))}
        </nav>
      </div>
      <ThrowTool copy={tool} names={names}>
        <div className="mt-1 print:hidden">
          <ShareLink
            copy={send}
            label={send.label}
            url={yutShareUrl(absoluteUrl(publicPath(locale, YUT_PATH)))}
            text={send.text}
            image={yutShareImage(locale)}
            kakaoKey={kakaoJsKey()}
            quiet
            uxKeys={{ pass: key("send"), copy: key("copy") }}
          />
        </div>
      </ThrowTool>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section id={id} aria-labelledby={`yut-${id}`} className="scroll-mt-20">
      <h2 id={`yut-${id}`} className={KR_HEADLINE}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Items({ items }: { items: readonly string[] }): JSX.Element {
  return (
    <ul className="mt-3 max-w-[720px] border-t border-(--kr-seam-line)">
      {items.map((text) => (
        <li key={text} className={`${KR_BODY} border-b border-(--kr-seam-line) py-2.5`}>
          {text}
        </li>
      ))}
    </ul>
  );
}

const Basis = ({ children }: { children: ReactNode }): JSX.Element => <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{children}</p>;

function Score(): JSX.Element {
  const { score, names } = YUT_COPY;
  const [nameHead, bellyHead, stepsHead, animalHead] = score.columns;
  return (
    <Section id="score" title={score.title}>
      <p className={`${KR_BODY} mt-2`}>{score.lead}</p>
      <table data-ux-key={key("score")} className="mt-3 w-full max-w-[720px] border-collapse text-left">
        <thead>
          <tr>
            {[nameHead, bellyHead, stepsHead, animalHead].map((column) => (
              <th key={column} scope="col" className={TABLE_HEAD}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {score.rows.map(({ id, belly, steps, animal }) => {
            const name = NAMES.find((each) => each === id) ?? "do";
            return (
              <tr key={id} className="break-inside-avoid">
                <th scope="row" className={`${KR_HEADLINE} border-b border-(--kr-seam-line) px-1 py-2`}>
                  {names[name]}
                </th>
                <td className={TABLE_CELL}>
                  <span className="flex flex-wrap items-center gap-x-3">
                    <SmallSticks up={sticksOf(name)} className="h-11 w-auto shrink-0" />
                    {belly}
                  </span>
                </td>
                <td className={`${TABLE_CELL} tabular-nums`}>{steps}</td>
                <td className={TABLE_CELL}>{animal}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3 max-w-[720px]`}>{score.note}</p>
    </Section>
  );
}

function Rules(): JSX.Element {
  const { title, items, basis } = YUT_COPY.rules;
  return (
    <Section id="rules" title={title}>
      <Items items={items} />
      <Basis>{basis}</Basis>
    </Section>
  );
}

function Board(): JSX.Element {
  const { title, items, basis, alt, note, routes, count } = YUT_COPY.board;
  return (
    <Section id="board" title={title}>
      <div className="grid gap-x-8 gap-y-5 min-[1100px]:grid-cols-2 min-[1100px]:items-start">
        <div>
          <Items items={items} />
          <Basis>{basis}</Basis>
        </div>
        <figure className="mt-3 break-inside-avoid">
          <YutBoard label={alt} />
          <figcaption className={`${KR_LABEL} mt-2`}>{note}</figcaption>
        </figure>
      </div>
      <ul data-ux-key={key("routes")} className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 min-[720px]:grid-cols-4">
        {ROUTES.map((route) => (
          <li key={route.id} className="break-inside-avoid">
            <RouteBoard route={route} />
            <p className={`${KR_LABEL} mt-1`}>{(routes as Readonly<Record<string, string>>)[route.id]}</p>
            <p className={`${KR_BRAND} tabular-nums`}>{fmt(count, { count: route.fields.length })}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** 물음 하나에 두 답을 마주 놓는다. 넓은 폭에서는 같은 묶음이 네 칸 줄이 된다. */
function Homes(): JSX.Element {
  const { title, lead, columns, rows, notes } = YUT_COPY.homes;
  const [question, one, other, source] = columns;
  const wide = "min-[1100px]:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(0,6fr)_minmax(0,5fr)]";
  return (
    <Section id="homes" title={title}>
      <p className={`${KR_BODY} mt-2`}>{lead}</p>
      <div aria-hidden="true" className={`${KR_CAPTION} mt-4 grid grid-cols-2 gap-x-0.5 border-b-2 border-(--kr-text) font-bold ${wide}`}>
        <span className="hidden px-3 py-2 min-[1100px]:block">{question}</span>
        <span className="px-3 py-2">{one}</span>
        <span className="px-3 py-2">{other}</span>
        <span className="hidden px-3 py-2 min-[1100px]:block">{source}</span>
      </div>
      <ul data-ux-key={key("homes")}>
        {rows.map(([ask, first, second, basis]) => (
          <li key={ask} className={`grid break-inside-avoid grid-cols-2 gap-x-0.5 border-b border-(--kr-seam-line) pt-4 pb-3 min-[1100px]:items-start min-[1100px]:py-3 ${wide}`}>
            <h3 className={`${KR_BODY} col-span-2 mb-2 font-bold min-[1100px]:col-span-1 min-[1100px]:mb-0 min-[1100px]:px-3 min-[1100px]:py-2`}>{ask}</h3>
            <p className={`${KR_LABEL} bg-(--kr-yeonjjok) px-3 py-2 min-[1100px]:self-stretch dark:bg-(--kr-jjok-night)`}>{first}</p>
            <p className={`${KR_LABEL} bg-(--kr-yeonchija) px-3 py-2 min-[1100px]:self-stretch dark:bg-(--kr-ssuk-night)`}>{second}</p>
            <p className={`${KR_CAPTION} col-span-2 mt-1.5 text-(--kr-text-muted) min-[1100px]:col-span-1 min-[1100px]:mt-0 min-[1100px]:px-3 min-[1100px]:py-2`}>{basis}</p>
          </li>
        ))}
      </ul>
      {notes.map((note) => (
        <p key={note} className={`${KR_BODY} mt-4 max-w-[720px]`}>
          {note}
        </p>
      ))}
    </Section>
  );
}

function Draw(): JSX.Element {
  const { title, lead, steps, note } = YUT_COPY.draw;
  return (
    <KrPiece tone="ssuk" labelledBy="yut-draw">
      <h2 id="yut-draw" className={KR_HEADLINE}>
        {title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{lead}</p>
      <ol className={`${KR_BODY} mt-2 grid list-decimal gap-1.5 pl-6`}>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className={`${KR_BODY} mt-3`}>{note}</p>
    </KrPiece>
  );
}

function Odds(): JSX.Element {
  const { odds, names } = YUT_COPY;
  return (
    <Section id="odds" title={odds.title}>
      <p className={`${KR_BODY} mt-2`}>{odds.text}</p>
      <table data-ux-key={key("odds")} className="mt-3 w-full max-w-[480px] table-fixed border-collapse text-center tabular-nums">
        <thead>
          <tr>
            {NAMES.map((name) => (
              <th key={name} scope="col" className={TABLE_HEAD}>
                {names[name]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {NAMES.map((name) => (
              <td key={name} className={TABLE_CELL}>
                {odds.rows[name]}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Outside href={odds.link.url}>{odds.link.label}</Outside>
    </Section>
  );
}

function Season({ locale, now }: { locale: YutLocale; now: Date }): JSX.Element {
  const { season, more } = YUT_COPY;
  const { line, links } = yutSeason(now);
  return (
    <>
      <Section id="season" title={season.title}>
        <p data-ux-key={key("season")} className={`${KR_BODY} mt-2 font-bold`}>
          {line}
        </p>
        <p className={`${KR_BODY} mt-2 max-w-[720px]`}>{season.text}</p>
      </Section>
      <nav aria-labelledby="yut-more" className="print:hidden">
        <h2 id="yut-more" className={`${KR_BRAND} mb-3`}>
          {more.title}
        </h2>
        <ul data-ux-key={key("more")} className="border-t border-(--kr-seam-line)">
          {links.map((name) => (
            <li key={name} className="border-b border-(--kr-seam-line)">
              <Link href={hrefOf(name, locale)} prefetch={false} data-ux-key={key(`to_${name}`)} className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}>
                {fmt(more.labels[name], { year: CALENDAR_YEAR })}
                <KrIcon name="next" size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/** 등록표의 열쇠와 쪽 안의 자리다. */
const PAGE_OF: Readonly<Record<YutLinkKey, readonly [page: string, hash?: string]>> = {
  seollal: ["seollal"],
  sang: ["jesa_sang", "#seol"],
  greetings: ["newyear_greetings", "#seollal"],
  daeboreum: ["daeboreum"],
  jeolgi: ["jeolgi"],
  ddi: ["newyear_ddi_index"],
  lunar: ["lunar"],
  calendar: [`calendar:${CALENDAR_YEAR}`],
};

function hrefOf(name: YutLinkKey, locale: YutLocale): string {
  const [page, hash = ""] = PAGE_OF[name];
  const path = findPublicPage(page)?.paths.get(locale);
  if (path === undefined) throw new Error(`${page} 가 공개 페이지 등록표에 없습니다`);
  return `${path}${hash}`;
}

function Sources(): JSX.Element {
  const { title, items } = YUT_COPY.sources;
  return (
    <section aria-labelledby="yut-sources">
      <h2 id="yut-sources" className={KR_BRAND}>
        {title}
      </h2>
      <ul data-ux-key={key("sources")} className="mt-1 grid gap-x-8 min-[1100px]:grid-cols-2">
        {items.map(({ label, url }) => (
          <li key={url}>
            <Outside href={url}>{label}</Outside>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener" className={TEXT_LINK}>
      {children}
    </a>
  );
}

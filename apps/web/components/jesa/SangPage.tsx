/** 제사상 차림(`/jesa/sang`)이다. 상 넷을 먼저 보이고 풀이는 그 뒤에 온다. 모두 서버가 그린다. */
import type { JSX, ReactNode } from "react";

import { dateWords } from "@/components/date-tools/messages";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { ShopBanner } from "@/components/shop/ShopBanner";
import { dateToolCopy } from "@/content/date-tools";
import { JESA_COMMON } from "@/content/jesa/common";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { AVOID, BOARD_COPY, CHARYE, NEXT_DAY, ROWS, SANG_SOURCES, SAYINGS, SMALL } from "@/content/jesa/sang";
import { jesaTexts } from "@/content/jesa/seo";
import { YUT_ENTRY } from "@/content/yut/entry";
import { fmt } from "@/i18n/format";
import type { JesaLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { todayInKorea } from "@/lib/date-tools/today";
import { BOARD_KEYS, type BoardKey } from "@/lib/jesa/boards";
import { type FeastKey, nextFeast } from "@/lib/jesa/next-day";
import { JESA_49JAE_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { CALENDAR_YEAR } from "@/server/calendar/year-calendar";
import { findPublicPage } from "@/server/seo/public-pages";

import { Board } from "./Board";
import { jesaKey } from "./keys";
import { ANCHOR, Basis, CELL, HEAD_CELL, Items, JesaFrame, More, READ, SeeJibang, SendPiece, Sources } from "./parts";

const headId = (board: BoardKey) => `${board}-title`;

export function SangPage({ locale, now }: { locale: JesaLocale; now: Date }): JSX.Element {
  const path = publicPath(locale, JESA_SANG_PATH);
  const { heading, shareTitle } = jesaTexts("jesa_sang", locale);
  const today = todayInKorea(now.getTime());
  const { date } = dateToolCopy(locale);
  const feast = (key: FeastKey) => fmt(NEXT_DAY[key], { date: dateWords(date, nextFeast(key, today)).fullWeekday });
  return (
    <JesaFrame page="sang" locale={locale} path={path} title={heading} jumps={BOARD_KEYS.map((id) => ({ id, label: BOARD_COPY[id].short }))}>
      <div className="mt-4 grid gap-10 min-[1100px]:gap-12">
        <Beside board="gije">
          <SeeJibang page="sang" locale={locale} className="mt-2" />
        </Beside>
        <div className="grid gap-x-6 gap-y-10 min-[1100px]:grid-cols-2">
          <Stacked board="seol" lead={feast("seol")} />
          <Stacked board="chuseok" lead={feast("chuseok")} />
        </div>
        <KrPiece tone="jjok">
          <h2 className={KR_HEADLINE}>{CHARYE.title}</h2>
          <Basis>{CHARYE.basis}</Basis>
          <Items items={CHARYE.items} />
        </KrPiece>
        <Beside board="small" />
      </div>
      <div className="mt-10 grid gap-0.5">
        <RowsPiece />
        <SmallPiece />
        <SayingsPiece />
        <AvoidPiece />
        <ShopBanner banner="jesa" now={now} uxKey={jesaKey("sang", "shop")} />
        <SendPiece page="sang" path={path} text={shareTitle} />
        <More
          page="sang"
          links={[
            { key: "order", label: JESA_ENTRY[locale].seeOrder, href: publicPath(locale, JESA_PATH) },
            { key: "49jae", label: JESA_ENTRY[locale].see49jae, href: publicPath(locale, JESA_49JAE_PATH) },
            { key: "yut", label: YUT_ENTRY.link, href: findPublicPage("yut")?.paths.get(locale) },
            { key: "calendar", label: fmt(JESA_COMMON.toCalendar, { year: CALENDAR_YEAR }), href: findPublicPage(`calendar:${CALENDAR_YEAR}`)?.paths.get(locale) },
            { key: "lunar", label: JESA_COMMON.toLunar, href: findPublicPage("lunar")?.paths.get(locale) },
          ]}
        />
        <Sources page="sang" locale={locale} keys={SANG_SOURCES} />
      </div>
    </JesaFrame>
  );
}

/** 상과 그 상을 읽는 말이다. 넓은 폭에서는 말이 상의 오른쪽에 온다. */
function Beside({ board, children }: { board: BoardKey; children?: ReactNode }): JSX.Element {
  const { title, basis, notes } = BOARD_COPY[board];
  return (
    <section id={board} aria-labelledby={headId(board)} className={`${ANCHOR} grid break-inside-avoid gap-x-6 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,336px)] min-[1100px]:grid-rows-[auto_1fr]`}>
      <h2 id={headId(board)} className={`${KR_BRAND} min-[1100px]:col-start-2 min-[1100px]:row-start-1 min-[1100px]:pt-7`}>
        {title}
      </h2>
      <div className="mt-2 min-w-0 min-[1100px]:col-start-1 min-[1100px]:mt-0 min-[1100px]:row-span-2 min-[1100px]:row-start-1">
        <Board board={board} labelledBy={headId(board)} />
      </div>
      <div className="mt-3 min-[1100px]:col-start-2 min-[1100px]:row-start-2 min-[1100px]:mt-0">
        <Basis>{basis}</Basis>
        <Items items={notes} className="mt-3" />
        {children}
      </div>
    </section>
  );
}

function Stacked({ board, lead }: { board: BoardKey; lead: string }): JSX.Element {
  const { title, basis, notes } = BOARD_COPY[board];
  return (
    <section id={board} aria-labelledby={headId(board)} className={`${ANCHOR} min-w-0 break-inside-avoid`}>
      <h2 id={headId(board)} className={KR_BRAND}>
        {title}
      </h2>
      <p className={KR_LABEL}>{lead}</p>
      <div className="mt-2">
        <Board board={board} labelledBy={headId(board)} />
      </div>
      <Basis>{basis}</Basis>
      <Items items={notes} className="mt-2" />
    </section>
  );
}

function Piece({ title, basis, tone, children }: { title: string; basis?: string; tone?: "read" | "jjok" | "ssuk"; children: ReactNode }): JSX.Element {
  return (
    <KrPiece tone={tone}>
      <h2 className={KR_HEADLINE}>{title}</h2>
      {basis === undefined ? null : <Basis>{basis}</Basis>}
      {children}
    </KrPiece>
  );
}

function RowsPiece(): JSX.Element {
  const { title, basis, caption, head, rows, items, now } = ROWS;
  return (
    <Piece title={title} basis={basis}>
      <table className="mt-3 w-full border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL} w-8`}>
              {head.row}
            </th>
            <th scope="col" className={`${HEAD_CELL} w-[42%]`}>
              {head.food}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {head.note}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ food, note }, at) => (
            <tr key={food}>
              <th scope="row" className={`${KR_BRAND} ${CELL}`}>
                {at + 1}
              </th>
              <td className={`${KR_BODY} ${CELL} font-bold`}>{food}</td>
              <td className={`${KR_LABEL} ${CELL}`}>{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Items items={items} />
      <h3 className={`${KR_BRAND} mt-8`}>{now.title}</h3>
      <Basis>{now.basis}</Basis>
      <Items items={now.items} className="mt-3" />
    </Piece>
  );
}

function SmallPiece(): JSX.Element {
  const { title, basis, head, rows, items } = SMALL;
  return (
    <Piece title={title} basis={basis} tone="ssuk">
      <table className="mt-3 w-full table-fixed border-collapse">
        <thead>
          <tr>
            {[head.who, head.gije, head.charye].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ who, gije, charye }) => (
            <tr key={who}>
              <th scope="row" className={`${KR_LABEL} ${CELL} font-bold!`}>
                {who}
              </th>
              <td className={`${KR_LABEL} ${CELL}`}>{gije}</td>
              <td className={`${KR_LABEL} ${CELL}`}>{charye}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Items items={items} />
    </Piece>
  );
}

function SayingsPiece(): JSX.Element {
  const { title, basis, intro, items, closing } = SAYINGS;
  return (
    <Piece title={title} basis={basis}>
      <p className={`${KR_BODY} mt-3`}>{intro}</p>
      <dl className="mt-3 grid gap-x-8 min-[1100px]:grid-cols-2">
        {items.map(({ word, mean, text }) => (
          <div key={word} className="break-inside-avoid border-t border-(--kr-seam-line) py-3">
            <dt className={KR_BRAND}>{word}</dt>
            <dd className={`${KR_LABEL} font-bold!`}>{mean}</dd>
            <dd className={`${KR_BODY} mt-1`}>{text}</dd>
          </div>
        ))}
      </dl>
      <p className={`${KR_BODY} ${READ} mt-3`}>{closing}</p>
    </Piece>
  );
}

function AvoidPiece(): JSX.Element {
  const { title, items, closing, closingBasis } = AVOID;
  return (
    <Piece title={title} tone="jjok">
      <ul className="mt-2 grid gap-x-8 min-[1100px]:grid-cols-3">
        {items.map(({ food, basis, text }) => (
          <li key={food} className="break-inside-avoid border-t border-(--kr-seam-line) py-3">
            <h3 className={KR_BRAND}>{food}</h3>
            <Basis>{basis}</Basis>
            <p className={`${KR_BODY} mt-1`}>{text}</p>
          </li>
        ))}
      </ul>
      <p className={`${KR_BODY} mt-2`}>{closing}</p>
      <Basis>{closingBasis}</Basis>
    </Piece>
  );
}

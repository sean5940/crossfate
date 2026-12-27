/**
 * 49재와 삼우제 날짜(`/jesa/49jae`)다. 며칠 전에 가족을 보낸 사람이 여는 쪽이라 고르는 칸과 답이 맨 위에 오고 인사말이 없다.
 * 브라우저가 맡는 것은 날짜 셋뿐이고 뜻풀이와 상차림과 기한은 모두 서버가 그린다.
 */
import type { JSX } from "react";

import { dateWords } from "@/components/date-tools/messages";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { dateToolCopy } from "@/content/date-tools";
import { AFTER_SOURCES, ALL_DAYS_PIECE, ASKED, DEADLINES, JAE, OTHER_PIECE, SAMU, TALSANG } from "@/content/jesa/after";
import { JESA_COMMON } from "@/content/jesa/common";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { jesaTexts } from "@/content/jesa/seo";
import { JESA_CHECKED } from "@/content/jesa/sources";
import { fmt } from "@/i18n/format";
import type { JesaLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { todayInKorea } from "@/lib/date-tools/today";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { LUNAR_PATH } from "@/lib/lunar/paths";

import { AfterDeathDays, AllDaysTable, DayPicks, OtherWays } from "./AfterDeathTool";
import { jesaKey } from "./keys";
import { ANCHOR, Basis, CELL, HEAD_CELL, Items, JesaFrame, More, READ, Sources } from "./parts";

const LINK = "inline-flex min-h-11 items-center underline underline-offset-4";

export function AfterDeathPage({ locale, now }: { locale: JesaLocale; now: Date }): JSX.Element {
  const path = publicPath(locale, JESA_49JAE_PATH);
  const { heading } = jesaTexts("jesa_49jae", locale);
  const lunarHref = publicPath(locale, LUNAR_PATH);
  return (
    <JesaFrame page="after" locale={locale} path={path} title={heading}>
      <AfterDeathDays today={todayInKorea(now.getTime())} date={dateToolCopy(locale).date}>
        <div className="mt-3 grid gap-0.5">
          <div className="grid gap-0.5 min-[1100px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <KrPiece tone="jjok">
              <DayPicks lunarHref={lunarHref} />
            </KrPiece>
            <KrPiece>
              <h2 className={KR_HEADLINE}>{ALL_DAYS_PIECE.title}</h2>
              <AllDaysTable caption={ALL_DAYS_PIECE.caption} />
              <p className={`${KR_LABEL} mt-3`}>{ALL_DAYS_PIECE.solar}</p>
              <Basis>{ALL_DAYS_PIECE.basis}</Basis>
            </KrPiece>
          </div>
          <SamuPiece />
          <JaePiece smallHref={`${publicPath(locale, JESA_SANG_PATH)}#small`} />
          <OtherPiece />
          <TalsangPiece />
          <AskedPiece />
          <DeadlinePiece locale={locale} />
          <More
            page="after"
            links={[
              { key: "sang", label: JESA_ENTRY[locale].seeSang, href: publicPath(locale, JESA_SANG_PATH) },
              { key: "order", label: JESA_ENTRY[locale].seeOrder, href: publicPath(locale, JESA_PATH) },
              { key: "jibang", label: JESA_ENTRY[locale].seeJibang, href: publicPath(locale, JESA_JIBANG_PATH) },
              { key: "lunar", label: JESA_COMMON.toLunar, href: lunarHref },
            ]}
          />
          <Sources page="after" locale={locale} keys={AFTER_SOURCES} />
        </div>
      </AfterDeathDays>
    </JesaFrame>
  );
}

function SamuPiece(): JSX.Element {
  const { title, basis, items, where } = SAMU;
  return (
    <KrPiece>
      <div className="grid gap-x-10 min-[1100px]:grid-cols-2">
        <div>
          <h2 id="samu" className={`${KR_HEADLINE} ${ANCHOR}`}>
            {title}
          </h2>
          <Items items={items} className="mt-3" />
          <Basis>{basis}</Basis>
        </div>
        <div className="mt-6 min-[1100px]:mt-0">
          <h3 className={KR_BRAND}>{where.title}</h3>
          <Items items={where.items} className="mt-3" />
          <Basis>{where.basis}</Basis>
        </div>
      </div>
    </KrPiece>
  );
}

function JaePiece({ smallHref }: { smallHref: string }): JSX.Element {
  const { title, basis, items, table, clothes } = JAE;
  return (
    <KrPiece tone="ssuk">
      <div className="grid gap-x-10 min-[1100px]:grid-cols-2">
        <div>
          <h2 id="jae" className={`${KR_HEADLINE} ${ANCHOR}`}>
            {title}
          </h2>
          <Items items={items} className="mt-3" />
          <Basis>{basis}</Basis>
        </div>
        <div className="mt-6 min-[1100px]:mt-0">
          <h3 id="sang" className={`${KR_BRAND} ${ANCHOR}`}>
            {table.title}
          </h3>
          <dl className="mt-2">
            {table.items.map(({ name, text }) => (
              <div key={name} className="border-t border-(--kr-seam-line) py-3">
                <dt className={`${KR_LABEL} font-bold!`}>{name}</dt>
                <dd className={KR_BODY}>{text}</dd>
              </div>
            ))}
          </dl>
          <Link href={smallHref} prefetch={false} data-print-hide="" data-ux-key={jesaKey("after", "to_small")} className={`${KR_LABEL} ${LINK}`}>
            {table.link}
          </Link>
          <Basis>{table.basis}</Basis>
          <h3 className={`${KR_BRAND} mt-6`}>{clothes.title}</h3>
          <p className={`${KR_BODY} mt-1`}>{clothes.text}</p>
          <Basis>{clothes.basis}</Basis>
        </div>
      </div>
    </KrPiece>
  );
}

function OtherPiece(): JSX.Element {
  const { title, basis, intro, ask, temple, why } = OTHER_PIECE;
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <p className={`${KR_BODY} mt-2`}>{intro}</p>
      <OtherWays />
      <p className={`${KR_BODY} mt-4`}>{ask}</p>
      <p className={`${KR_BODY} font-bold`}>{temple}</p>
      <h3 className={`${KR_BRAND} mt-6`}>{why.title}</h3>
      <Items items={why.items} className="mt-3" />
      <Basis>{basis}</Basis>
    </KrPiece>
  );
}

function TalsangPiece(): JSX.Element {
  const { title, basis, items, others } = TALSANG;
  return (
    <KrPiece tone="jjok">
      <div className="grid gap-x-10 min-[1100px]:grid-cols-2">
        <div>
          <h2 id="talsang" className={`${KR_HEADLINE} ${ANCHOR}`}>
            {title}
          </h2>
          <Items items={items} className="mt-3" />
          <Basis>{basis}</Basis>
        </div>
        <div className="mt-6 min-[1100px]:mt-0">
          <h3 className={KR_BRAND}>{others.title}</h3>
          <Items items={others.items} className="mt-3" />
          <Basis>{others.basis}</Basis>
        </div>
      </div>
    </KrPiece>
  );
}

function AskedPiece(): JSX.Element {
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{ASKED.title}</h2>
      <div className="mt-2 grid gap-x-10 min-[1100px]:grid-cols-2">
        {ASKED.items.map(({ ask, answer, basis }) => (
          <div key={ask} className="break-inside-avoid border-t border-(--kr-seam-line) py-3">
            <h3 className={KR_BRAND}>{ask}</h3>
            <p className={`${KR_BODY} ${READ} mt-1`}>{answer}</p>
            <Basis>{basis}</Basis>
          </div>
        ))}
      </div>
    </KrPiece>
  );
}

function DeadlinePiece({ locale }: { locale: JesaLocale }): JSX.Element {
  const { title, basis, intro, head, rows, checked } = DEADLINES;
  return (
    <KrPiece>
      <h2 id="deadline" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{intro}</p>
      <table className="mt-3 w-full table-fixed border-collapse">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL} w-[27%]`}>
              {head.name}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {head.limit}
            </th>
            <th scope="col" className={`${HEAD_CELL} w-[29%] pr-0!`}>
              {head.ask}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="break-inside-avoid">
              <th scope="row" className={`${KR_LABEL} ${CELL} font-bold!`}>
                {row.name}
                {"about" in row ? <span className="block font-normal">{row.about}</span> : null}
              </th>
              <td className={`${KR_LABEL} ${CELL}`}>
                <span className={"about" in row ? "" : "font-bold"}>{row.limit}</span>
                {"note" in row ? <span className="mt-1 block">{row.note}</span> : null}
              </td>
              <td className={`${KR_LABEL} ${CELL} pr-0!`}>
                {row.ask}
                <a href={row.href} rel="noopener" target="_blank" aria-label={`${row.name} ${row.link}`} className="flex min-h-11 w-fit items-center underline underline-offset-4">
                  {row.link}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3`}>{fmt(checked, { date: dateWords(dateToolCopy(locale).date, JESA_CHECKED).monthDay })}</p>
      <Basis>{basis}</Basis>
    </KrPiece>
  );
}

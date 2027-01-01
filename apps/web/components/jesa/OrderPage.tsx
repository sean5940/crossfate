/** 제사 순서(`/jesa`)다. 제사를 지내는 동안 옆에 두고 보므로 번호와 하는 일을 가장 크게 적는다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KR_READING, KrPiece } from "@/components/newyear/kr-ui";
import { ShopBanner } from "@/components/shop/ShopBanner";
import { JESA_COMMON } from "@/content/jesa/common";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { CHANGE, CHARYE_ORDER, GIJE, ORDER_SOURCES, type OrderStep, PRAYER, SHORT, WHEN, WHO } from "@/content/jesa/order";
import { jesaTexts } from "@/content/jesa/seo";
import type { JesaLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { JESA_49JAE_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { findPublicPage } from "@/server/seo/public-pages";

import { jesaKey } from "./keys";
import { ANCHOR, Basis, CELL, HEAD_CELL, Items, JesaFrame, More, READ, SeeJibang, SendPiece, Sources } from "./parts";

const JUMPS = [
  { id: "gije", label: GIJE.short },
  { id: "short", label: SHORT.short },
  { id: "charye", label: CHARYE_ORDER.short },
] as const;

export function OrderPage({ locale, now }: { locale: JesaLocale; now: Date }): JSX.Element {
  const path = publicPath(locale, JESA_PATH);
  const { heading, shareTitle } = jesaTexts("jesa", locale);
  return (
    <JesaFrame page="order" locale={locale} path={path} title={heading} jumps={JUMPS}>
      <div className="mt-4 grid gap-0.5">
        <GijePiece locale={locale} />
        <div className="grid gap-0.5 min-[1100px]:grid-cols-2">
          <KrPiece tone="jjok">
            <h2 id="short" className={`${KR_HEADLINE} ${ANCHOR}`}>
              {SHORT.title}
            </h2>
            <Basis>{SHORT.basis}</Basis>
            <Steps steps={SHORT.steps} />
          </KrPiece>
          <KrPiece tone="ssuk">
            <h2 id="charye" className={`${KR_HEADLINE} ${ANCHOR}`}>
              {CHARYE_ORDER.title}
            </h2>
            <Basis>{CHARYE_ORDER.basis}</Basis>
            <p className={`${KR_BODY} mt-3`}>{CHARYE_ORDER.intro}</p>
            <Steps steps={CHARYE_ORDER.steps} />
            <p className={`${KR_LABEL} mt-2`}>{CHARYE_ORDER.aside}</p>
          </KrPiece>
        </div>
        <WhenPiece />
        <PrayerPiece />
        <div className="grid gap-0.5 min-[1100px]:grid-cols-2">
          <KrPiece>
            <h2 className={KR_HEADLINE}>{WHO.title}</h2>
            <p className={`${KR_BODY} mt-2 font-bold`}>{WHO.lead}</p>
            <Items items={WHO.items} className="mt-3" />
            <Basis>{WHO.basis}</Basis>
          </KrPiece>
          <KrPiece>
            <h2 className={KR_HEADLINE}>{CHANGE.title}</h2>
            <Basis>{CHANGE.basis}</Basis>
            <Items items={CHANGE.items} className="mt-3" />
            <p className={`${KR_BODY} mt-4`}>{CHANGE.closing}</p>
            <Basis>{CHANGE.closingBasis}</Basis>
          </KrPiece>
        </div>
        <ShopBanner banner="jesa" now={now} uxKey={jesaKey("order", "shop")} />
        <SendPiece page="order" path={path} text={shareTitle} />
        <More
          page="order"
          links={[
            { key: "sang", label: JESA_ENTRY[locale].seeSang, href: publicPath(locale, JESA_SANG_PATH) },
            { key: "49jae", label: JESA_ENTRY[locale].see49jae, href: publicPath(locale, JESA_49JAE_PATH) },
            { key: "lunar", label: JESA_COMMON.toLunar, href: findPublicPage("lunar")?.paths.get(locale) },
          ]}
        />
        <Sources page="order" locale={locale} keys={ORDER_SOURCES} />
      </div>
    </JesaFrame>
  );
}

function GijePiece({ locale }: { locale: JesaLocale }): JSX.Element {
  const { title, basis, ready, parts, items } = GIJE;
  const startOf = (at: number) => parts.slice(0, at).reduce((sum, { steps }) => sum + steps.length, 1);
  return (
    <KrPiece>
      <h2 id="gije" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <div className="mt-3 border-t border-(--kr-seam-line) pt-3">
        <h3 className={KR_BRAND}>{ready.title}</h3>
        <p className={`${KR_READING} mt-1`}>{ready.text}</p>
        <p className={`${KR_LABEL} text-(--kr-text-muted)`}>{ready.name}</p>
        <SeeJibang page="order" locale={locale} className="mt-1" />
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-6 min-[1100px]:grid-cols-2">
        {parts.map(({ title: name, steps }, at) => (
          <div key={name}>
            <h3 className={KR_BRAND}>{name}</h3>
            <Steps steps={steps} start={startOf(at)} />
          </div>
        ))}
      </div>
      <Items items={items} />
      <Basis>{basis}</Basis>
    </KrPiece>
  );
}

function Steps({ steps, start = 1 }: { steps: readonly OrderStep[]; start?: number }): JSX.Element {
  return (
    <ol start={start} className="mt-2">
      {steps.map(({ act, name, bow, aside }, at) => (
        <li key={act} className="flex break-inside-avoid gap-3 border-t border-(--kr-seam-line) py-3">
          <span aria-hidden="true" className={`${KR_HEADLINE} w-8 shrink-0 text-(--kr-jjok) tabular-nums dark:text-(--kr-jagae) print:text-black`}>
            {start + at}
          </span>
          <div className="min-w-0">
            <p className={KR_READING}>
              {act}
              {name === undefined ? null : <span className={`${KR_LABEL} ml-2 whitespace-nowrap text-(--kr-text-muted)`}>{name}</span>}
            </p>
            {bow === undefined ? null : <p className={`${KR_BODY} font-bold`}>{bow}</p>}
            {aside === undefined ? null : <p className={KR_LABEL}>{aside}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function WhenPiece(): JSX.Element {
  const { title, basis, items, caption, head, rows } = WHEN;
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <Basis>{basis}</Basis>
      <div className="grid gap-x-10 min-[1100px]:grid-cols-2">
        <Items items={items} className="mt-3" />
        <table className="mt-6 w-full border-collapse self-start min-[1100px]:mt-3">
          <caption className={`${KR_BRAND} pb-1 text-left`}>{caption}</caption>
          <thead>
            <tr>
              {[head.how, head.gather, head.pick].map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ how, gather, pick }) => (
              <tr key={how}>
                <th scope="row" className={`${KR_LABEL} ${CELL}`}>
                  {how}
                </th>
                <td className={`${KR_LABEL} ${CELL} font-bold!`}>{gather}</td>
                <td className={`${KR_LABEL} ${CELL}`}>{pick}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </KrPiece>
  );
}

function PrayerPiece(): JSX.Element {
  const { title, basis, intro, parent, elder, items } = PRAYER;
  return (
    <KrPiece tone="jjok">
      <h2 className={KR_HEADLINE}>{title}</h2>
      <Basis>{basis}</Basis>
      <p className={`${KR_BODY} mt-3`}>{intro}</p>
      <h3 className={`${KR_BRAND} mt-4`}>{parent.title}</h3>
      <div className={`${KR_READING} ${READ} mt-1`}>
        {parent.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <h3 className={`${KR_BRAND} mt-6`}>{elder.title}</h3>
      <p className={KR_LABEL}>{elder.text}</p>
      <p className={KR_READING}>{elder.line}</p>
      <Items items={items} />
    </KrPiece>
  );
}

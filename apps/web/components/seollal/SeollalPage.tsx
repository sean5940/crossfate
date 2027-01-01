/** 설날 쪽의 본문이다(`/seollal`). 답과 표와 글은 모두 서버가 그려 스크립트 없이도 읽힌다. 휴가 고르기와 보내기만 브라우저가 맡는다. */
import type { JSX, ReactNode } from "react";

import { BirthYearFrame } from "@/components/birth-year/BirthYearFrame";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { KrTable } from "@/components/newyear/KrTable";
import { ShopBanner } from "@/components/shop/ShopBanner";
import { Link } from "@/components/ui/Link";
import { YutLink } from "@/components/yut/YutLink";
import { SEOLLAL_COPY } from "@/content/seollal";
import { publicPath } from "@/i18n/public-path";
import type { SeollalLocale } from "@/i18n/seollal-locales";
import { SEOLLAL_PATH, seollalKey as key, seollalShareUrl } from "@/lib/seollal/paths";
import { kakaoJsKey } from "@/server/kakao-key";
import { seollalView, type SeollalView } from "@/server/seollal/view";
import { seollalShareImage } from "@/server/seo/seollal-head";
import { absoluteUrl } from "@/server/seo/site-origin";

import { LeaveTool } from "./LeaveTool";
import { Sleeve } from "./Sleeve";

const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;

export function SeollalPage({ locale, now }: { locale: SeollalLocale; now: Date }): JSX.Element {
  const copy = SEOLLAL_COPY;
  const view = seollalView(now);
  return (
    <BirthYearFrame locale={locale} path={SEOLLAL_PATH}>
      <div data-cf-body="" className="grid max-w-[720px] grid-cols-[minmax(0,1fr)] gap-10">
        <Hero locale={locale} view={view} />
        <YutLink locale={locale} uxKey={key("to_yut")} className="-my-4 justify-self-start" />
        <Why />
        {view.workRows === null ? null : (
          <Section id="work" title={copy.work.title}>
            <p className={`${KR_BODY} mt-2`}>{copy.work.lead}</p>
            <KrTable uxKey={key("work")} columns={copy.work.columns} rows={view.workRows} tinted={copy.work.off} />
            <p className={`${KR_CAPTION} mt-2`}>{copy.work.note}</p>
          </Section>
        )}
        {view.leaveRows === null ? null : (
          <Section id="leave" title={copy.leave.title}>
            <KrTable uxKey={key("leave_table")} columns={copy.leave.columns} rows={view.leaveRows} />
            <p className={`${KR_CAPTION} mt-2`}>{copy.leave.note}</p>
          </Section>
        )}
        {view.train ? <Train /> : null}
        <Prepare locale={locale} shows={view.prepare} ipchun={view.ipchun} />
        {view.prepare === "list" ? <ShopBanner banner="seollal" now={now} uxKey={key("shop")} /> : null}
        <Section id="ahead" title={copy.ahead.title}>
          <KrTable uxKey={key("ahead")} columns={copy.ahead.columns} rows={view.aheadRows} />
          <p className={`${KR_CAPTION} mt-2`}>{copy.ahead.note}</p>
        </Section>
        <KrFaq title={copy.faq.title} items={copy.faq.items.map((item) => ({ ...item, a: smallHanja(item.a) }))} uxKey={key("faq")} />
        <Sources train={view.train} />
      </div>
    </BirthYearFrame>
  );
}

/** 괄호 안의 한자만 작게 적는다. */
function smallHanja(text: string): ReactNode {
  return text.split(/(\([\u4e00-\u9fff]+\))/).map((part, index) => (index % 2 === 1 ? <small key={index}>{part}</small> : part));
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`seollal-${id}`}>
      <h2 id={`seollal-${id}`} className={KR_HEADLINE}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Hero({ locale, view: { heading, answer, daysLeft, sleeve, plans, pickable } }: { locale: SeollalLocale; view: SeollalView }): JSX.Element {
  const { sleeve: names, tool, send } = SEOLLAL_COPY;
  return (
    <div data-ux-key={key("hero")}>
      <h1 className={KR_DISPLAY}>{heading}</h1>
      <p data-ux-key={key("answer")} className={`${KR_BODY} mt-2`}>
        {answer}
      </p>
      {daysLeft === null ? null : <p className={`${KR_CAPTION} mt-0.5`}>{daysLeft}</p>}
      {sleeve === null ? null : (
        <div className="mt-2">
          {pickable ? (
            <LeaveTool
              cells={sleeve}
              plans={plans}
              china={names.china}
              legend={tool.legend}
              send={send}
              url={seollalShareUrl(absoluteUrl(publicPath(locale, SEOLLAL_PATH)))}
              image={seollalShareImage(locale)}
              kakaoKey={kakaoJsKey()}
            />
          ) : (
            <Sleeve cells={sleeve} names={plans[0].names} china={names.china} />
          )}
        </div>
      )}
    </div>
  );
}

function Why(): JSX.Element {
  const { title, paragraphs } = SEOLLAL_COPY.why;
  return (
    <KrPiece tone="jjok" labelledBy="seollal-why">
      <h2 id="seollal-why" className={KR_HEADLINE}>
        {title}
      </h2>
      <div data-ux-key={key("why")} className="mt-2 grid gap-3">
        {paragraphs.map((text) => (
          <p key={text} className={KR_BODY}>
            {text}
          </p>
        ))}
      </div>
    </KrPiece>
  );
}

function Train(): JSX.Element {
  const { title, lead, link, columns, rows, notes } = SEOLLAL_COPY.train;
  return (
    <Section id="train" title={title}>
      <p className={`${KR_BODY} mt-2`}>{lead}</p>
      <Outside href={link.url} uxKey="korail">
        {link.label}
      </Outside>
      <KrTable uxKey={key("train")} columns={columns} rows={rows} />
      {notes.map((note) => (
        <p key={note} className={`${KR_BODY} mt-3`}>
          {note}
        </p>
      ))}
    </Section>
  );
}

function Prepare({ locale, shows, ipchun }: { locale: SeollalLocale; shows: SeollalView["prepare"]; ipchun: boolean }): JSX.Element | null {
  const { title, items, after } = SEOLLAL_COPY.prepare;
  if (shows === null) return null;
  if (shows === "daeboreum") return <Task locale={locale} item={after} />;
  return (
    <Section id="prepare" title={title}>
      <ul className="mt-3 border-t border-(--kr-seam-line)">
        {items.filter(({ id }) => ipchun || id !== "ipchun").map((item) => (
          <li key={item.id} className="border-b border-(--kr-seam-line) pt-3">
            <Task locale={locale} item={item} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Task({ locale, item: { id, text, link, path } }: { locale: SeollalLocale; item: (typeof SEOLLAL_COPY)["prepare"]["after"] }): JSX.Element {
  return (
    <div>
      <p className={KR_BODY}>{text}</p>
      <Link href={publicPath(locale, path)} prefetch={false} data-ux-key={key(`to_${id}`)} className={`${TEXT_LINK} gap-1 print:hidden`}>
        {link}
        <KrIcon name="next" size={20} />
      </Link>
    </div>
  );
}

function Sources({ train }: { train: boolean }): JSX.Element {
  const { title, basis, items, train: trainItems } = SEOLLAL_COPY.sources;
  return (
    <section aria-labelledby="seollal-sources">
      <h2 id="seollal-sources" className={KR_BRAND}>
        {title}
      </h2>
      <p className={`${KR_LABEL} mt-1`}>{basis}</p>
      <ul data-ux-key={key("sources")} className="mt-1">
        {[...items, ...(train ? trainItems : [])].map(({ label, url }) => (
          <li key={url}>
            <Outside href={url}>{label}</Outside>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Outside({ href, uxKey, children }: { href: string; uxKey?: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener" data-ux-key={uxKey === undefined ? undefined : key(uxKey)} className={TEXT_LINK}>
      {children}
    </a>
  );
}

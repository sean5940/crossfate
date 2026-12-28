/** 한국어 연말·새해 인사말 쪽의 본문이다(`/newyear/greetings`). 복사만 브라우저가 맡고 글은 모두 서버가 그린다. 해외 쪽(`GreetingAbroad`)도 여기의 부품을 쓴다. */
import { Fragment, type JSX, type ReactNode } from "react";

import { CopiedNext, CopyBoard, CopyFailed, CopyLine, type CopyNext } from "@/components/newyear/CopyLine";
import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_DISPLAY,
  KR_HEADLINE,
  KR_LABEL,
  KR_LETTER,
  KR_PRIMARY_BUTTON,
  KR_SECONDARY_BUTTON,
  KrIcon,
  KrPiece,
  LETTER_LINES,
} from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { fillCopy, newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { SeollalLink } from "@/components/seollal/SeollalLink";
import { Link } from "@/components/ui/Link";
import { patchClass, type PatchTone } from "@/components/ui/Patch";
import type { GreetingGroup, GreetingLine, GreetingsCopy } from "@/content/newyear-greetings";
import cardCopy from "@/i18n/newyear-card.json";
import type { NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { lineHash } from "@/lib/newyear/card-link";
import { showsDecember, type GreetingTime } from "@/server/newyear/greeting-season";
import { cardTextOf, greetingsMoreLinks, heroLine, linesInSeason } from "@/server/newyear/greetings";
import { newyearCardPath, newyearInputPath } from "@/server/newyear/paths";

export const key = (name: string) => `ux.newyear_greetings.01.${name}`;

export const WIDE = "mt-0.5 min-[1100px]:max-w-[936px]";
export const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;

export function copyNext(locale: NewyearGreetingsLocale): CopyNext {
  return { href: newyearInputPath(locale), label: newyearDdiCopy(locale).myReading, uxKey: key("next") };
}

/** 받는 사람을 고르는 자리다. 구획 끝의 「다른 사람 고르기」가 여기로 돌아온다. */
export const WHO_ID = "who";

/** 조각보처럼 폭이 다른 칸이다. 줄마다 열두 칸을 나눠 쓴다. 클래스 이름은 빌드가 찾을 수 있게 다 적는다. */
const TILE_LOOK: Readonly<Record<string, { span: string; tone: PatchTone }>> = {
  boss: { span: "col-span-5", tone: "kr-yeonjjok" },
  client: { span: "col-span-3", tone: "kr-saemosi" },
  group: { span: "col-span-4", tone: "kr-yeonssuk" },
  parents: { span: "col-span-3", tone: "kr-saemosi" },
  inlaws: { span: "col-span-5", tone: "kr-yeonchija" },
  teacher: { span: "col-span-4", tone: "kr-yeonjjok" },
  coworker: { span: "col-span-4", tone: "kr-yeonssuk" },
  friend: { span: "col-span-3", tone: "kr-yeonjjok" },
  partner: { span: "col-span-5", tone: "kr-saemosi" },
  child: { span: "col-span-4", tone: "kr-saemosi" },
  long: { span: "col-span-5", tone: "kr-yeonssuk" },
  reply: { span: "col-span-3", tone: "kr-yeonchija" },
};

export function GreetingSheet({ locale, copy, time }: { locale: NewyearGreetingsLocale; copy: GreetingsCopy; time: GreetingTime }): JSX.Element {
  const { ui, faq, seollal, care } = copy;
  const values = {
    year: String(time.seollal.year),
    month: String(time.seollal.month),
    day: String(time.seollal.day),
    weekday: weekdayOf(locale, time.seollal),
  };
  const section = (group: GreetingGroup, lead?: string) => (
    <Section key={group.id} group={group} lead={lead} again={ui.again}>
      <Lines locale={locale} copy={copy} time={time} lines={group.lines} next={group.id !== care.id} />
      {group.id === seollal.id ? <SeollalLink locale={locale} uxKey={key("to_seollal")} /> : null}
    </Section>
  );
  return (
    <CopyBoard words={{ copied: ui.copied, failed: ui.copyFailed }} next={copyNext(locale)}>
      <div className="grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-2">
        <Hero locale={locale} copy={copy} time={time} />
        <Who copy={copy} />
      </div>
      {time.season === "seollal" ? section({ ...seollal, title: seollal.now.title }, fillCopy(seollal.now.lead, values)) : null}
      {copy.groups.map((group) => section(group))}
      {time.season === "seollal" ? null : section(seollal)}
      <Words copy={copy} />
      <Swaps copy={copy} />
      <KrFaq
        className={WIDE}
        uxKey={key("faq")}
        title={faq.title}
        items={faq.items.filter(({ skip }) => skip !== time.season).map(({ q, a }) => ({ q, a: fillCopy(a, values) }))}
      />
      {section(care, care.lead)}
      {time.card ? (
        <KrPiece as="div" tone="ssuk" className={WIDE}>
          <h2 className={KR_BRAND}>{copy.cardPiece}</h2>
          <Link href={newyearCardPath(locale)} prefetch={false} data-ux-key={key("card")} className={`${KR_SECONDARY_BUTTON} mt-3`}>
            {cardCopy[locale].link.button}
            <KrIcon name="next" size={20} />
          </Link>
        </KrPiece>
      ) : null}
      <More locale={locale} title={copy.more.title} time={time} />
      <Sources sources={copy.sources} />
    </CopyBoard>
  );
}

function weekdayOf(locale: string, { year, month, day }: GreetingTime["seollal"]): string {
  return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(Date.UTC(year, month - 1, day));
}

/** 카드로 넘어가는 주소다. 글은 싣지 않고 번호만 싣는다. 카드에 실을 수 없는 글이거나 카드로 잇지 않는 때이면 null 이다. */
export function cardHref(locale: NewyearGreetingsLocale, { id, card, text }: GreetingLine, time: GreetingTime): string | null {
  if (!time.card || card === null || cardTextOf(locale, text) === null) return null;
  return `${newyearCardPath(locale)}${lineHash(card, id)}`;
}

/** 열자마자 보낼 수 있는 글 한 편이다. 채운 단추는 쪽에서 여기 하나뿐이다. */
function Hero({ locale, copy, time }: { locale: NewyearGreetingsLocale; copy: GreetingsCopy; time: GreetingTime }): JSX.Element {
  const line = heroLine(copy.hero, time.season);
  const href = cardHref(locale, line, time);
  return (
    <div className="flex min-w-0 flex-col">
      <h1 className={`${KR_DISPLAY} pt-3 pb-3 text-center min-[1100px]:text-left`}>{copy.heading}</h1>
      <div className={`${patchClass("kr-yeonchija")} grow px-4! pt-4! ${href === null ? "pb-4!" : "pb-2!"} outline-2 outline-(--kr-seam-line)`} data-ux-key={key("hero")}>
        <div className="bg-(--kr-saemosi) px-5 py-4 dark:bg-(--kr-ottchil)">
          <p id={line.id} className={KR_LETTER} style={LETTER_LINES}>
            {/* 문장 끝에서 줄이 바뀌게 한다. `block` 은 손으로 골라 복사할 때 줄바꿈이 들어가 쓰지 않는다. */}
            {line.text.split(/(?<=[.?!]) /).map((sentence, index) => (
              <Fragment key={sentence}>
                {index === 0 ? null : " "}
                <span className="inline-block">{sentence}</span>
              </Fragment>
            ))}
          </p>
        </div>
        <p className={`${KR_LABEL} mt-2`}>{time.season === "off" ? copy.ui.eldersOff : copy.ui.elders}</p>
        <CopyLine lineId={line.id} label={copy.ui.heroCopy} uxKey={key("hero.copy")} className={`${KR_PRIMARY_BUTTON} mt-2`} />
        <CopyFailed lineId={line.id} />
        <div className="mt-1 flex flex-wrap gap-x-5 empty:hidden">
          {href === null ? null : (
            <Link href={href} prefetch={false} aria-describedby={line.id} data-ux-key={key("hero.card")} className={TEXT_LINK}>
              {copy.ui.heroCard}
            </Link>
          )}
          <CopiedNext lineId={line.id} />
        </div>
      </div>
    </div>
  );
}

/**
 * 앵커 링크라 스크립트 없이도 그 구획으로 간다.
 * 맨 `a` 로 두면 라우터가 모르는 방문 기록이 생겨, 연하장에 갔다가 뒤로 와도 화면이 연하장에 머문다. 그래서 `Link` 를 쓴다.
 */
function Who({ copy }: { copy: GreetingsCopy }): JSX.Element {
  return (
    <nav id={WHO_ID} aria-labelledby={`${WHO_ID}-title`} className="flex min-w-0 scroll-mt-2 flex-col">
      <h2 id={`${WHO_ID}-title`} className={`${KR_HEADLINE} px-1 pt-5 pb-3 min-[1100px]:px-0`}>
        {copy.ui.who}
      </h2>
      <ul className="grid grow grid-cols-12 gap-0.5 bg-(--kr-seam-line) outline-2 outline-(--kr-seam-line)">
        {copy.groups.map(({ id, tile }) => {
          const { span, tone } = TILE_LOOK[id] ?? { span: "col-span-4", tone: "kr-saemosi" as const };
          return (
            <li key={id} className={`${span} grid min-w-0`}>
              <Link
                href={`#${id}`}
                prefetch={false}
                data-ux-key={key(`who.${id}`)}
                className={`${patchClass(tone)} ${KR_LABEL} flex! min-h-14 items-center justify-center px-1! py-3! text-center`}
              >
                {tile}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** `again` 은 받는 사람을 다시 고르는 링크의 이름이다. 보낼 글이 없는 구획에서는 null 이다. */
export function Section({ group, lead, again, children }: { group: { id: string; title: ReactNode }; lead?: string; again: string | null; children: ReactNode }): JSX.Element {
  const titleId = `${group.id}-title`;
  return (
    <KrPiece id={group.id} labelledBy={titleId} className={`${WIDE} scroll-mt-2`}>
      <h2 id={titleId} className={KR_HEADLINE}>
        {group.title}
      </h2>
      {lead === undefined ? null : <p className={`${KR_BODY} mt-2`}>{lead}</p>}
      {children}
      {again === null ? null : (
        <Link href={`#${WHO_ID}`} prefetch={false} data-ux-key={key(`${group.id}.again`)} className={`${TEXT_LINK} w-full border-t border-(--kr-seam-line)`}>
          {again}
        </Link>
      )}
    </KrPiece>
  );
}

/** 글 사이는 가는 선으로만 나눈다. `next` 가 거짓이면 복사한 뒤에 다른 화면을 권하지 않는다. */
function Lines({ locale, copy: { ui }, time, lines, next }: { locale: NewyearGreetingsLocale; copy: GreetingsCopy; time: GreetingTime; lines: readonly GreetingLine[]; next: boolean }): JSX.Element {
  return (
    <ul className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
      {linesInSeason(lines, time.season).map((line) => {
        const href = cardHref(locale, line, time);
        return (
          <li key={line.id} data-ux-key={key(line.id)} className="flex min-w-0 flex-col border-t border-(--kr-seam-line) pt-4 pb-1">
            <h3 className={`${KR_LABEL} flex flex-wrap items-center gap-x-2 font-bold!`}>
              {line.who}
              {showsDecember(time.season) && line.when === "jan" ? (
                <span className={`${KR_CAPTION} border border-(--kr-text-muted) px-1.5 font-normal`}>{ui.fromJan}</span>
              ) : null}
            </h3>
            <p id={line.id} className={`${KR_BODY} mt-1 grow text-[17px]! leading-[28px]!`}>
              {line.text}
            </p>
            {line.text.includes("○") ? <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{ui.nameFirst}</p> : null}
            <CopyFailed lineId={line.id} />
            <div className="flex flex-wrap gap-x-2">
              {/* 「복사했어요」로 바뀌어도 옆 링크가 밀리지 않게 폭을 잡아 둔다. */}
              <CopyLine lineId={line.id} label={ui.copy} uxKey={key(`${line.id}.copy`)} className={`${TEXT_LINK} min-w-20`} />
              {href === null ? null : (
                <Link href={href} prefetch={false} aria-describedby={line.id} data-ux-key={key(`${line.id}.card`)} className={`${TEXT_LINK} mr-3`}>
                  {ui.card}
                </Link>
              )}
              {next ? <CopiedNext lineId={line.id} /> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Words({ copy: { words } }: { copy: GreetingsCopy }): JSX.Element {
  return (
    <KrPiece tone="jjok" className={WIDE}>
      <h2 className={KR_HEADLINE}>{words.title}</h2>
      <div data-ux-key={key("words")} className="mt-3 grid gap-y-4 min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {words.items.map(({ word, hanja, text }) => (
          <div key={word}>
            <h3 className={KR_BRAND}>
              {word} <span className={KR_LABEL}>{hanja}</span>
            </h3>
            <p className={`${KR_BODY} mt-1`}>{text}</p>
          </div>
        ))}
      </div>
      <Outside href={words.source.url}>{words.source.label}</Outside>
    </KrPiece>
  );
}

/** 좁은 화면에서 표가 넘치지 않게 한 벌씩 세로로 쌓는다. */
function Swaps({ copy: { swaps } }: { copy: GreetingsCopy }): JSX.Element {
  const { columns } = swaps;
  return (
    <KrPiece className={WIDE}>
      <h2 className={KR_HEADLINE}>{swaps.title}</h2>
      <ul data-ux-key={key("swaps")} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {swaps.items.map(({ from, to, why }) => (
          <li key={from} className="border-t border-(--kr-seam-line) py-4">
            <dl>
              <dt className={`${KR_CAPTION} text-(--kr-text-muted)`}>{columns.from}</dt>
              <dd className={KR_BODY}>{from}</dd>
              <dt className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{columns.to}</dt>
              <dd className={`${KR_BODY} font-bold`}>{to}</dd>
              <dt className="sr-only">{columns.why}</dt>
              <dd className={`${KR_LABEL} mt-2`}>{why}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

export function More({ locale, title, time }: { locale: NewyearGreetingsLocale; title: string; time: GreetingTime }): JSX.Element {
  return (
    <KrPiece className={WIDE}>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <ul className="mt-2">
        {greetingsMoreLinks(locale, time.season).map(({ key: name, href, label }) => (
          <li key={name} className="border-t border-(--kr-seam-line)">
            <Link
              href={href}
              prefetch={false}
              data-ux-key={key(`to_${name}`)}
              className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}
            >
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

export function Sources({ sources }: { sources: GreetingsCopy["sources"] }): JSX.Element {
  return (
    <KrPiece className={WIDE}>
      <h2 className={KR_BRAND}>{sources.title}</h2>
      <ul data-ux-key={key("sources")} className="mt-1">
        {sources.items.map(({ label, url }) => (
          <li key={url}>
            <Outside href={url}>{label}</Outside>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={TEXT_LINK}>
      {children}
    </a>
  );
}

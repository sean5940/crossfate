/** 환갑·칠순·팔순 쪽의 본문이다(`/hwangap`). 답과 표와 글은 모두 서버가 그려 스크립트 없이도 읽힌다. 날짜 찾기와 복사만 브라우저가 맡는다. */
import type { JSX, ReactNode } from "react";

import type { FeastId } from "@crossfate/engines/birth-year/korean-life";

import { TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { BirthYearFrame } from "@/components/birth-year/BirthYearFrame";
import { CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { Link } from "@/components/ui/Link";
import { Patch, patchClass, type PatchTone } from "@/components/ui/Patch";
import { HWANGAP_COPY, type MessageGroup } from "@/content/hwangap";
import { fmt } from "@/i18n/format";
import type { HwangapLocale } from "@/i18n/hwangap-locales";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH, YEAR_INFO_YEARS, yearInfoPath } from "@/lib/birth-year/years";
import { HWANGAP_PATH, HWANGAP_TOOL_ID, HWANGAP_WHO_ID, hwangapKey as key } from "@/lib/hwangap/paths";
import type { FeastNames } from "@/lib/hwangap/words";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { hwangapView, type HwangapView } from "@/server/hwangap/view";
import { NEWYEAR_GREETINGS_PATH } from "@/server/newyear/paths";

import { FeastTool } from "./FeastTool";
import { Marked, plainText } from "./Marked";

const WIDE = "min-[1100px]:max-w-[936px]";
const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;
const HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 align-bottom font-bold`;
const CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-1 py-2`;
const HERE = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";

/** 조각보처럼 폭이 다른 칸이다. 글자를 키우면 한 줄에 하나씩 내려가게 폭을 글자 크기로 잡는다. */
const TILE_LOOK: Readonly<Record<string, { basis: string; tone: PatchTone }>> = {
  "to-parents": { basis: "basis-[6em] grow-3", tone: "kr-yeonchija" },
  "to-inlaws": { basis: "basis-[7em] grow-4", tone: "kr-saemosi" },
  "to-aunt": { basis: "basis-[9em] grow-5", tone: "kr-yeonjjok" },
  "to-teacher": { basis: "basis-[6em] grow-3", tone: "kr-yeonssuk" },
  "to-spouse": { basis: "basis-[7em] grow-4", tone: "kr-yeonjjok" },
  "to-anyone": { basis: "basis-[7em] grow-3", tone: "kr-saemosi" },
};

const isoOf = ({ year, month, day }: HwangapView["clock"]["today"]): string =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export function HwangapPage({ locale, now }: { locale: HwangapLocale; now: Date }): JSX.Element {
  const copy = HWANGAP_COPY;
  const view = hwangapView(now);
  const { lines } = copy;
  const names = Object.fromEntries(copy.names.items.map(({ id, name, word }) => [id, { name, word }])) as Record<FeastId, FeastNames[FeastId]>;
  return (
    <BirthYearFrame locale={locale} path={HWANGAP_PATH}>
      <CopyBoard words={{ copied: lines.copied, failed: lines.copyFailed }}>
        <div data-cf-body="" className={`${WIDE} grid grid-cols-[minmax(0,1fr)] gap-10`}>
          <Hero view={view} />
          <Decade locale={locale} view={view} />
          <KrPiece tone="jjok" id={HWANGAP_TOOL_ID} labelledBy={`${HWANGAP_TOOL_ID}-title`} className="scroll-mt-2 print:hidden">
            <h2 id={`${HWANGAP_TOOL_ID}-title`} className={KR_HEADLINE}>
              {copy.tool.title}
            </h2>
            <p className={`${KR_BODY} mt-2`}>{copy.tool.lead}</p>
            <FeastTool
              words={{ tool: copy.tool, family: copy.family, names }}
              today={isoOf(view.clock.today)}
              leap={
                <>
                  {copy.tool.leap}{" "}
                  <Link href={publicPath(locale, LUNAR_PATH)} prefetch={false} data-ux-key={key("to_lunar_leap")} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4">
                    {copy.tool.leapLink}
                  </Link>
                </>
              }
            />
          </KrPiece>
          <div className="grid gap-0.5">
            <Who />
            {lines.groups.map((group) => (
              <Lines key={group.id} group={group} again />
            ))}
            <Envelope />
            {view.party.map((group) => (
              <Lines key={group.id} group={group} />
            ))}
          </div>
          <KrFaq title={copy.faq.title} items={view.faq} uxKey={key("faq")} />
          <Names view={view} />
          <More locale={locale} view={view} />
        </div>
      </CopyBoard>
    </BirthYearFrame>
  );
}

/**
 * 첫 화면이다. 세 이름의 태어난 해가 쿠키 안내가 떠도 다 보인다.
 * 쪽 안으로 가는 링크는 모두 `a` 로 둔다. `next/link` 는 화면만 옮기고 키보드 초점을 두고 간다.
 */
function Hero({ view: { hero } }: { view: HwangapView }): JSX.Element {
  const copy = HWANGAP_COPY.hero;
  return (
    <div data-ux-key={key("hero")} className="grid gap-0.5 bg-(--kr-seam-line) outline-2 outline-(--kr-seam-line)">
      <div className="flex flex-wrap gap-0.5">
        {hero.feasts.map(({ id, name, born, ages }, index) => (
          <Patch
            key={id}
            tone={index === 0 ? "kr-chija" : index === 1 ? "kr-yeonjjok" : "kr-yeonssuk"}
            weave
            className={`px-4! py-3! ${index === 0 ? "grow-4 basis-full min-[600px]:basis-[12em]" : index === 1 ? "grow-3 basis-[9em]" : "grow-2 basis-[9em]"}`}
          >
            {index === 0 ? <h1 className={`${KR_BRAND} mb-1.5`}>{HWANGAP_COPY.heading}</h1> : null}
            <p className={KR_LABEL}>{name}</p>
            <p className={`${KR_HEADLINE} tabular-nums`}>{born}</p>
            <p className={KR_CAPTION}>{ages}</p>
          </Patch>
        ))}
      </div>
      <Patch tone="kr-saemosi" className="px-4! py-3!">
        <p className={KR_LABEL}>
          {hero.same} {hero.differ}
        </p>
        <p className={`${KR_LABEL} mt-1.5`}>{hero.otherYear}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 print:hidden">
          <a href={`#${HWANGAP_TOOL_ID}`} data-ui="button-primary" data-ux-key={key("hero.to_tool")} className={`${KR_PRIMARY_BUTTON} w-auto! grow basis-[10em] min-[600px]:max-w-[320px]`}>
            {copy.toTool}
          </a>
          <a href={`#${HWANGAP_WHO_ID}`} data-ux-key={key("hero.to_lines")} className={TEXT_LINK}>
            {copy.toLines}
          </a>
        </div>
      </Patch>
    </div>
  );
}

function Decade({ locale, view: { table, year } }: { locale: HwangapLocale; view: HwangapView }): JSX.Element {
  const { decade } = HWANGAP_COPY;
  return (
    <section aria-labelledby="hwangap-decade">
      <h2 id="hwangap-decade" className={KR_HEADLINE}>
        {decade.title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{decade.note}</p>
      <table data-ux-key={key("decade")} className={`${TABLE_CLASS} mt-3 max-w-[640px]`}>
        <thead>
          <tr>
            {table.columns.map((name) => (
              <th key={name} scope="col" className={HEAD}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.year} className={`break-inside-avoid ${row.year === year ? HERE : ""}`}>
              <th scope="row" className={`${CELL} font-bold!`}>
                {YEAR_INFO_YEARS.includes(row.year) ? (
                  <Link href={publicPath(locale, yearInfoPath(row.year))} prefetch={false} data-ux-key={key("to_year")} className="flex min-h-11 items-center justify-center underline decoration-1 underline-offset-4">
                    {row.year}
                  </Link>
                ) : (
                  row.year
                )}
              </th>
              {row.cells.map(({ id, born, full }) => (
                <td key={id} className={CELL}>
                  <span className="block">{born}</span>
                  {full === null ? null : <span className={`${KR_CAPTION} block`}>{fmt(decade.full, { year: full })}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Who(): JSX.Element {
  const { lines } = HWANGAP_COPY;
  return (
    <nav id={HWANGAP_WHO_ID} aria-labelledby={`${HWANGAP_WHO_ID}-title`} className="scroll-mt-2 print:hidden">
      <h2 id={`${HWANGAP_WHO_ID}-title`} className={KR_HEADLINE}>
        {lines.title}
      </h2>
      <p className={`${KR_BODY} mt-2 mb-3`}>{lines.note}</p>
      <ul className="flex flex-wrap gap-0.5 bg-(--kr-seam-line) text-[15px] outline-2 outline-(--kr-seam-line)">
        {lines.tiles.map(({ id, tile }) => {
          const { basis, tone } = TILE_LOOK[id] ?? { basis: "basis-[7em] grow", tone: "kr-saemosi" as const };
          return (
            <li key={id} className={`${basis} grid min-w-0`}>
              <a href={`#${id}-line`} data-ux-key={key(`who.${id}`)} className={`${patchClass(tone)} ${KR_LABEL} flex! min-h-14 items-center justify-center px-2! py-3! text-center`}>
                {tile}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Lines({ group: { id, title, count, lines }, again = false }: { group: MessageGroup; again?: boolean }): JSX.Element {
  const copy = HWANGAP_COPY.lines;
  return (
    <KrPiece id={id} labelledBy={`${id}-title`} className="scroll-mt-2 print:break-inside-avoid">
      <h2 id={`${id}-title`} className={KR_HEADLINE}>
        {title}
      </h2>
      <ul className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {lines.map((line) => (
          <li key={line.id} id={`${line.id}-line`} data-ux-key={key(line.id)} className="flex min-w-0 scroll-mt-2 flex-col border-t border-(--kr-seam-line) pt-4 pb-1">
            <h3 className={`${KR_LABEL} font-bold!`}>{line.who}</h3>
            <p id={line.id} className={`${KR_BODY} mt-1 grow text-[17px]! leading-[28px]!`}>
              <Marked text={line.text} />
            </p>
            {line.ask === undefined ? null : <p className={`${KR_CAPTION} mt-1`}>{line.ask}</p>}
            {count === undefined ? null : <p className={`${KR_CAPTION} mt-1`}>{fmt(count, { count: plainText(line.text).replace(/\s/g, "").length })}</p>}
            <CopyFailed lineId={line.id} />
            <div className="print:hidden">
              <CopyLine lineId={line.id} label={copy.copy} uxKey={key(`${line.id}.copy`)} className={TEXT_LINK} />
            </div>
          </li>
        ))}
      </ul>
      {again ? (
        <a href={`#${HWANGAP_WHO_ID}`} data-ux-key={key(`${id}.again`)} className={`${TEXT_LINK} w-full border-t border-(--kr-seam-line) print:hidden`}>
          {copy.again}
        </a>
      ) : null}
    </KrPiece>
  );
}

function Envelope(): JSX.Element {
  const { envelope } = HWANGAP_COPY;
  return (
    <KrPiece tone="ssuk" className="print:break-inside-avoid">
      <h2 className={KR_HEADLINE}>{envelope.title}</h2>
      <dl data-ux-key={key("envelope")} className="mt-3 border-t border-(--kr-seam-line)">
        {envelope.items.map(({ word, when, hanja }) => (
          <div key={word} className="flex flex-wrap items-baseline gap-x-2 border-b border-(--kr-seam-line) py-2.5">
            <dt className={`${KR_BRAND} min-w-[5em]`}>{word}</dt>
            <dd className={KR_LABEL}>
              <span className="mr-2 text-[16px]">{hanja}</span> {when}
            </dd>
          </div>
        ))}
      </dl>
      <p className={`${KR_BODY} mt-3`}>{envelope.note}</p>
      <p className={`${KR_LABEL} mt-2`}>{envelope.own}</p>
      <Outside href={envelope.source.url}>{envelope.source.label}</Outside>
    </KrPiece>
  );
}

function Names({ view }: { view: HwangapView }): JSX.Element {
  const { names } = HWANGAP_COPY;
  return (
    <section aria-labelledby="hwangap-names" className="print:break-before-page">
      <h2 id="hwangap-names" className={KR_HEADLINE}>
        {names.title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{fmt(names.note, { year: view.year })}</p>
      <ul data-ux-key={key("names")} className="mt-3 border-t-2 border-(--kr-text)">
        {view.names.map(({ id, name, hanja, age, born, full, note }) => (
          <li key={id} className="flex flex-wrap items-baseline gap-x-3 break-inside-avoid border-b border-(--kr-seam-line) py-3 text-[15px]">
            <h3 className={`${KR_BRAND} min-w-[4.2em]`}>
              {name} <span className={KR_CAPTION}>{hanja}</span>
            </h3>
            <div className="min-w-[7.4em] flex-1 basis-[7.4em]">
              <p className={KR_LABEL}>{fmt(names.age, { age })}</p>
              {note === "" ? null : <p className={KR_CAPTION}>{note}</p>}
            </div>
            <div className="min-w-[7.4em] flex-1 basis-[7.4em]">
              <p className={`${KR_LABEL} font-bold! tabular-nums`}>{fmt(HWANGAP_COPY.hero.born, { year: born })}</p>
              {full === null ? null : <p className={KR_CAPTION}>{full}</p>}
            </div>
          </li>
        ))}
      </ul>
      <dl data-ux-key={key("stories")} className="mt-6 grid gap-4 min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
        {names.stories.map(({ name, text }) => (
          <div key={name} className="break-inside-avoid">
            <dt className={KR_BRAND}>{name}</dt>
            <dd className={`${KR_BODY} mt-1`}>{text}</dd>
          </div>
        ))}
      </dl>
      <h3 className={`${KR_BRAND} mt-8`}>{names.young.title}</h3>
      <dl data-ux-key={key("young")} className="mt-2 border-t border-(--kr-seam-line)">
        {names.young.items.map(({ name, age, text }) => (
          <div key={name} className="flex flex-wrap items-baseline gap-x-4 border-b border-(--kr-seam-line) py-2.5 text-[15px]">
            <dt className={`${KR_LABEL} min-w-[8em] font-bold!`}>
              {name} <span className="font-medium">{age}</span>
            </dt>
            <dd className={`${KR_LABEL} flex-1 basis-[12em]`}>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function More({ locale, view: { year } }: { locale: HwangapLocale; view: HwangapView }): JSX.Element {
  const { more, sources } = HWANGAP_COPY;
  const links = [
    { key: "lunar", href: LUNAR_PATH, label: more.lunar },
    { key: "age", href: AGE_PATH, label: more.age },
    ...(YEAR_INFO_YEARS.includes(year) ? [{ key: "year_info", href: yearInfoPath(year), label: fmt(more.year, { year }) }] : []),
    { key: "greetings", href: NEWYEAR_GREETINGS_PATH, label: more.greetings },
  ];
  return (
    <div className="grid gap-8 print:hidden">
      <nav aria-labelledby="hwangap-more">
        <h2 id="hwangap-more" className={`${KR_BRAND} mb-3`}>
          {more.title}
        </h2>
        <ul className="border-t border-(--kr-seam-line)">
          {links.map(({ key: name, href, label }) => (
            <li key={name} className="border-b border-(--kr-seam-line)">
              <Link href={publicPath(locale, href)} prefetch={false} data-ux-key={key(`to_${name}`)} className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}>
                {label}
                <KrIcon name="next" size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section aria-labelledby="hwangap-sources">
        <h2 id="hwangap-sources" className={KR_BRAND}>
          {sources.title}
        </h2>
        <p className={`${KR_LABEL} mt-1`}>{sources.basis}</p>
        <ul data-ux-key={key("sources")} className="mt-1">
          {sources.items.map(({ label, url }) => (
            <li key={url}>
              <Outside href={url}>{label}</Outside>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener" className={TEXT_LINK}>
      {children}
    </a>
  );
}

/** 한국어로 서로 뭐라고 부르나를 보이는 쪽이다(`/what-to-call`). 서버가 모두 그리고 복사 단추만 브라우저 코드를 쓴다. */
import type { JSX, ReactNode } from "react";

import { CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { sourceUrls, whatToCallCopy, type CalledName, type CopyPhrase, type WhatToCallCopy } from "@/content/what-to-call";
import { publicPath } from "@/i18n/public-path";
import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";
import { WHAT_TO_CALL_PATH, whatToCallKey as key } from "@/lib/what-to-call/paths";

import { CALL_CELL, CALL_HEAD, CALL_TABLE, CallTables } from "./CallTables";
import { CallText } from "./CallText";
import { callFontClass, hangulFont } from "./fonts";

interface Part {
  locale: WhatToCallLocale;
  copy: WhatToCallCopy;
}

export function WhatToCallPage({ locale }: { locale: WhatToCallLocale }): JSX.Element {
  const copy = whatToCallCopy(locale);
  const part = { locale, copy };
  return (
    <PageFrame
      locale={locale}
      pathname={publicPath(locale, WHAT_TO_CALL_PATH)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} data-ux-key={key("home_link")} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-10 ${callFontClass(locale) ?? ""}`}>
        <div>
          <h1 data-ux-key={key("page_title")} className={`${KR_HEADLINE} mb-2 text-balance min-[840px]:mb-4 min-[600px]:text-[32px] min-[600px]:leading-[40px]`}>
            {copy.heading}
          </h1>
          <CallTables locale={locale} copy={copy} />
        </div>
        <Phrases {...part} />
        <AhOrYa {...part} />
        <Younger {...part} />
        <Years {...part} />
        <Parents {...part} />
        <Questions {...part} />
        <Sources {...part} />
      </div>
    </PageFrame>
  );
}

function Section({ id, locale, title, children }: { id: string; locale: WhatToCallLocale; title: string; children: ReactNode }): JSX.Element {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="min-w-0 scroll-mt-4">
      <h2 id={`${id}-title`} className={`${KR_HEADLINE} mb-3 text-balance`}>
        <CallText text={title} locale={locale} />
      </h2>
      {children}
    </section>
  );
}

function Text({ locale, children }: { locale: WhatToCallLocale; children: string }): JSX.Element {
  return (
    <p className={`${KR_BODY} max-w-[640px]`}>
      <CallText text={children} locale={locale} />
    </p>
  );
}

const lineId = (at: number): string => `say-${at + 1}`;

/** 한국말의 소리를 로마자로 적는 언어다. 일본어는 가나로, 태국어는 태국 글자로 적는다. */
const ROMANIZED: ReadonlySet<WhatToCallLocale> = new Set(["en", "zh-hant"]);
/** 괄호를 전각으로 적는 언어다. */
const WIDE_BRACKETS: ReadonlySet<WhatToCallLocale> = new Set(["ja", "zh-hant"]);

/** 첫 문장은 크게 놓고, 네 낱말을 묻는 네 줄은 한 조각에 붙이고, 나머지 셋을 또 한 조각에 둔다. */
function Phrases({ locale, copy: { copy } }: Part): JSX.Element {
  const [first, ...rest] = copy.lines;
  if (first === undefined) throw new Error("복사할 한국말이 없다");
  const row = (line: CopyPhrase, at: number): JSX.Element => <Phrase key={line.ko} locale={locale} line={line} at={at} label={copy.button} />;
  return (
    <Section id="copy" locale={locale} title={copy.title}>
      <CopyBoard words={{ copied: copy.copied, failed: copy.failed }}>
        <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[1100px]:grid-rows-[auto_1fr]">
          <Patch tone="kr-yeonchija">
            <p id={lineId(0)} lang="ko" className={`${KR_HEADLINE} ${hangulFont(locale)} [word-break:keep-all]`}>
              {first.ko}
            </p>
            <Said line={first} locale={locale} />
            <CopyLine lineId={lineId(0)} label={copy.button} uxKey={key("copy_1")} className={`${KR_PRIMARY_BUTTON} mt-3 print:hidden`} />
            <CopyFailed lineId={lineId(0)} />
          </Patch>
          <Patch tone="kr-saemosi" weave className="py-1! min-[1100px]:row-span-2">
            <ul>{rest.slice(0, 4).map((line, at) => row(line, at + 1))}</ul>
          </Patch>
          <Patch tone="kr-yeonssuk" weave className="py-1!">
            <ul>{rest.slice(4).map((line, at) => row(line, at + 5))}</ul>
          </Patch>
        </PatchGrid>
      </CopyBoard>
    </Section>
  );
}

function Said({ locale, line: { sound, meaning, note } }: { locale: WhatToCallLocale; line: CopyPhrase }): JSX.Element {
  return (
    <>
      <p lang={ROMANIZED.has(locale) ? "ko-Latn" : undefined} className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>
        <CallText text={sound} locale={locale} />
      </p>
      <p className={`${KR_BODY} font-medium`}>
        <CallText text={meaning} locale={locale} />
      </p>
      {note === undefined ? null : (
        <p className={`${KR_LABEL} mt-1`}>
          <CallText text={note} locale={locale} />
        </p>
      )}
    </>
  );
}

function Phrase({ locale, line, at, label }: { locale: WhatToCallLocale; line: CopyPhrase; at: number; label: string }): JSX.Element {
  return (
    <li className="break-inside-avoid border-t border-(--kr-seam-line) py-4 first:border-t-0 dark:border-(--kr-ink-muted)">
      <div className="flex items-start justify-between gap-3">
        <p id={lineId(at)} lang="ko" className={`${KR_BRAND} ${hangulFont(locale)} min-w-0 pt-2.5 [word-break:keep-all]`}>
          {line.ko}
        </p>
        <CopyLine lineId={lineId(at)} label={label} uxKey={key(`copy_${at + 1}`)} className={`${KR_SECONDARY_BUTTON} w-auto! shrink-0 px-4! print:hidden`} />
      </div>
      <Said line={line} locale={locale} />
      <CopyFailed lineId={lineId(at)} />
    </li>
  );
}

function AhOrYa({ locale, copy: { ahOrYa } }: Part): JSX.Element {
  const { title, body, takesA, takesYa, korean, yours, koreanNames, yourNames, spelling } = ahOrYa;
  return (
    <Section id="ah-or-ya" locale={locale} title={title}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[1100px]:gap-8">
        <div className="grid content-start gap-3">
          {body.map((text) => (
            <Text key={text} locale={locale}>
              {text}
            </Text>
          ))}
          {spelling === undefined ? null : <Text locale={locale}>{spelling}</Text>}
        </div>
        <table data-ux-key={key("names_table")} aria-labelledby="ah-or-ya-title" className={`${CALL_TABLE} self-start`}>
          <thead>
            <tr>
              {[takesA, takesYa].map((head, at) => (
                <th key={head} scope="col" className={`${CALL_HEAD} py-1.5! ${at === 0 ? "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)" : "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)"}`}>
                  <CallText text={head} locale={locale} />
                </th>
              ))}
            </tr>
          </thead>
          {([[korean, koreanNames], [yours, yourNames]] as const).map(([group, names]) => (
            <tbody key={group} className="break-inside-avoid">
              <tr>
                <th colSpan={2} scope="rowgroup" className={`${CALL_CELL} font-bold!`}>
                  {group}
                </th>
              </tr>
              <tr>
                {(["\uc544", "\uc57c"] as const).map((ending) => (
                  <td key={ending} className={`${CALL_CELL} align-top`}>
                    <ul className="grid gap-1.5 py-1">
                      {names.filter(({ call }) => call.endsWith(ending)).map((name) => (
                        <Called key={name.call} locale={locale} name={name} />
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          ))}
        </table>
      </div>
    </Section>
  );
}

/** 이름의 한글은 본문 400 으로 그린다. 다른 굵기의 핵심 벌에는 「벤」 같은 글자가 없어 나머지 벌을 더 받는다. */
function Called({ locale, name: { name, call, sound, or } }: { locale: WhatToCallLocale; name: CalledName }): JSX.Element {
  const [open, close] = WIDE_BRACKETS.has(locale) ? ["\uff08", "\uff09"] : [" (", ")"];
  const spoken = (at: { call: string; sound: string }): JSX.Element => (
    <span className="inline-block">
      <CallText text={at.call} locale={locale} />
      {open}
      {at.sound.replaceAll("-", "-\u2060")}
      {close}
    </span>
  );
  return (
    <li className="font-normal">
      {name === undefined ? null : <span className="block font-medium">{name}</span>}
      {spoken({ call, sound })}
      {or === undefined ? null : <> or {spoken(or)}</>}
    </li>
  );
}

function Younger({ locale, copy: { younger } }: Part): JSX.Element {
  return (
    <Section id="younger" locale={locale} title={younger.title}>
      <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Patch tone="kr-saemosi" weave>
          <Text locale={locale}>{younger.body}</Text>
        </Patch>
        <Patch tone="kr-yeonssuk" weave>
          <h3 className={KR_BRAND}>{younger.partnerTitle}</h3>
          <div className="mt-2">
            <Text locale={locale}>{younger.partnerBody}</Text>
          </div>
        </Patch>
      </PatchGrid>
    </Section>
  );
}

function Years({ locale, copy: { sameYear, earlyBirthday } }: Part): JSX.Element {
  return (
    <>
      <Section id="same-year" locale={locale} title={sameYear.title}>
        <Text locale={locale}>{sameYear.body}</Text>
      </Section>
      <Section id="early-birthday" locale={locale} title={earlyBirthday.title}>
        <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Patch tone="kr-saemosi" weave>
            <Text locale={locale}>{earlyBirthday.body}</Text>
          </Patch>
          <Patch tone="kr-yeonjjok" weave className="py-2!">
            <ul>
              {earlyBirthday.rows.map((row) => (
                <li key={row} className={`${KR_BODY} border-t border-(--kr-seam-line) py-3 first:border-t-0 dark:border-(--kr-ink-muted)`}>
                  {row}
                </li>
              ))}
            </ul>
          </Patch>
        </PatchGrid>
      </Section>
    </>
  );
}

function Parents({ locale, copy: { parents, relation } }: Part): JSX.Element {
  return (
    <Section id="parents" locale={locale} title={parents.title}>
      <table data-ux-key={key("parents_table")} aria-labelledby="parents-title" className={`${CALL_TABLE} max-w-[720px]`}>
        <colgroup>
          <col className="w-[31%]" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td className={`${CALL_HEAD} bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)`} />
            <th scope="col" className={`${CALL_HEAD} bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)`}>
              {relation.youCall}
            </th>
          </tr>
        </thead>
        <tbody>
          {parents.rows.map(({ who, you }) => (
            <tr key={who} className="break-inside-avoid">
              <th scope="row" className={`${CALL_CELL} font-bold!`}>
                {who}
              </th>
              <td className={CALL_CELL}>
                <CallText text={you} locale={locale} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 grid gap-3">
        {parents.notes.map((note) => (
          <Text key={note} locale={locale}>
            {note}
          </Text>
        ))}
      </div>
    </Section>
  );
}

function Questions({ locale, copy: { qa } }: Part): JSX.Element {
  return (
    <div data-ux-key={key("qa")} className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[1100px]:gap-8">
      {qa.map(({ q, a }, at) => (
        <section key={q} aria-labelledby={`qa-${at + 1}`} className="border-t border-(--kr-seam-line) pt-4 dark:border-(--kr-ink-muted)">
          <h2 id={`qa-${at + 1}`} className={`${KR_BRAND} mb-2`}>
            <CallText text={q} locale={locale} />
          </h2>
          <Text locale={locale}>{a}</Text>
        </section>
      ))}
    </div>
  );
}

function Sources({ locale, copy: { sources } }: Part): JSX.Element {
  const urls = sourceUrls(locale);
  return (
    <section aria-labelledby="sources-title">
      <h2 id="sources-title" className={`${KR_BRAND} mb-2`}>
        {sources.title}
      </h2>
      <Text locale={locale}>{sources.lead}</Text>
      <ul data-ux-key={key("sources")} className="mt-1">
        {sources.items.map((item, at) => (
          <li key={item}>
            <a href={urls[at]} target="_blank" rel="noopener" className={`${KR_LABEL} inline-flex min-h-12 items-center py-1 underline decoration-1 underline-offset-4`}>
              <span>
                <CallText text={item} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

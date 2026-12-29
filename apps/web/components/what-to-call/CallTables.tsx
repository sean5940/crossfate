/** 사이를 고르는 칸과 사이마다의 표다. 라디오와 CSS 로만 바뀌어 자바스크립트 없이 쓸 수 있다. */
import type { JSX, ReactNode } from "react";

import { ELDER_HANGUL, elderWord, type Speaker } from "@crossfate/engines/calling";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import type { CallRow, WhatToCallCopy } from "@/content/what-to-call";
import { publicPath } from "@/i18n/public-path";
import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";
import { KOREAN_NAME_PATH } from "@/lib/korean-name/paths";
import { whatToCallKey as key } from "@/lib/what-to-call/paths";

import { CallText } from "./CallText";
import { hangulFont } from "./fonts";

const RELATIONS = ["close", "work", "met"] as const;
type Relation = (typeof RELATIONS)[number];

/** 다른 사이를 고르면 감춘다. `:has` 를 모르는 브라우저와 인쇄한 종이에는 세 표가 모두 나온다. */
const SHOWN: Readonly<Record<Relation, string>> = {
  close: "group-has-[#call-work:checked]/relation:hidden group-has-[#call-met:checked]/relation:hidden",
  work: "group-has-[#call-close:checked]/relation:hidden group-has-[#call-met:checked]/relation:hidden",
  met: "group-has-[#call-close:checked]/relation:hidden group-has-[#call-work:checked]/relation:hidden",
};

const CHOICE =
  `${KR_LABEL} flex min-h-12 grow cursor-pointer items-center justify-center rounded-[4px] border border-(--kr-text-muted) bg-(--kr-saemosi) px-2 py-1 text-center whitespace-nowrap dark:bg-(--kr-ottchil-raised) ` +
  "has-checked:border-2 has-checked:border-(--kr-ottchil) has-checked:bg-(--kr-yeonchija) has-checked:font-bold " +
  "dark:has-checked:border-(--kr-jagae) dark:has-checked:bg-(--kr-jagae) dark:has-checked:text-(--kr-ottchil) " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";

export const CALL_TABLE = "w-full table-fixed border-collapse text-left [&_:is(td,th)]:border-2 [&_:is(td,th)]:border-(--kr-seam-line)";
const CELL = "bg-(--kr-saemosi) px-1.5 py-0.5 dark:bg-(--kr-ottchil-raised) min-[840px]:px-3 min-[840px]:py-2";
/** 내가 부르는 말은 치자, 상대가 부르는 말은 쪽이다. 공유 그림의 두 켤레와 같은 색이다. */
const MINE = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";
const THEIRS = "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)";
export const CALL_HEAD = `${KR_CAPTION} px-1.5 py-0.5 font-bold min-[840px]:px-3 min-[840px]:py-1.5`;
export const CALL_CELL = `${CELL} ${KR_LABEL}`;
/** 화면에서는 고른 칸이 표의 이름을 말한다. 종이에는 고르는 칸이 없어 이름을 적는다. */
const CAPTION = `${KR_LABEL} sr-only font-bold! print:not-sr-only`;

function CallTable({ locale, relation, name, heads, rows }: { locale: WhatToCallLocale; relation: Relation; name: string; heads: WhatToCallCopy["relation"]; rows: readonly CallRow[] }): JSX.Element {
  return (
    <table data-ux-key={key(`${relation}_table`)} className={CALL_TABLE}>
      <caption className={CAPTION}>{name}</caption>
      <colgroup>
        <col className={relation === "close" ? "w-[88px] min-[840px]:w-[120px]" : "w-[27%]"} />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <td className={`${CALL_HEAD} bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)`} />
          <th scope="col" className={`${CALL_HEAD} ${MINE}`}>
            {heads.youCall}
          </th>
          <th scope="col" className={`${CALL_HEAD} ${THEIRS}`}>
            {heads.theyCall}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.who} className="break-inside-avoid">
            <th scope="row" className={`${CALL_CELL} font-bold!`}>
              {row.who}
            </th>
            {("both" in row ? [row.both] : [row.you, row.they]).map((text, at) => (
              <td key={at} colSpan={"both" in row ? 2 : undefined} className={CALL_CELL}>
                <CallText text={text} locale={locale} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const SPEAKERS: readonly Speaker[] = ["woman", "man"];

/** 네 낱말은 말하는 사람의 성별로 갈린다. */
function ElderWords({ locale, words }: { locale: WhatToCallLocale; words: WhatToCallCopy["close"]["words"] }): JSX.Element {
  const says: Readonly<Record<Speaker, string>> = { woman: words.womanSays, man: words.manSays };
  return (
    <table data-ux-key={key("words_table")} className={CALL_TABLE}>
      <caption className={CAPTION}>{words.caption}</caption>
      <colgroup>
        <col className="w-[122px] min-[840px]:w-[31%]" />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <td className={`${CALL_HEAD} bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)`} />
          {[words.olderWoman, words.olderMan].map((head) => (
            <th key={head} scope="col" className={`${CALL_HEAD} bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)`}>
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SPEAKERS.map((speaker) => (
          <tr key={speaker} className="break-inside-avoid">
            <th scope="row" className={`${CALL_CELL} font-bold!`}>
              {says[speaker]}
            </th>
            {SPEAKERS.map((elder) => {
              const word = elderWord(speaker, elder);
              return (
                <td key={elder} className={CALL_CELL}>
                  <span lang="ko" className={`${KR_BRAND} ${hangulFont(locale)}`}>
                    {ELDER_HANGUL[word]}
                  </span>{" "}
                  {/* 좁은 칸에서는 소리를 통째로 다음 줄로 내린다. */}
                  <span className="inline-block">{words[word]}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Notes({ locale, notes, children }: { locale: WhatToCallLocale; notes: readonly string[]; children?: ReactNode }): JSX.Element {
  return (
    <div className="border-2 border-(--kr-seam-line)">
      <Patch tone="kr-saemosi" weave className="px-4! py-4! min-[840px]:px-5!">
        <ul className="grid max-w-[640px] gap-2">
          {notes.map((note) => (
            <li key={note} className={KR_BODY}>
              <CallText text={note} locale={locale} />
            </li>
          ))}
        </ul>
        {children}
      </Patch>
    </div>
  );
}

export function CallTables({ locale, copy }: { locale: WhatToCallLocale; copy: WhatToCallCopy }): JSX.Element {
  const { relation: words, close } = copy;
  return (
    <div className="group/relation">
      <fieldset data-ux-key={key("relation")} className="min-w-0 max-w-[560px] print:hidden">
        <legend className="sr-only">{words.legend}</legend>
        <div className="flex flex-wrap gap-1.5">
          {RELATIONS.map((relation) => (
            <label key={relation} className={CHOICE}>
              <input type="radio" name="call-relation" id={`call-${relation}`} defaultChecked={relation === "close"} autoComplete="off" className="sr-only" />
              {words[relation]}
            </label>
          ))}
        </div>
      </fieldset>
      {RELATIONS.map((relation) => (
        <div key={relation} data-relation={relation} className={`${SHOWN[relation]} mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-1.5 print:mt-6 print:grid!`}>
          <CallTable locale={locale} relation={relation} name={words[relation]} heads={words} rows={copy[relation].rows} />
          {relation === "close" ? <ElderWords locale={locale} words={close.words} /> : null}
          <Notes locale={locale} notes={copy[relation].notes}>
            {relation === "close" ? (
              <Link href={publicPath(locale, KOREAN_NAME_PATH)} prefetch={false} data-ux-key={key("to_korean_name")} className={`${KR_LABEL} mt-1 inline-flex min-h-12 items-center underline underline-offset-4`}>
                {close.koreanName}
              </Link>
            ) : null}
          </Notes>
        </div>
      ))}
    </div>
  );
}

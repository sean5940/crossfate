/** 종이에 하는 법, 점수가 다른 까닭, 획수표, 자주 묻는 것이다. 서버가 그리고 접지 않는다. */
import type { JSX } from "react";

import { CONSONANTS, jamoStrokes, STROKE_WAYS, VOWELS_BY_STROKES } from "@crossfate/engines/name-match";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { Link } from "@/components/ui/Link";
import { NAME_MATCH_MEMOIRS, nameMatchCopy, STROKE_ANSWER_URL, type NameMatchCopy } from "@/content/name-match";
import { fmt } from "@/i18n/format";
import type { NameMatchLocale } from "@/i18n/name-match-locales";
import { birthMatchHref } from "@/lib/pair-match/href";
import { findPublicPage } from "@/server/seo/public-pages";

import { HeldText } from "./HeldText";
import { nameKey } from "./keys";

const LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`;
const READ = "max-w-[680px]";

/** 설명 글 속 한글에 한국어라고 다는 언어다. 영어와 일본어 화면은 앞서 연 대로 둔다. */
const MARKED: readonly string[] = ["zh-hant", "th"];

/** 설명 글 한 토막이다. 태국어 낱말을 붙들고 글 속 한글과 낱자에 `lang="ko"` 를 단다. */
const Marked = ({ text, locale }: { text: string; locale: NameMatchLocale }): JSX.Element => <HeldText text={text} marked={MARKED.includes(locale)} />;

export function NameMatchGuide({ locale, copy }: { locale: NameMatchLocale; copy: NameMatchCopy["guide"] }): JSX.Element {
  const { how, why, faq } = copy;
  return (
    <div className="mt-12 grid gap-0.5">
      <KrPiece>
        <h2 className={KR_HEADLINE}>{how.title}</h2>
        <ol data-ux-key={nameKey("how")} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
          {how.steps.map((step, at) => (
            <li key={step} className="flex gap-3 border-t border-(--kr-seam-line) py-3">
              <span aria-hidden="true" className={`${KR_BRAND} w-5 shrink-0 text-(--kr-jjok) tabular-nums dark:text-(--kr-jagae)`}>
                {at + 1}
              </span>
              <span className={KR_BODY}>{unbroken(step, locale)}</span>
            </li>
          ))}
        </ol>
      </KrPiece>

      <KrPiece tone="jjok">
        <h2 className={KR_HEADLINE}>{why.title}</h2>
        <p className={`${KR_BODY} ${READ} mt-2`}><Marked text={why.intro} locale={locale} /></p>
        <div data-ux-key={nameKey("why")} className={`${READ} mt-4 space-y-4`}>
          {why.items.map(({ name, text, link }) => (
            <div key={name}>
              <h3 className={`${KR_BODY} font-bold`}><Marked text={name} locale={locale} /></h3>
              <p className={`${KR_BODY} mt-0.5`}><Marked text={text} locale={locale} /></p>
              {link === undefined ? null : (
                <a href={STROKE_ANSWER_URL} rel="noopener" target="_blank" data-ux-key={nameKey("source_strokes")} className={LINK}>
                  {link}
                </a>
              )}
            </div>
          ))}
        </div>
        <p className={`${KR_BODY} ${READ} mt-4`}><Marked text={why.closing} locale={locale} /></p>
      </KrPiece>

      <Chart locale={locale} copy={copy.chart} ways={nameMatchCopy(locale).ways} />

      <KrFaq
        title={faq.title}
        uxKey={nameKey("faq")}
        items={faq.items.map(({ q, a, links }) => ({ q, a: <Marked text={a} locale={locale} />, links: links?.map((label, at) => ({ label, href: NAME_MATCH_MEMOIRS[at]! })) }))}
      />
      <More locale={locale} copy={copy.more} />
    </div>
  );
}

/** 「이·성·몽·춘·룡·향」 처럼 가운뎃점으로 이은 묶음은 뒤에 붙는 부호까지 줄 끝에서 갈리지 않게 한 덩어리로 둔다. 뒤의 세 부호는 번체의 마침표와 쉼표와 모점이다. */
const unbroken = (text: string, locale: NameMatchLocale): JSX.Element[] =>
  text.split(/((?:[가-힣]|\d)(?:·(?:[가-힣]+|\d+)){2,}[.,\u3002\uff0c\u3001]?)/).map((part, at) => (
    <span key={at} className={at % 2 === 1 ? "whitespace-nowrap" : undefined}>
      <Marked text={part} locale={locale} />
    </span>
  ));

const HEAD = `${KR_CAPTION} border-b border-(--kr-seam-line) py-2 text-left font-bold`;
/** 자음표 머리 칸의 폭이다. 영어의 「Consonants」 는 52px 를 넘어 옆 칸의 ㄱ 과 겹친다. */
const headWidth = (locale: NameMatchLocale): string => (locale === "en" ? "w-[80px]" : "w-[52px]");
const CELL = "border-b border-(--kr-seam-line) py-2 text-center tabular-nums";
/** 자음 열넷을 좁은 폭에서도 읽히게 일곱씩 나눈다. */
const HALVES = [CONSONANTS.slice(0, 7), CONSONANTS.slice(7)] as const;

function Chart({ locale, copy, ways }: { locale: NameMatchLocale; copy: NameMatchCopy["guide"]["chart"]; ways: NameMatchCopy["ways"] }): JSX.Element {
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{copy.title}</h2>
      <p className={`${KR_BODY} ${READ} mt-2`}><Marked text={copy.text} locale={locale} /></p>
      <div data-ux-key={nameKey("chart")} className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-5 min-[1100px]:grid-cols-2">
        {HALVES.map((half) => (
          <table key={half[0]} className="w-full table-fixed border-collapse">
            <caption className="sr-only">{copy.consonants}</caption>
            <thead>
              <tr>
                <th scope="col" className={`${HEAD} ${headWidth(locale)}`}>
                  {copy.consonants}
                </th>
                {half.map((one) => (
                  <th key={one} scope="col" lang="ko" className={`${KR_BRAND} border-b-2 border-(--kr-text) py-1 text-center`}>
                    {one}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STROKE_WAYS.map((way) => (
                <tr key={way}>
                  <th scope="row" className={HEAD}>
                    {ways[way]}
                  </th>
                  {half.map((one) => (
                    <td key={one} className={`${KR_LABEL} ${CELL} ${way === "line" ? "font-bold!" : ""}`}>
                      {jamoStrokes(one, way)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <table className="mt-6 w-full max-w-[460px] border-collapse">
        <caption className={`${KR_LABEL} pb-1 text-left`}>
          <span className="font-bold">{copy.vowels}</span> {copy.vowelNote}
        </caption>
        <tbody>
          {VOWELS_BY_STROKES.map(([count, vowels]) => (
            <tr key={count}>
              <th scope="row" className={`${KR_LABEL} w-[52px] border-t border-(--kr-seam-line) py-2 text-left font-bold!`}>
                {fmt(copy.strokes, { count })}
              </th>
              <td lang="ko" className={`${KR_BRAND} border-t border-(--kr-seam-line) py-1 tracking-[0.35em]`}>
                {vowels}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </KrPiece>
  );
}

function More({ locale, copy }: { locale: NameMatchLocale; copy: NameMatchCopy["guide"]["more"] }): JSX.Element {
  const links = [
    { key: "zodiac", href: findPublicPage("zodiac_match_index")?.paths.get(locale) },
    { key: "santong", href: findPublicPage("omikuji")?.paths.get(locale) },
    { key: "birth", href: birthMatchHref(locale) },
  ] as const;
  return (
    <KrPiece tone="ssuk">
      <h2 className={KR_HEADLINE}>{copy.title}</h2>
      <ul className="mt-2">
        {links.map(({ key, href }) =>
          href === undefined ? null : (
            <li key={key} className="border-t border-(--kr-seam-line)">
              <Link href={href} prefetch={false} data-ux-key={nameKey(`to_${key}`)} className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}>
                {copy[key]}
                <KrIcon name="next" size={20} />
              </Link>
            </li>
          ),
        )}
      </ul>
    </KrPiece>
  );
}

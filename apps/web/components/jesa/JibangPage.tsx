/** 지방 쓰는 법(`/jesa/jibang`)이다. 도구가 먼저 오고 글귀 표와 읽는 글은 서버가 그려 스크립트 없이도 보인다. */
import { Fragment, type JSX } from "react";

import { hangulLine, hanjaLine, JIBANG_KINS, JIBANG_PHRASES, type JibangKin } from "@crossfate/engines/jibang";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_READING, KrPiece } from "@/components/newyear/kr-ui";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText, QuestionText } from "@/components/ui/HeadingText";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { jibangCopy, type JibangCopy } from "@/content/jesa/jibang-copy";
import type { JesaFrameCopy, JibangBlock, JibangReading } from "@/content/jesa/jibang-copy/types";
import type { JesaSourceKey } from "@/content/jesa/sources";
import { LOCALE_SETTINGS } from "@/i18n/config";
import { isJesaLocale, type JibangLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { CALENDAR_ORIGIN } from "@/lib/calendar/paths";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { readAloud } from "@/lib/jibang/reading";
import { findPublicPage } from "@/server/seo/public-pages";

import { JIBANG_FONT, krJibang } from "./fonts";
import { JibangDesk } from "./JibangDesk";
import { ANCHOR, Basis, CELL, HEAD_CELL, Items, JesaFrame, More, READ, SendPiece, Sources } from "./parts";

type Page = JibangCopy["page"];

export function JibangPage({ locale }: { locale: JibangLocale }): JSX.Element {
  const path = publicPath(locale, JESA_JIBANG_PATH);
  const { seo, common, tool, page } = jibangCopy(locale);
  const { mixup, first, faq } = page;
  const jumps = (["make", "phrases", "faq"] as const).map((id) => ({ id, label: page.jumps[id] }));
  const phrases = <PhrasesPiece key="phrases" locale={locale} copy={page.phrases} reading={tool.reading} frame={common} />;
  const meanings = <MeaningsPiece key="meanings" locale={locale} copy={page.meanings} frame={common} />;
  return (
    <JesaFrame page="jibang" locale={locale} path={path} title={seo.heading} lead={page.lead} jumps={jumps} copy={common}>
      <div className={`${krJibang.variable} mt-4 grid gap-0.5`}>
        <KrPiece>
          <JibangDesk id="make" className={ANCHOR} pageUrl={`${CALENDAR_ORIGIN}${path}`} copy={tool} locale={locale} />
        </KrPiece>
        {mixup === null ? null : <MixupPiece locale={locale} copy={mixup} frame={common} />}
        {/* 한자를 못 읽는 판은 글자의 뜻을 글귀 표보다 먼저 본다. */}
        {tool.reading.clan === null ? [phrases, meanings] : [meanings, phrases]}
        {first === null ? null : <FirstPiece locale={locale} copy={first} frame={common} />}
        <div className="grid gap-0.5 min-[1100px]:grid-cols-2">
          <BlockPiece locale={locale} copy={page.write} frame={common} />
          <BlockPiece locale={locale} copy={page.place} frame={common} />
        </div>
        <BlockPiece locale={locale} copy={page.photo} frame={common} tone="jjok" />
        <KrPiece>
          <h2 id="faq" className={`${KR_HEADLINE} ${ANCHOR}`}>
            {faq.title}
          </h2>
          <Basis copy={common} locale={locale}>{faq.basis}</Basis>
          <div className="mt-4 grid gap-x-10 gap-y-5 min-[1100px]:grid-cols-2">
            {faq.items.map(({ q, a }) => (
              <div key={q} className="border-t border-(--kr-seam-line) pt-4">
                <h3 className={KR_BRAND}><QuestionText text={q} locale={locale} /></h3>
                <p className={`${KR_BODY} ${READ} mt-1`}>
                  <HangulText text={a} locale={locale} />
                </p>
              </div>
            ))}
          </div>
        </KrPiece>
        <SendPiece page="jibang" path={path} text={seo.shareTitle} copy={common} locale={locale} />
        <More
          page="jibang"
          copy={common}
          links={[
            ...(isJesaLocale(locale)
              ? [
                  { key: "sang", label: JESA_ENTRY[locale].seeSang, href: publicPath(locale, JESA_SANG_PATH) },
                  { key: "order", label: JESA_ENTRY[locale].seeOrder, href: publicPath(locale, JESA_PATH) },
                  { key: "49jae", label: JESA_ENTRY[locale].see49jae, href: publicPath(locale, JESA_49JAE_PATH) },
                ]
              : []),
            { key: "lunar", label: common.toLunar, href: findPublicPage("lunar")?.paths.get(locale) },
          ]}
        />
        <Sources page="jibang" locale={locale} keys={Object.keys(page.sourceNames) as JesaSourceKey[]} names={page.sourceNames} copy={common} />
      </div>
    </JesaFrame>
  );
}

function BlockPiece({ locale, copy, frame, tone }: { locale: JibangLocale; copy: JibangBlock; frame: JesaFrameCopy; tone?: "jjok" }): JSX.Element {
  return (
    <KrPiece {...(tone === undefined ? {} : { tone })}>
      <h2 className={KR_HEADLINE}><HeadingText text={copy.title} locale={locale} /></h2>
      <Basis copy={frame} locale={locale}>{copy.basis}</Basis>
      <Items items={copy.items} className="mt-3" locale={locale} />
    </KrPiece>
  );
}

/** 틀리기 쉬운 두 글자를 나란히 크게 보인다. 쓰는 글자만 굵은 테두리를 두른다. */
function MixupPiece({ locale, copy, frame }: { locale: JibangLocale; copy: NonNullable<Page["mixup"]>; frame: JesaFrameCopy }): JSX.Element {
  return (
    <KrPiece tone="jjok">
      <h2 className={KR_HEADLINE}><HeadingText text={copy.title} locale={locale} /></h2>
      <Basis copy={frame} locale={locale}>{copy.basis}</Basis>
      <Items items={copy.items} className="mt-3" locale={locale} />
      <div className="mt-5 grid gap-x-10 gap-y-6 min-[700px]:grid-cols-2">
        {copy.pairs.map(({ right, rightNote, wrong, wrongNote }) => (
          <div key={right} className="grid grid-cols-2 gap-4">
            {[
              { char: right, note: rightNote, label: copy.use, look: "border-2 border-(--kr-text) font-medium" },
              { char: wrong, note: wrongNote, label: copy.avoid, look: "border border-dashed border-(--kr-text-muted)" },
            ].map(({ char, note, label, look }) => (
              <div key={char}>
                <p className={`${KR_CAPTION} font-bold`}>{label}</p>
                <p lang="ko-Hani" className={`${JIBANG_FONT} ${look} mt-1 flex size-20 items-center justify-center text-[52px] leading-none`}>
                  {char}
                </p>
                <p className={`${KR_LABEL} mt-2`}>{note}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </KrPiece>
  );
}

function FirstPiece({ locale, copy, frame }: { locale: JibangLocale; copy: NonNullable<Page["first"]>; frame: JesaFrameCopy }): JSX.Element {
  const { steps } = copy;
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}><HeadingText text={copy.title} locale={locale} /></h2>
      <div className="grid gap-x-10 gap-y-6 min-[1100px]:grid-cols-2">
        <div>
          <Basis copy={frame} locale={locale}>{copy.basis}</Basis>
          <Items items={copy.items} className="mt-3" locale={locale} />
        </div>
        <div>
          <h3 className={KR_BRAND}><HeadingText text={steps.title} locale={locale} /></h3>
          <Basis copy={frame} locale={locale}>{steps.basis}</Basis>
          <ol className={`${KR_BODY} ${READ} mt-3 space-y-2`}>
            {steps.items.map((item, at) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="w-5 shrink-0 font-bold tabular-nums">
                  {at + 1}
                </span>
                <span className="min-w-0"><HangulText text={item} locale={locale} /></span>
              </li>
            ))}
          </ol>
          <p className={`${KR_LABEL} ${READ} mt-3`}><HangulText text={steps.note} locale={locale} /></p>
        </div>
      </div>
    </KrPiece>
  );
}

function PhrasesPiece({ locale, copy, reading, frame }: { locale: JibangLocale; copy: Page["phrases"]; reading: JibangReading; frame: JesaFrameCopy }): JSX.Element {
  const { title, intro, basis, head, names, named, notes, missing, hangul, clanSlot, nameSlot } = copy;
  const slotLang = locale === "zh-hant" || locale === "th" ? LOCALE_SETTINGS[locale].lang : undefined;
  return (
    <KrPiece tone="ssuk">
      <h2 id="phrases" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <p className={`${KR_BODY} ${READ} mt-2 text-pretty`}><HangulText text={intro} locale={locale} /></p>
      <table className="mt-4 w-full border-collapse">
        <thead>
          <tr>
            {[head.who, head.phrase].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {JIBANG_KINS.map((kin) => (
            <PhraseRow key={kin} who={names[kin]} {...JIBANG_PHRASES[kin]} slot={clanSlot} slotLang={slotLang} script={hangul} read={reading.clan === null ? null : readBoth(kin, reading)} />
          ))}
          {named.map(({ who, ...phrase }) => (
            <PhraseRow key={who} who={who} {...phrase} slot={nameSlot} slotLang={slotLang} script={hangul} read={null} />
          ))}
        </tbody>
      </table>
      <Basis copy={frame} locale={locale}>{basis}</Basis>
      <Items items={notes} locale={locale} />
      {missing === null ? null : (
        <>
          <h3 className={`${KR_BRAND} mt-6`}>{missing.title}</h3>
          <Items items={missing.items} className="mt-2" locale={locale} />
        </>
      )}
    </KrPiece>
  );
}

const readBoth = (kin: JibangKin, reading: JibangReading): { hanja: string; hangul: string } => ({
  hanja: readAloud(hanjaLine(kin, null), reading, null),
  hangul: readAloud(hangulLine(kin), reading, null),
});

interface PhraseRowProps {
  who: string;
  hanja: readonly string[];
  sound: readonly string[];
  hangul: string;
  slot: string;
  /** 빈칸 말의 언어다. 한자 글귀 안에 들어 있어 따로 적는다. */
  slotLang: string | undefined;
  /** 「한글」 이라는 말이다. */
  script: string;
  /** 한글을 못 읽는 판이 적는 소리다. */
  read: { hanja: string; hangul: string } | null;
}

function PhraseRow({ who, hanja, sound, hangul, slot, slotLang, script, read }: PhraseRowProps): JSX.Element {
  return (
    <tr>
      <th scope="row" className={`${KR_LABEL} ${CELL} break-keep`}>
        {who}
      </th>
      <td className={CELL}>
        <div className="grid gap-x-6 gap-y-1 break-keep min-[700px]:grid-cols-2">
          <div>
            <span lang="ko-Hani" className={`${JIBANG_FONT} block text-[18px] leading-[28px]`}>
              <Slotted parts={hanja} slot={slot} lang={slotLang} />
            </span>
            <span className={`${KR_LABEL} block`}>{read === null ? <Slotted parts={sound} slot={slot} /> : <span className="kr-by-word"><GapWord text={read.hanja} /></span>}</span>
          </div>
          <p className={KR_LABEL}>
            <span className="text-(--kr-text-muted)">{script}</span> <span lang="ko">{hangul}</span>
            {read === null ? null : <span className="kr-by-word block">{read.hangul}</span>}
          </p>
        </div>
      </td>
    </tr>
  );
}

/** 번체에서 본관과 성이 들 자리를 말로 적은 토막이다. 붙임표 뒤에서 줄이 바뀌지 않게 붙든다. */
const GAP_WORD = /(\uff08[^\uff09]+\uff09-ssi)/;

function GapWord({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(GAP_WORD).map((part, at) =>
        at % 2 === 0 ? part : (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}

const WORD_STARTS = /(?=학생|유인|신위|\u5b78\u751f|\u5b7a\u4eba|\u795e\u4f4d)/;

/** 붙여 쓰는 글귀를 좁은 폭에서 뜻이 갈리는 자리에서만 줄바꿈한다. */
function Joined({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(WORD_STARTS).map((word, at) => (
        <Fragment key={word}>
          {at === 0 ? null : <wbr />}
          {word}
        </Fragment>
      ))}
    </>
  );
}

/** 본관이나 이름이 들 자리는 칸으로 보인다. */
function Slotted({ parts, slot, lang }: { parts: readonly string[]; slot: string; lang?: string | undefined }): JSX.Element {
  const [head, tail] = parts;
  if (tail === undefined) return <Joined text={head ?? ""} />;
  return (
    <>
      <Joined text={head ?? ""} />
      <wbr />
      <span className="inline-block whitespace-nowrap">
        <span lang={lang} className={`${KR_LABEL} mx-1 inline-block border border-dashed border-current px-1 text-[13px]! leading-[18px]!`}>{slot}</span>
        {tail}
      </span>
    </>
  );
}

function MeaningsPiece({ locale, copy, frame }: { locale: JibangLocale; copy: Page["meanings"]; frame: JesaFrameCopy }): JSX.Element {
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}><HeadingText text={copy.title} locale={locale} /></h2>
      <Basis copy={frame} locale={locale}>{copy.basis}</Basis>
      <dl className="mt-3 grid gap-x-10 min-[700px]:grid-cols-2">
        {copy.rows.map(([hanja, sound, meaning]) => (
          <div key={hanja} className="flex items-baseline gap-3 border-t border-(--kr-seam-line) py-2.5">
            <dt className={`${KR_READING} kr-by-word w-24 shrink-0`}>
              <span lang="ko-Hani" className={JIBANG_FONT}>
                {hanja}
              </span>{" "}
              {sound}
            </dt>
            <dd className={`${KR_BODY} min-w-0`}><HangulText text={meaning} locale={locale} /></dd>
          </div>
        ))}
      </dl>
    </KrPiece>
  );
}

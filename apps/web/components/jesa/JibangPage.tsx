/** 지방 쓰는 법(`/jesa/jibang`)이다. 도구가 먼저 오고 글귀 표와 읽는 글은 서버가 그려 스크립트 없이도 보인다. */
import { Fragment, type JSX } from "react";

import { JIBANG_KINS, JIBANG_PHRASES } from "@crossfate/engines/jibang";

import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KR_READING, KrPiece } from "@/components/newyear/kr-ui";
import { JESA_COMMON } from "@/content/jesa/common";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { CLAN_SLOT, FAQ, JIBANG_SOURCES, MAKE, MEANINGS, NAME_SLOT, PHOTO, PHRASES, PLACE, WRITE } from "@/content/jesa/jibang";
import { jesaTexts } from "@/content/jesa/seo";
import type { JesaLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { CALENDAR_ORIGIN } from "@/lib/calendar/paths";
import { findPublicPage } from "@/server/seo/public-pages";

import { JIBANG_FONT, krJibang } from "./fonts";
import { JibangDesk } from "./JibangDesk";
import { ANCHOR, Basis, CELL, HEAD_CELL, Items, JesaFrame, More, READ, SendPiece, Sources } from "./parts";

const JUMPS = [
  { id: "make", label: MAKE.short },
  { id: "phrases", label: PHRASES.short },
  { id: "faq", label: FAQ.short },
] as const;

export function JibangPage({ locale }: { locale: JesaLocale }): JSX.Element {
  const path = publicPath(locale, JESA_JIBANG_PATH);
  const { heading, shareTitle } = jesaTexts("jesa_jibang", locale);
  return (
    <JesaFrame page="jibang" locale={locale} path={path} title={heading} jumps={JUMPS}>
      <div className={`${krJibang.variable} mt-4 grid gap-0.5`}>
        <KrPiece>
          <JibangDesk id="make" className={ANCHOR} pageUrl={`${CALENDAR_ORIGIN}${path}`} />
        </KrPiece>
        <PhrasesPiece />
        <MeaningsPiece />
        <div className="grid gap-0.5 min-[1100px]:grid-cols-2">
          {[WRITE, PLACE].map(({ title, basis, items }) => (
            <KrPiece key={title}>
              <h2 className={KR_HEADLINE}>{title}</h2>
              <Basis>{basis}</Basis>
              <Items items={items} className="mt-3" />
            </KrPiece>
          ))}
        </div>
        <KrPiece tone="jjok">
          <h2 className={KR_HEADLINE}>{PHOTO.title}</h2>
          <Basis>{PHOTO.basis}</Basis>
          <Items items={PHOTO.items} className="mt-3" />
        </KrPiece>
        <KrPiece>
          <h2 id="faq" className={`${KR_HEADLINE} ${ANCHOR}`}>
            {FAQ.title}
          </h2>
          <Basis>{FAQ.basis}</Basis>
          <div className="mt-4 grid gap-x-10 gap-y-5 min-[1100px]:grid-cols-2">
            {FAQ.items.map(({ q, a }) => (
              <div key={q} className="border-t border-(--kr-seam-line) pt-4">
                <h3 className={KR_BRAND}>{q}</h3>
                <p className={`${KR_BODY} ${READ} mt-1`}>{a}</p>
              </div>
            ))}
          </div>
        </KrPiece>
        <SendPiece page="jibang" path={path} text={shareTitle} />
        <More
          page="jibang"
          links={[
            { key: "sang", label: JESA_ENTRY[locale].seeSang, href: publicPath(locale, JESA_SANG_PATH) },
            { key: "order", label: JESA_ENTRY[locale].seeOrder, href: publicPath(locale, JESA_PATH) },
            { key: "49jae", label: JESA_ENTRY[locale].see49jae, href: publicPath(locale, JESA_49JAE_PATH) },
            { key: "lunar", label: JESA_COMMON.toLunar, href: findPublicPage("lunar")?.paths.get(locale) },
          ]}
        />
        <Sources page="jibang" locale={locale} keys={JIBANG_SOURCES} />
      </div>
    </JesaFrame>
  );
}

function PhrasesPiece(): JSX.Element {
  const { title, intro, basis, head, names, named, notes, missing } = PHRASES;
  return (
    <KrPiece tone="ssuk">
      <h2 id="phrases" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <p className={`${KR_BODY} ${READ} mt-2 text-pretty`}>{intro}</p>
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
            <PhraseRow key={kin} who={names[kin]} {...JIBANG_PHRASES[kin]} slot={CLAN_SLOT} />
          ))}
          {named.map(({ who, ...phrase }) => (
            <PhraseRow key={who} who={who} {...phrase} slot={NAME_SLOT} />
          ))}
        </tbody>
      </table>
      <Basis>{basis}</Basis>
      <Items items={notes} />
      <h3 className={`${KR_BRAND} mt-6`}>{missing.title}</h3>
      <Items items={missing.items} className="mt-2" />
    </KrPiece>
  );
}

function PhraseRow({ who, hanja, sound, hangul, slot }: { who: string; hanja: readonly string[]; sound: readonly string[]; hangul: string; slot: string }): JSX.Element {
  return (
    <tr>
      <th scope="row" className={`${KR_LABEL} ${CELL} break-keep`}>
        {who}
      </th>
      <td className={CELL}>
        <div className="grid gap-x-6 gap-y-1 break-keep min-[700px]:grid-cols-2">
          <div>
            <span lang="ko-Hani" className={`${JIBANG_FONT} block text-[18px] leading-[28px]`}>
              <Slotted parts={hanja} slot={slot} />
            </span>
            <span className={`${KR_LABEL} block`}>
              <Slotted parts={sound} slot={slot} />
            </span>
          </div>
          <p className={KR_LABEL}>
            <span className="text-(--kr-text-muted)">{PHRASES.hangul}</span> {hangul}
          </p>
        </div>
      </td>
    </tr>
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
function Slotted({ parts, slot }: { parts: readonly string[]; slot: string }): JSX.Element {
  const [head, tail] = parts;
  if (tail === undefined) return <Joined text={head ?? ""} />;
  return (
    <>
      <Joined text={head ?? ""} />
      <wbr />
      <span className="inline-block whitespace-nowrap">
        <span lang="ko" className={`${KR_LABEL} mx-1 inline-block border border-dashed border-current px-1 text-[13px]! leading-[18px]!`}>
          {slot}
        </span>
        {tail}
      </span>
    </>
  );
}

function MeaningsPiece(): JSX.Element {
  const { title, basis, rows } = MEANINGS;
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <Basis>{basis}</Basis>
      <dl className="mt-3 grid gap-x-10 min-[700px]:grid-cols-2">
        {rows.map(([hanja, sound, meaning]) => (
          <div key={hanja} className="flex items-baseline gap-3 border-t border-(--kr-seam-line) py-2.5">
            <dt className={`${KR_READING} w-24 shrink-0`}>
              <span lang="ko-Hani" className={JIBANG_FONT}>
                {hanja}
              </span>{" "}
              {sound}
            </dt>
            <dd className={`${KR_BODY} min-w-0`}>{meaning}</dd>
          </div>
        ))}
      </dl>
    </KrPiece>
  );
}

/** 띠 쪽에 붙는 긴 글의 구획이다. 글 파일이 있는 언어에서만 그린다. 모두 서버에서 그려 스크립트 없이도 다 읽힌다. */
import type { JSX } from "react";

import { DdiGreetingSend } from "@/components/newyear/DdiGreetingSend";
import { DdiTieScene } from "@/components/newyear/DdiTieScene";
import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_DISPLAY,
  KR_HEADLINE,
  KR_LABEL,
  KR_LETTER,
  KR_SECONDARY_BUTTON,
  KrIcon,
  KrPiece,
  KrWeave,
  LETTER_LINES,
} from "@/components/newyear/kr-ui";
import { fillCopy, newyearDdiCopy, newyearMonthLabel } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import { MatchEntry } from "@/components/zodiac-match/MatchEntry";
import cardCopy from "@/i18n/newyear-card.json";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { cardHash } from "@/lib/newyear/card-link";
import { ageInTargetYear, ddiSlugOf, type DdiSlug } from "@/server/newyear/constants";
import {
  birthGanjiName,
  ddiStoryCopy,
  GREETING_KINDS,
  joinSentences,
  solarMonthText,
  STORY_CHILD_FROM,
  type DdiStory,
} from "@/server/newyear/ddi-story";
import { newyearCardPath, newyearDdiPagePath } from "@/server/newyear/paths";
import { besideYear, shownYear } from "@/server/newyear/shown-year";

const uxKey = (name: string) => `ux.newyear_ddi.01.${name}`;

/** 낱장 달력의 달 이름이다. 절기로 나눈 달이라 영어는 「Month 3」 대신 양력 달 이름을 적는다. */
const leafMonthName = (locale: NewyearLocale, month: number): string =>
  locale === "en"
    ? new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(Date.UTC(2027, month - 1, 1))
    : newyearMonthLabel(locale, month);

/** 솔기 하나를 이웃과 나눠 쓰는 조각이다. */
const SEAM = "relative isolate min-w-0 outline-2 outline-(--kr-seam-line)";

/** 나이표의 해에서 뛰어오는 자리다. */
export const bornAnchor = (year: number): string => `y${year}`;

/** 태국어는 어느 해로 센 것인지 제목에 함께 적는다. */
const THAI_BORN_HEADING = "พ.ศ. {year}";

/** 태어난 해마다 조각 하나다. 표에서 해를 누르면 그 조각에 테두리가 켜진다. */
export function DdiBornPieces({ locale, born }: { locale: NewyearLocale; born: DdiStory["born"] }): JSX.Element {
  const { story } = ddiStoryCopy(locale);
  const heading = locale === "th" ? THAI_BORN_HEADING : newyearDdiCopy(locale).ageRow;
  return (
    <section data-ux-key={uxKey("born")} aria-labelledby="ddi-born" className="grid gap-0.5 min-[1100px]:grid-cols-2">
      <KrPiece as="div" className="min-[1100px]:col-span-2">
        <h2 id="ddi-born" className={KR_HEADLINE}>
          {story.bornTitle}
        </h2>
      </KrPiece>
      {born.map(({ year, sentences }) => {
        const age = ageInTargetYear(year);
        const ganji = birthGanjiName(locale, year);
        const beside = besideYear(locale, year);
        const child = year >= STORY_CHILD_FROM;
        return (
          <article
            key={year}
            id={bornAnchor(year)}
            aria-labelledby={`${bornAnchor(year)}-title`}
            className={
              `${SEAM} scroll-mt-6 p-5 min-[1100px]:last:even:col-span-2 target:z-10 target:outline-4 target:outline-(--kr-hongwha) dark:target:outline-(--kr-jagae) ` +
              (child ? "bg-(--kr-piece-3)" : "bg-(--kr-piece-1)")
            }
          >
            <KrWeave faint={!child} />
            <h3 id={`${bornAnchor(year)}-title`} className={`${KR_DISPLAY} tabular-nums`}>
              {fillCopy(heading, { year: String(shownYear(locale, year)) })}
            </h3>
            <p className={`${KR_LABEL} mt-1`}>
              {beside === null ? null : `${beside} · `}
              {fillCopy(story.bornAge, { full: String(age.full), counted: String(age.counted) })}
              {ganji === null ? null : ` · ${fillCopy(story.bornGanji, { name: ganji })}`}
            </p>
            {child ? <p className={`${KR_LABEL} mt-3 font-bold!`}>{story.bornChild}</p> : null}
            <p className={`${KR_BODY} ${child ? "mt-1" : "mt-3"}`}>{joinSentences(locale, sentences)}</p>
          </article>
        );
      })}
    </section>
  );
}

/** 이 띠와 2027년의 양이 어떤 사이인지 푼다. 그림의 앉은 자리가 글과 같은 말을 한다. */
export function DdiWhyPiece({ locale, branch, why }: { locale: NewyearLocale; branch: number; why: DdiStory["why"] }): JSX.Element {
  return (
    <KrPiece tone="jjok" labelledBy="ddi-why" className="min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,400fr)_minmax(0,496fr)] min-[1100px]:items-center min-[1100px]:gap-x-8">
      <h2 id="ddi-why" className={`${KR_HEADLINE} min-[1100px]:col-start-2 min-[1100px]:self-end`}>
        {why.title}
      </h2>
      <DdiTieScene locale={locale} branch={branch} className="mt-4 min-[1100px]:col-start-1 min-[1100px]:row-span-2 min-[1100px]:row-start-1 min-[1100px]:mt-0" />
      <div className="mt-4 min-[1100px]:col-start-2 min-[1100px]:mt-3 min-[1100px]:self-start">
        <p className={KR_BODY}>{joinSentences(locale, why.sentences)}</p>
        <MatchEntry locale={locale} slug={ddiSlugOf(branch)} uxKey={uxKey("to_match")} className="mt-2" />
      </div>
    </KrPiece>
  );
}

/** 봄·여름·가을·겨울이다. 절기로 나눈 달이라 2월이 봄의 첫 달이다. */
const SEASON_BANDS = [
  "bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)",
  "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)",
  "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)",
  "bg-(--kr-saemosi) dark:bg-(--kr-ottchil)",
] as const;

const seasonBand = (month: number): string => SEASON_BANDS[Math.floor(((month + 10) % 12) / 3)] ?? SEASON_BANDS[0];

/** 눈여겨볼 달 넷을 벽에 거는 달력의 낱장으로 보인다. */
export function DdiMonthLeaves({ locale, months }: { locale: NewyearLocale; months: DdiStory["months"] }): JSX.Element {
  const { story } = ddiStoryCopy(locale);
  return (
    <KrPiece labelledBy="ddi-months">
      <h2 id="ddi-months" className={KR_HEADLINE}>
        {story.monthsTitle}
      </h2>
      <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{story.monthsNote}</p>
      <ol data-ux-key={uxKey("months")} className="mt-5 grid gap-4 min-[600px]:grid-cols-2 min-[1100px]:grid-cols-4">
        {months.map(({ year, month, sentences }) => (
          <li key={`${year}-${month}`} className={`${SEAM} flex flex-col bg-(--kr-piece-1)`}>
            <div className={`relative border-b-2 border-dashed border-(--kr-seam-line) px-4 pt-6 pb-3 ${seasonBand(month)}`}>
              {/* 달력을 꿴 노끈 구멍이다. */}
              <span aria-hidden="true" className="absolute inset-x-0 top-2 flex justify-center gap-16">
                <span className="size-2 rounded-full bg-(--kr-text)" />
                <span className="size-2 rounded-full bg-(--kr-text)" />
              </span>
              <h3 className={`${KR_DISPLAY} tabular-nums`}>{leafMonthName(locale, month)}</h3>
              <p className={`${KR_CAPTION} mt-1`}>{solarMonthText(locale, year, month)}</p>
            </div>
            <p className={`${KR_BODY} grow px-4 py-4`}>{joinSentences(locale, sentences)}</p>
          </li>
        ))}
      </ol>
    </KrPiece>
  );
}

/** 그 띠에게 보내는 새해 인사 셋이다. */
export function DdiGreetings({
  locale,
  name,
  greetings,
  slug,
}: {
  locale: NewyearLocale;
  name: string;
  greetings: DdiStory["greetings"];
  slug: DdiSlug;
}): JSX.Element {
  const { story } = ddiStoryCopy(locale);
  const { send, copy, copied, copyFailed } = story;
  const path = newyearDdiPagePath(locale, slug);
  const card = isNewyearCardLocale(locale) ? { path: newyearCardPath(locale), label: cardCopy[locale].entry } : null;
  return (
    <KrPiece tone="ssuk" labelledBy="ddi-greet">
      <h2 id="ddi-greet" className={KR_HEADLINE}>
        {fillCopy(story.greetTitle, { name })}
      </h2>
      <p className={`${KR_LABEL} mt-1`}>{story.greetNote}</p>
      <ul className="mt-5 grid gap-4 min-[1100px]:grid-cols-3">
        {GREETING_KINDS.map((kind) => (
          <li key={kind} data-ux-key={uxKey(`greeting_${kind}`)} className={`${SEAM} flex flex-col bg-(--kr-piece-1) p-5`}>
            <h3 className={KR_BRAND}>{story.greetTo[kind]}</h3>
            <p
              className={`${KR_LETTER} mt-2 grow`}
              style={LETTER_LINES}
            >
              {greetings[kind]}
            </p>
            <DdiGreetingSend text={greetings[kind]} path={path} words={{ send, copy, copied, copyFailed }} uxKey={uxKey(`greeting_${kind}`)} longWords={locale === "th" || locale === "zh-hant"} />
            {card === null ? null : (
              <Link
                href={`${card.path}${cardHash({ slug, to: kind })}`}
                prefetch={false}
                data-ux-key={uxKey(`greeting_${kind}.card`)}
                className={`${KR_SECONDARY_BUTTON} mt-2`}
              >
                {card.label}
                <KrIcon name="next" size={20} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

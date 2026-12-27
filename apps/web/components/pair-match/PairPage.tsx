/** 두 생일로 바로 보는 무료 사주 궁합이다. 보기, 설명, 자주 묻는 것은 서버가 그려 스크립트 없이도 읽힌다. */
import type { JSX, ReactNode } from "react";

import { krGanji } from "@/components/date-tools/ganji-font";
import { KrFaq } from "@/components/newyear/KrFaq";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { PAIR_MATCH_UPDATED, pairCopy, pairToolCopy } from "@/content/pair-match";
import type { PairCopy, PairToolCopy } from "@/content/pair-match/types";
import { SOURCE_URLS } from "@/content/zodiac-match/sources";
import { fmt } from "@/i18n/format";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { offersLunar } from "@/lib/geo/place";
import { bornDefault } from "@/lib/pair-match/born";
import { EXAMPLE_PAIRS, exampleBirth } from "@/lib/pair-match/examples";
import { PAIR_MATCH_PATH, PAIR_SHARE_QUERY } from "@/lib/pair-match/paths";
import { readPair } from "@/lib/pair-match/read";
import { spokenText } from "@/lib/pair-match/words";
import { withStartIntent } from "@/lib/start-intent";
import { underAgeNoticeText } from "@/server/age-gate/notice";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";

import { pairKey } from "./keys";
import { PairDesk } from "./PairDesk";
import { PairFace, PairPaper } from "./PairPaper";
import { PairText } from "./PairText";

const READ = "max-w-[640px]";

const ENCY = "https://encykorea.aks.ac.kr/Article";

/** 화면에 적는 이름은 언어마다 글 파일의 `sources` 에 있다. */
const SOURCES = [
  ["sammyeong2", SOURCE_URLS.sammyeong2],
  ["kim2025", "https://doi.org/10.58936/gcr.2025.9.5.3.143"],
  ["gunghap", SOURCE_URLS.gunghap],
  ["wonjin", SOURCE_URLS.wonjin],
  ["sajudanja", `${ENCY}/E0025959`],
  ["napchae", `${ENCY}/E0012337`],
] as const;

/** 「이어서 볼 곳」 의 공개 쪽 열쇠다. 그 언어에 쪽이 없으면 줄을 그리지 않는다. */
const MORE = [
  ["zodiac", "zodiac_match_index"],
  ["wonjin", "sinsal:wonjinsal"],
  ["method", "method"],
  ["manse", "date_tool:manse"],
  ["guide", "guide:compatibility"],
] as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`pair-${id}`}>
      <h2 id={`pair-${id}`} className={KR_HEADLINE}>
        {title}
      </h2>
      {children}
    </section>
  );
}

const dateText = (locale: MatchPageLocale, date: string): string =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

function Examples({ locale, copy, tool }: { locale: MatchPageLocale; copy: PairCopy; tool: PairToolCopy }): JSX.Element {
  const { examples } = copy;
  return (
    <Section id="examples" title={examples.title}>
      <p className={`${KR_BODY} mt-1`}>{examples.intro}</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-10 min-[840px]:grid-cols-2 min-[840px]:gap-8">
        {EXAMPLE_PAIRS.map(([dateA, dateB], index) => {
          const pair = examples.pairs[index];
          if (pair === undefined) return null;
          const { a, b, title, body, sum } = pair;
          const reading = readPair(exampleBirth(dateA), exampleBirth(dateB));
          return (
            <article key={title} data-ux-key={pairKey(`example_${index + 1}`)}>
              <h3 className={`${KR_BRAND} mb-3`}>{title}</h3>
              <p className="sr-only">{spokenText(tool, reading, { a, b })}</p>
              <PairPaper>
                <PairFace copy={tool} names={[a, b]} reading={reading} />
              </PairPaper>
              <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
                <PairText text={fmt(examples.born, { a, b, dateA: dateText(locale, dateA), dateB: dateText(locale, dateB) })} locale={locale} />
              </p>
              {body.map((text) => (
                <p key={text} className={`${KR_BODY} mt-3`}>
                  <PairText text={text} locale={locale} />
                </p>
              ))}
              {sum === "" ? null : (
                <>
                  <h4 className={`${KR_LABEL} mt-4 font-bold!`}>{examples.sumTitle}</h4>
                  <p className={`${KR_LABEL} mt-1`}>
                    <PairText text={sum} locale={locale} />
                  </p>
                </>
              )}
            </article>
          );
        })}
      </div>
    </Section>
  );
}

function More({ locale, copy: { more } }: { locale: MatchPageLocale; copy: PairCopy }): JSX.Element {
  return (
    <nav aria-labelledby="pair-more">
      <h2 id="pair-more" className={`${KR_HEADLINE} mb-3`}>
        {more.title}
      </h2>
      <ul className="border-t border-(--kr-seam-line)">
        {MORE.map(([name, key]) => {
          const href = findPublicPage(key)?.paths.get(locale);
          return href === undefined ? null : (
            <li key={name} className="border-b border-(--kr-seam-line)">
              <Link href={href} prefetch={false} data-ux-key={pairKey(`to_${name}`)} className="flex min-h-14 items-center justify-between gap-3 py-2">
                <span>
                  <span className={`${KR_BODY} block font-bold`}>
                    <PairText text={more[name]} locale={locale} />
                  </span>
                  <span className={`${KR_CAPTION} block`}>
                    <PairText text={more[`${name}Note`]} locale={locale} />
                  </span>
                </span>
                <KrIcon name="next" size={20} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Sources({ locale, copy: { sources } }: { locale: MatchPageLocale; copy: PairCopy }): JSX.Element {
  return (
    <section>
      <h2 className={`${KR_LABEL} font-bold!`}>{sources.title}</h2>
      <ul data-ux-key={pairKey("sources")} className={KR_CAPTION}>
        {SOURCES.map(([name, url]) => (
          <li key={name}>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
              <span>
                <PairText text={sources[name]} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
        <time dateTime={PAIR_MATCH_UPDATED}>{fmt(sources.updated, { date: dateText(locale, PAIR_MATCH_UPDATED) })}</time>
      </p>
    </section>
  );
}

/** `country` 는 방문자가 접속한 나라다. 한국어와 일본어 밖의 화면이 태어난 나라의 처음 값으로 쓴다. */
export function PairPage({ locale, minAge, country }: { locale: MatchPageLocale; minAge: number | null; country: string }): JSX.Element {
  const copy = pairCopy(locale);
  const born = bornDefault(locale, country);
  const tool = pairToolCopy(locale);
  const home = publicPath(locale, "");
  const path = publicPath(locale, PAIR_MATCH_PATH);
  const crumb = "inline-flex min-h-9 items-center underline underline-offset-4";
  return (
    <div className={krGanji.variable}>
      <PageFrame
        locale={locale}
        pathname={path}
        title={
          // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
          <Link href={home} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
            {frameCopy(locale).brand}
          </Link>
        }
      >
        <nav aria-label={copy.here} data-ux-key={pairKey("crumbs")}>
          <ol className={`${KR_CAPTION} -mt-4 flex flex-wrap items-center gap-x-2`}>
            <li>
              <Link href={home} prefetch={false} className={crumb}>
                {copy.home}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{copy.heading}</li>
          </ol>
        </nav>
        {/* 로마자 제목은 좁은 폭에서 두 줄이 되어 단추를 아래 메뉴 뒤로 민다. */}
        <h1 className={`${KR_DISPLAY} mb-1 ${tool.romanized ? "max-[389px]:text-[29px]" : ""}`}>
          <HeadingText text={copy.heading} locale={locale} />
        </h1>
        <PairDesk
          locale={locale}
          copy={tool}
          born={born}
          bornCountry={new Intl.DisplayNames([locale], { type: "region" }).of(born.country) ?? born.country}
          pageTitle={copy.heading}
          lunar={offersLunar(locale)}
          minAge={minAge}
          underAge={minAge === null ? "" : underAgeNoticeText(minAge, getMessages(locale).ui.errors)}
          shareUrl={`${absoluteUrl(path)}${PAIR_SHARE_QUERY}`}
          inviteHref={withStartIntent(publicPath(locale, "/birth"), "match")}
        />
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-12">
          <Examples locale={locale} copy={copy} tool={tool} />
          {copy.sections.map(({ id, title, body }) => (
            <Section key={id} id={id} title={title}>
              {body.map((text) => (
                <p key={text} className={`${KR_BODY} ${READ} mt-3`}>
                  <PairText text={text} locale={locale} />
                </p>
              ))}
            </Section>
          ))}
          <KrFaq title={copy.faq.title} items={copy.faq.items.map(({ q, a }) => ({ q, a: <PairText text={a} locale={locale} /> }))} uxKey={pairKey("faq")} />
          <More locale={locale} copy={copy} />
          <Sources locale={locale} copy={copy} />
        </div>
      </PageFrame>
    </div>
  );
}

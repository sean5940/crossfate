/**
 * 공개 페이지 종류마다 어떤 공유 그림을 쓰는지 정한 표와, 페이지가 부르는 메타데이터 함수다.
 *
 * 등록표에 종류를 더하면 `CARD_OF_KIND` 의 빠진 줄을 타입 검사가 짚는다. 줄을 더한 뒤
 * `corepack pnpm --filter @crossfate/web share:previews` 로 그림을 그린다. 새로 생겼거나 내용이 바뀐 그림만 그린다.
 * 그림이 없거나 옛 내용이면 `__tests__/share-preview.test.ts` 가 실패한다.
 */
import type { Metadata } from "next";

import { typeNames } from "@crossfate/narrate";

import { omikujiForeignCopy } from "@/components/omikuji/copy-by-locale";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { compareNames, findCompare } from "@/lib/compareGuide";
import { DATE_TOOL_ENTRIES } from "@/lib/date-tools/entries";
import { sonnalMonthOf } from "@/lib/date-tools/sonnal";
import { sonnalCalendar } from "@/server/date-tools/sonnal";
import { DDI_SLUGS, NEWYEAR_TARGET_YEAR, type DdiSlug } from "@/server/newyear/constants";
import { isOmikujiLocale } from "@/server/omikuji/paths";

import type { SiteLocale } from "./locales";
import { publicPageHeading, publicPageTitle } from "./page-seo";
import type { PublicPage, PublicPageKind } from "./public-pages";
import { defaultShareCard, shareCardMetadata, shareTitle, type ShareArt, type ShareCard } from "./share-card";

type CardOf = (page: PublicPage, locale: SiteLocale) => ShareCard;

const TYPE_INDEX_TITLES: Readonly<Record<TypePageLocale, string>> = {
  ko: "32가지 유형,\n나는 무엇일까",
  en: "32 types:\nwhich one are you?",
  ja: "32タイプ、\nあなたはどれ？",
  "zh-hant": "32\u7a2e\u985e\u578b\uff0c\n\u4f60\u662f\u54ea\u4e00\u7a2e\uff1f",
  th: "32 แบบ\nคุณเป็นแบบไหน",
  vi: "32 kiểu người,\nbạn là kiểu nào?",
};

/** 유형 목록 그림에 놓는 유형 넷이다. 하늘·물·들·밤의 동물을 하나씩 골랐다. */
const TYPE_INDEX_ART = ["cloud-marten", "river-carp", "golden-lion", "night-owl"] as const;

const CARD_OF_KIND: Readonly<Record<PublicPageKind, CardOf>> = {
  home: (_, locale) => defaultShareCard(locale),
  legal: (_, locale) => defaultShareCard(locale),
  system: (page, locale) => ({ ...headed(page, locale), art: { kind: "system", slugs: [slugOf(page)] } }),
  compare: (page, locale) => {
    const guide = findCompare(locale, slugOf(page));
    if (!guide) throw new Error(`${page.key} 의 ${locale} 판을 찾지 못했습니다`);
    const { titlePair, titleQuestion } = getMessages(locale).ui.comparePage;
    const pair = fmt(titlePair, compareNames(locale, guide));
    return {
      file: fileOf(page),
      // 「태국 점성술」 이 두 줄로 갈리지 않게 붙는 공백으로 바꾼다.
      title: `${locale === "ko" ? pair.replaceAll(" 점성술", "\u00a0점성술") : pair}\n${titleQuestion}`,
      art: { kind: "system", slugs: [guide.left, guide.right] },
    };
  },
  type_index: (page, locale) => ({
    file: fileOf(page),
    title: TYPE_INDEX_TITLES[locale as TypePageLocale] ?? publicPageHeading(page, locale),
    art: { kind: "type", names: TYPE_INDEX_ART },
  }),
  type: (page, locale) => {
    const art = typeNames("ko")[page.key.slice("type:".length)]?.art.replace(/\.webp$/, "");
    if (art === undefined) throw new Error(`${page.key} 의 유형 그림을 찾지 못했습니다`);
    return { file: `type-${art}`, title: publicPageHeading(page, locale), art: { kind: "type", names: [art] } };
  },
  omikuji: (page, locale) => {
    const copy = locale === "ko" || !isOmikujiLocale(locale) ? null : omikujiForeignCopy(locale).image;
    return {
      file: fileOf(page),
      title: copy === null ? "산통을 흔들어\n뽑는 오늘의 운세" : copy.invite.join("\n"),
      line: copy === null ? "하루 세 번 무료로 뽑아요" : copy.cta,
      art: { kind: "santong" },
    };
  },
  newyear: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: [ddiOfYear(NEWYEAR_TARGET_YEAR)] } }),
  newyear_family: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: ["tiger", "rabbit", "goat"] } }),
  newyear_ddi: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: DDI_SLUGS.filter((slug) => slug === page.slug) } }),
  date_tool: (page, locale) => ({ ...headed(page, locale), line: dateToolLine(page), art: dateToolArt(page) }),
  sonnal: (page, locale) => ({
    file: fileOf(page),
    title: publicPageHeading(page, locale).replace(" 손 없는 날", "\n손 없는 날"),
    art: page.slug === null ? { kind: "year", year: NEWYEAR_TARGET_YEAR } : sonnalArt(page.slug),
  }),
  guide_index: (page, locale) => ({ file: fileOf(page), title: publicPageTitle(page, locale), art: { kind: "book" } }),
  guide: (page, locale) => ({ file: fileOf(page), title: inTwoLines(publicPageTitle(page, locale)), art: { kind: "book" } }),
};

/** 「무엇인가, 어떻게 읽나」 처럼 두 토막인 제목은 토막 사이에서 줄을 바꾼다. 낱말을 쉼표로 늘어놓은 제목은 그대로 흐르게 둔다. */
function inTwoLines(title: string): string {
  const parts = title.split(/(?<=[,、？?]) ?(?=.)/);
  return parts.length === 2 ? parts.join("\n") : title;
}

function dateToolArt(page: PublicPage): ShareArt {
  if (page.slug === "manse") return { kind: "system", slugs: ["saju"] };
  return page.slug === "iljin" ? { kind: "day", label: "오늘" } : sonnalArt("2027-01");
}

/** 파일 이름이다. 등록표 열쇠의 `:` 만 바꾼다. */
function fileOf(page: PublicPage): string {
  return page.key.replace(":", "-");
}

function slugOf(page: PublicPage): string {
  return page.slug ?? "";
}

/**
 * 화면 h1 을 그림 제목으로 쓰는 카드다. 일본어·번체의 띄어쓰기는 뜻이 갈리는 자리라 줄을 바꾸고,
 * 영어 띠 이름은 「2027 Rat / (Jwi) Fortune」 처럼 괄호 앞에서 바꾼다.
 */
function headed(page: PublicPage, locale: SiteLocale): Pick<ShareCard, "file" | "title"> {
  const heading = publicPageHeading(page, locale);
  return { file: fileOf(page), title: heading.replace(locale === "ja" || locale === "zh-hant" ? " " : " (", (space) => `\n${space.trim()}`) };
}

function dateToolLine(page: PublicPage): string | undefined {
  return DATE_TOOL_ENTRIES.find(({ tool }) => tool === page.slug)?.description;
}

/** 서기 4년이 쥐띠 해다. */
function ddiOfYear(year: number): DdiSlug {
  return DDI_SLUGS[(year - 4) % 12] ?? "rat";
}

/** 그달의 손 없는 날을 칠한 달력이다. */
function sonnalArt(slug: string): ShareArt {
  const month = sonnalMonthOf(slug);
  if (month === null) throw new Error(`${slug} 달력을 찾지 못했습니다`);
  const { days, sonFreeDays } = sonnalCalendar(month);
  return {
    kind: "month",
    label: `${Number(slug.slice(5))}월`,
    firstWeekday: days[0]?.weekday ?? 0,
    length: days.length,
    marked: sonFreeDays.map(({ day }) => day),
  };
}

/** 그 페이지의 공유 그림 내용이다. 그림을 그리는 스크립트와 시험도 이 함수를 읽는다. */
export function shareCardOf(page: PublicPage, locale: SiteLocale): ShareCard {
  return CARD_OF_KIND[page.kind](page, locale);
}

/** 등록표 밖의 생년월일 입력 화면이다. 색인하지 않아도 링크로 주고받는다. */
export function birthShareCard(locale: SiteLocale): ShareCard {
  return { ...defaultShareCard(locale), file: "birth", title: getMessages(locale).ui.birth.submit };
}

export interface SharePreviewText {
  /** 탭 제목을 그대로 넘긴다. 끝의 서비스 이름은 여기서 뗀다. */
  title: string;
  description: string;
}

/**
 * 공개 페이지의 `openGraph`·`twitter` 메타데이터다. `generateMetadata` 가 펼쳐 넣는다.
 * 주소는 루트 레이아웃의 `metadataBase` 가 절대 주소로 바꾼다. 등록표에 그 언어판이 없으면 기본 그림을 단다.
 */
export function sharePreview(page: PublicPage | null, locale: SiteLocale, text: SharePreviewText): Pick<Metadata, "openGraph" | "twitter"> {
  const path = page?.paths.get(locale);
  const card = page && path !== undefined ? shareCardOf(page, locale) : defaultShareCard(locale);
  return withText(card, locale, text, path);
}

/** 탭 제목 「생년월일 입력」 은 대화방에서 열어 볼 까닭이 되지 않아 그림의 글을 제목으로 쓴다. */
export function birthSharePreview(locale: SiteLocale, description: string, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const card = birthShareCard(locale);
  return withText(card, locale, { title: card.title, description }, path);
}

function withText(card: ShareCard, locale: SiteLocale, { title, description }: SharePreviewText, url: string | undefined): Pick<Metadata, "openGraph" | "twitter"> {
  const { openGraph, twitter } = shareCardMetadata(card, locale);
  return { openGraph: { ...openGraph, title: shareTitle(title, locale), description, url }, twitter };
}

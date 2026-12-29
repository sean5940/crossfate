/**
 * 공개 페이지 종류마다 어떤 공유 그림을 쓰는지 정한 표와, 페이지가 부르는 메타데이터 함수다.
 *
 * 등록표에 종류를 더하면 `CARD_OF_KIND` 의 빠진 줄을 타입 검사가 짚는다. 줄을 더한 뒤
 * `corepack pnpm --filter @crossfate/web share:previews` 로 그림을 그린다. 새로 생겼거나 내용이 바뀐 그림만 그린다.
 * 그림이 없거나 옛 내용이면 `__tests__/share-preview.test.ts` 가 실패한다.
 */
import type { Metadata } from "next";

import { samjaeSignsIn } from "@crossfate/engines/birth-year";
import { computeManseTable } from "@crossfate/engines/date-tools";
import { KOREAN_NAMES, type KoreanName } from "@crossfate/engines/korean-name/names";
import { verdictOf } from "@crossfate/engines/zodiac-match";
import { typeNames } from "@crossfate/narrate";

import { dateWords } from "@/components/date-tools/messages";
import { omikujiForeignCopy } from "@/components/omikuji/copy-by-locale";
import { calendarCopy } from "@/content/calendar";
import { carefulYearCopy } from "@/content/careful-year";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import { STEM_ELEMENT, stemIdOf, type Stem } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { jesaPageTexts } from "@/content/jesa/page-texts";
import type { JesaPageKind } from "@/content/jesa/seo";
import { koreanNameCopy, koreanNameHowCopy, koreanNameTexts } from "@/content/korean-name";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import { methodCopy } from "@/content/method";
import { lunarCopy } from "@/content/lunar";
import { pairCopy } from "@/content/pair-match";
import { ganjiTexts } from "@/content/ganji/seo";
import { HWANGAP_COPY } from "@/content/hwangap";
import { DAEBOREUM_COPY, DAEBOREUM_DATE } from "@/content/daeboreum";
import { SEOLLAL_COPY } from "@/content/seollal";
import { SEOLLAL_YEAR } from "@/content/seollal/year-2027";
import { WHAT_TO_CALL_SHARE } from "@/content/what-to-call";
import { YUT_COPY } from "@/content/yut";
import { nameMatchCopy } from "@/content/name-match";
import type { TypePageLocale } from "@/content/type-pages/locales";
import { zodiacMatchUi } from "@/content/zodiac-match";
import { zodiacCopy } from "@/content/zodiac";
import { isAbroadYear, isAbroadYearLocale, isBirthYearLocale, type BirthYearLocale } from "@/i18n/birth-year-locales";
import { isCarefulYearLocale } from "@/i18n/careful-year-locales";
import { isAppLocale, type AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy, hasFriendBoardCopy } from "@/i18n/friend-board";
import { isKoreanNameIndexedLocale, type KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { isWhatToCallLocale } from "@/i18n/what-to-call-locales";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { IPCHUN_SHEETS } from "@/lib/ipchun/sheets";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { getMessages } from "@/i18n/messages";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { isMethodLocale } from "@/i18n/method-locales";
import { isNameMatchLocale } from "@/i18n/name-match-locales";
import { isZodiacLocale } from "@/i18n/zodiac-locales";
import { compareNames, findCompare } from "@/lib/compareGuide";
import { DATE_TOOL_ENTRIES, type DateTool } from "@/lib/date-tools/entries";
import { EXAMPLE_BIRTH } from "@/lib/date-tools/manse-example";
import { dayCardFile } from "@/lib/date-tools/shared-day";
import { sonnalMonthOf, type SonnalMonth } from "@/lib/date-tools/sonnal";
import { koreanNameHref } from "@/lib/korean-name/address";
import { nameWords } from "@/lib/korean-name/card-name";
import { CARD_SLUGS } from "@/lib/sinsal/cards";
import { findGuide as findSystem } from "@/lib/systemGuide";
import { ganjiIndex, ganjiName, SIXTY } from "@/lib/ganji/year";
import { FIRST_PAIR, type ZodiacPair } from "@/lib/zodiac-match/address";
import { pairVars } from "@/lib/zodiac-match/words";
import { abroadYearCard } from "@/server/birth-year/abroad-view";
import { birthYearPack } from "@/server/birth-year/packs";
import { yearNames } from "@/server/birth-year/view";
import { CALENDAR_MONTHS, isRestDay } from "@/server/calendar/year-calendar";
import { sonnalCalendar, sonnalMonthName } from "@/server/date-tools/sonnal";
import { methodExample, PILLAR_ORDER } from "@/server/method/example";
import { DDI_SLUGS, ddiSlugOf, NEWYEAR_TARGET_YEAR, type DdiSlug } from "@/server/newyear/constants";
import { isOmikujiLocale } from "@/server/omikuji/paths";
import { signNames } from "@/server/zodiac-match/names";

import type { SiteLocale } from "./locales";
import { publicPageHeading, publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage, type PublicPageKind } from "./public-pages";
import { defaultShareCard, SHARE_PREVIEW_SIZE, shareCardMetadata, shareTitle, type ShareArt, type ShareCard } from "./share-card";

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

/**
 * 삼재 쪽 그림에 박는 해다. 화면 제목은 때를 따라 넘어가지만 그림은 미리 그린 파일이라 그대로 남는다.
 * 2027년 11월에 화면 제목이 2028년으로 넘어간다. 그때 이 값을 2028 로 올리고 `share:previews` 를 다시 돌린다.
 */
const SAMJAE_CARD_YEAR = 2027;

const KOREAN_TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const KOREAN_ONES = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];

/** 「서른넷」 처럼 읽는 나이다. 1부터 99까지 받는다. */
function koreanAge(age: number): string {
  return `${KOREAN_TENS[Math.floor(age / 10)] ?? ""}${KOREAN_ONES[age % 10] ?? ""}`;
}

/** 나이표 묶음의 그림에 쓰는 글이다. */
const BIRTH_YEAR_CARDS: Readonly<
  Record<
    BirthYearLocale,
    {
      age: { title: string; line: string };
      yearName: string;
      yearLine: string;
      samjae: { title: string; line: string };
      /** `at` 은 그림에 박는 해이고 `age` 는 그해의 만 나이다. */
      ageYear: (names: ReturnType<typeof yearNames>, at: number, age: number) => { title: string; line: string };
    }
  >
> = {
  ko: {
    ageYear: ({ year, ganji, color, animal }, at, age) => ({
      title: `${year}년생,\n${at}년에 ${koreanAge(age)}`,
      line: `${ganji}년 ${color} ${animal}띠`,
    }),
    age: { title: "만 나이 계산기와\n나이표", line: "태어난 날로 오늘 나이와 띠를 봐요" },
    yearName: "{year}년은",
    yearLine: "설날·삼재·띠가 바뀌는 날",
    samjae: { title: `${SAMJAE_CARD_YEAR}년\n삼재띠`, line: "태어난 해로 내 삼재를 찾아요" },
  },
};

const CARD_OF_KIND: Readonly<Record<PublicPageKind, CardOf>> = {
  home: (_, locale) => defaultShareCard(locale),
  legal: (_, locale) => defaultShareCard(locale),
  // 종 화면은 울린 횟수마다 구워 둔 종 그림(`public/bell-art`)을 `ownImage` 로 단다.
  bell: (_, locale) => defaultShareCard(locale),
  system: (page, locale) => {
    const guide = findSystem(locale, slugOf(page));
    if (!guide) throw new Error(`${page.key} 의 ${locale} 판을 찾지 못했습니다`);
    // 검색용으로 길게 적은 h1 은 그림에 넘쳐 짧은 틀을 쓴다.
    const title = fmt(getMessages(locale).ui.systemPage.title, { name: guide.name });
    return { file: fileOf(page), title, art: { kind: "system", slugs: [guide.slug] } };
  },
  compare: (page, locale) => {
    const guide = findCompare(locale, slugOf(page));
    if (!guide) throw new Error(`${page.key} 의 ${locale} 판을 찾지 못했습니다`);
    const { titlePair, titleQuestion } = getMessages(locale).ui.comparePage;
    const pair = fmt(titlePair, compareNames(locale, guide));
    return {
      file: fileOf(page),
      // 두 이름만으로도 두 줄이 차서 물음은 옆 글로 뺀다. 「태국 점성술」 이 갈리지 않게 붙는 공백으로 바꾼다.
      // 베트남어 두 점성술은 세 줄이 되므로 이름 사이에서 줄을 바꾼다.
      title: pair.trim().replace(/[,，、:]$/, "").replaceAll(" 점성술", "\u00a0점성술").replace(/^(.{15} và) (?=.{21}$)/, "$1\n"),
      line: titleQuestion.trim(),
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
  newyear_tojeong: (page, locale) => ({ ...headed(page, locale), art: { kind: "book" } }),
  newyear_family: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: ["tiger", "rabbit", "goat"] } }),
  newyear_ddi_index: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: ["horse", "goat", "ox"] } }),
  newyear_card: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: ["goat"] } }),
  newyear_greetings: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: ["goat"] } }),
  newyear_ddi: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: DDI_SLUGS.filter((slug) => slug === page.slug) } }),
  date_tool: (page, locale) => {
    const tool = DATE_TOOL_ENTRIES.find((entry) => entry.tool === page.slug)?.tool;
    if (tool === undefined) throw new Error(`${page.key} 의 날짜 도구를 찾지 못했습니다`);
    const copy = dateCopyOf(locale);
    return { ...headed(page, locale), line: copy.tools[tool].entry, art: dateToolArt(tool, copy) };
  },
  sonnal: (page, locale) => {
    const copy = dateCopyOf(locale);
    // 생년월일을 넣지 않는 화면이라 서비스 소개 대신 입구 글을 옆에 둔다.
    const base = { file: fileOf(page), line: copy.sonnal.entryNote };
    if (page.slug === null) {
      const { entryTitle, year } = copy.sonnal;
      const yearName = fmt(year, { year: NEWYEAR_TARGET_YEAR });
      return { ...base, title: entryTitle.startsWith(yearName) ? brokenAround(entryTitle, yearName) : entryTitle, art: { kind: "year", year: NEWYEAR_TARGET_YEAR } };
    }
    const month = monthOf(page.slug);
    return { ...base, title: brokenAround(publicPageHeading(page, locale), sonnalMonthName(copy, month)), art: sonnalArt(month, copy) };
  },
  age: (page, locale) => ({
    file: fileOf(page),
    ...(isBirthYearLocale(locale) ? BIRTH_YEAR_CARDS[locale].age : { title: publicPageHeading(page, locale) }),
    art: { kind: "ddi", slugs: ["tiger", "rooster", "rabbit"] },
  }),
  year_info: (page, locale) => {
    const year = Number(page.slug);
    if (isAbroadYearLocale(locale) && isAbroadYear(year)) return { file: fileOf(page), ...abroadYearCard(locale, year) };
    const base = { file: fileOf(page), art: { kind: "ddi", slugs: [ddiOfYear(year)] } } as const;
    const heading = publicPageHeading(page, locale);
    if (!isBirthYearLocale(locale)) return { ...base, title: heading };
    const { yearName, yearLine } = BIRTH_YEAR_CARDS[locale];
    return { ...base, title: brokenAround(heading, fmt(yearName, { year: slugOf(page) })), line: yearLine };
  },
  zodiac: (page, locale) => {
    if (!isZodiacLocale(locale)) throw new Error(`${locale} 의 띠 순서 글이 없습니다`);
    return { file: fileOf(page), ...zodiacCopy(locale).share, art: { kind: "ddi", slugs: ["rat", "ox", "tiger"] } };
  },
  careful_year: (page, locale) => {
    if (!isCarefulYearLocale(locale)) throw new Error(`${locale} 의 조심하는 해 글이 없습니다`);
    return { file: fileOf(page), ...carefulYearCopy(locale).share, art: { kind: "ddi", slugs: ["goat", "ox", "dog"] } };
  },
  samjae: (page, locale) => ({
    file: fileOf(page),
    ...(isBirthYearLocale(locale) ? BIRTH_YEAR_CARDS[locale].samjae : { title: publicPageHeading(page, locale) }),
    art: { kind: "ddi", slugs: samjaeSignsIn(SAMJAE_CARD_YEAR).branches.map(ddiSlugOf) },
  }),
  age_year: (page, locale) => {
    const year = Number(page.slug);
    return {
      file: fileOf(page),
      ...(isBirthYearLocale(locale)
        ? BIRTH_YEAR_CARDS[locale].ageYear(yearNames(birthYearPack(locale), year), NEWYEAR_TARGET_YEAR, NEWYEAR_TARGET_YEAR - year)
        : { title: publicPageHeading(page, locale) }),
      art: { kind: "ddi", slugs: [ddiOfYear(year)] },
    };
  },
  calendar: (page, locale) => {
    if (!isAppLocale(locale)) throw new Error(`${locale} 의 달력 글이 없습니다`);
    return { file: fileOf(page), ...calendarCopy(locale).share, art: seollalMonthArt(dateToolCopy(locale)) };
  },
  sinsal_index: (page) => ({ file: fileOf(page), title: "내 사주에 든\n신살 찾기", line: "서른두 가지를 한 번에 봐요", art: { kind: "sinsal", slugs: ["dohwasal", "cheoneulgwiin", "yeokmasal"] } }),
  sinsal: (page, locale) => ({
    file: fileOf(page),
    title: `${publicPageHeading(page, locale)},\n내 사주에 있을까`,
    line: "생년월일만 넣으면 찾아 드려요",
    art: { kind: "sinsal", slugs: CARD_SLUGS.filter((slug) => slug === page.slug) },
  }),
  korean_name: (page, locale) => {
    const lang = nameLocaleOf(locale);
    return { file: fileOf(page), title: koreanNameCopy(lang).page.title, line: KOREAN_NAME_ENTRY[lang].desc, art: nameArt(koreanNameOf(TOOL_CARD_NAME), lang) };
  },
  korean_name_how: (page, locale) => {
    const lang = nameLocaleOf(locale);
    return { file: fileOf(page), title: koreanNameHowCopy(lang).title, art: nameArt(koreanNameOf(HOW_CARD_NAME), lang) };
  },
  what_to_call: (page, locale) => {
    if (!isWhatToCallLocale(locale)) throw new Error(`${locale} 의 서로 부르는 말 글이 없습니다`);
    return { file: fileOf(page), title: WHAT_TO_CALL_SHARE[locale], art: { kind: "shoes" } };
  },
  zodiac_match_index: (page, locale) => ({ ...headed(page, locale), art: { kind: "pair", ...FIRST_PAIR } }),
  zodiac_match: (page, locale) => ({ ...headed(page, locale), art: { kind: "ddi", slugs: DDI_SLUGS.filter((slug) => slug === page.slug) } }),
  pair_match: (page, locale) => {
    if (!isMatchPageLocale(locale)) throw new Error(`${locale} 의 두 생일 궁합 글이 없습니다`);
    // 위 글자가 서로 짝인 두 날이다. 쇠 활자의 띠는 종이색에 묻혀 쇠가 없는 날로 골랐다.
    return { file: fileOf(page), ...pairCopy(locale).share, art: { kind: "paper", days: [{ stem: "계", branch: "묘" }, { stem: "무", branch: "진" }] } };
  },
  name_match: (page, locale) => {
    if (!isNameMatchLocale(locale)) throw new Error(`${locale} 의 이름 궁합 글이 없습니다`);
    const { title, seo } = nameMatchCopy(locale);
    return { file: fileOf(page), title, line: seo.shareLine, art: { kind: "strokes", known: NAME_CARD_STROKES } };
  },
  // 해마다 바뀌는 태어난 해는 그림에 넣지 않는다. 미리 그린 파일이라 새해가 되면 틀린다.
  hwangap: (page) => {
    const { share, names } = HWANGAP_COPY;
    const tiers = names.items.filter(({ id }) => id === "hwangap" || id === "chilsun" || id === "palsun").map(({ name, age }) => ({ name, age: String(age) }));
    return { file: fileOf(page), title: share.title, line: share.line, art: { kind: "feast", tiers, basis: share.basis } };
  },
  // 날짜와 시각이 든 그림이라 파일 이름에도 해를 적는다. 메신저가 지난해 그림을 붙들고 있어도 섞이지 않는다.
  daeboreum: () => ({ file: `daeboreum-${DAEBOREUM_DATE.slice(0, 4)}`, ...DAEBOREUM_COPY.share, art: { kind: "kite" } }),
  seollal: () => ({ file: `seollal-${SEOLLAL_YEAR}`, ...SEOLLAL_COPY.share, art: { kind: "month", label: "2월", firstWeekday: 1, length: 28, marked: [6, 7, 8, 9] } }),
  yut: () => ({ file: "yut", ...YUT_COPY.share, art: { kind: "yut" } }),
  jesa_sang: (page, locale) => jesaCard("jesa_sang", page, locale),
  jesa: (page, locale) => jesaCard("jesa", page, locale),
  jesa_jibang: (page, locale) => jesaCard("jesa_jibang", page, locale),
  jesa_49jae: (page, locale) => jesaCard("jesa_49jae", page, locale),
  jeolgi: (page, locale) => {
    if (!isJeolgiLocale(locale)) throw new Error(`${locale} 의 절기 글이 없습니다`);
    const { shareTitle, shareLine } = jeolgiTexts(locale);
    return { file: fileOf(page), title: shareTitle, line: shareLine, art: { kind: "year", year: NEWYEAR_TARGET_YEAR } };
  },
  // 입춘첩은 해가 바뀌어도 같다. 제목과 옆 글에 날짜를 넣지 않는다.
  ipchun: (page) => {
    const [phrase] = IPCHUN_SHEETS;
    if (phrase === undefined) throw new Error("글자의 윤곽선이 갖춰진 입춘첩이 없습니다");
    return { file: fileOf(page), title: IPCHUN_TEXTS.shareTitle, line: IPCHUN_TEXTS.shareLine, art: { kind: "ipchun", phrase: phrase.id } };
  },
  ganji: (page, locale) => {
    if (!isGanjiLocale(locale)) throw new Error(`${locale} 의 육십갑자 글이 없습니다`);
    const { heading, shareLine } = ganjiTexts(locale);
    // 옆 글에 적은 1592년의 이름만 뒤집는다.
    return { file: fileOf(page), title: heading, line: shareLine, art: { kind: "sixty", names: SIXTY.map(ganjiName), marked: ganjiIndex(1592) } };
  },
  method: (page, locale) => {
    if (!isMethodLocale(locale)) throw new Error(`${locale} 의 사주 계산 방법 글이 없습니다`);
    const { pillars } = methodExample("seoul");
    return { file: fileOf(page), ...methodCopy(locale).share, art: { kind: "types", pillars: PILLAR_ORDER.map((name) => pillars[name]) } };
  },
  lunar: (page, locale) => {
    if (!isLunarLocale(locale)) throw new Error(`${locale} 의 음력 글이 없습니다`);
    return { file: fileOf(page), ...lunarCopy(locale).share, art: chuseokMonthArt(dateToolCopy(locale)) };
  },
  guide_index: (page, locale) => ({ file: fileOf(page), title: publicPageTitle(page, locale), art: { kind: "book" } }),
  guide: (page, locale) => ({ file: fileOf(page), title: guideCardTitle(publicPageTitle(page, locale), locale), art: { kind: "book" } }),
};

/** 제사 쪽마다의 그림이다. 상에는 이름을 적지 않아도 갈리는 음식만 놓는다. */
const JESA_ART: Readonly<Record<JesaPageKind, ShareCard["art"]>> = {
  jesa_sang: { kind: "table", rows: [["rice", "cup", "soup"], ["jeon", "fish"], ["jujube", "pear", "persimmon"]] },
  jesa: { kind: "table", rows: [["rice", "soup"], ["cup", "spoon"]] },
  jesa_jibang: { kind: "jibang" },
  // 집에서 49재를 지낼 때의 상이다. 밥과 국, 나물 셋, 과일 셋이다.
  jesa_49jae: { kind: "table", rows: [["rice", "soup"], ["namul", "namul", "namul"], ["apple", "pear", "persimmon"]] },
};

function jesaCard(kind: JesaPageKind, page: PublicPage, locale: SiteLocale): ShareCard {
  const texts = jesaPageTexts(kind, locale);
  if (!texts) throw new Error(`${locale} 의 제사 글이 없습니다`);
  return { file: fileOf(page), title: texts.heading, line: texts.shareLine, art: JESA_ART[kind] };
}

/** 이름 궁합 그림에 놓는 획수다. 좁은 칸이 없어 숫자가 크게 보인다. */
const NAME_CARD_STROKES = [7, 5, 8] as const;

/**
 * 해설 글 제목은 길어서 그림에는 앞의 물음만 쓴다. 「사주란? 네 기둥으로…」 면 「사주란?」 이다. 전체 제목은 `og:title` 에 있다.
 * 물음표가 가운데 없으면 쌍점이나 쉼표 앞까지만 쓴다. 쌍점 앞이 「수비학:」 처럼 짧으면 뜻이 모자라 다 쓴다.
 * 태국어는 띄어쓰기가 구절을 가른다. 한국어 두 토막은 두 줄에 다 들어가 토막 사이에서 줄만 바꾼다.
 */
function guideCardTitle(title: string, locale: SiteLocale): string {
  if (locale === "ko") return title.replace(/, (?=[^,]+$)/, ",\n");
  if (locale === "th") return title.split(" ")[0] ?? title;
  const heads = [/^.+?[?？](?=.)/, /^.{15,}?(?=: )/, /^[^:]+?(?=は?、|, )/];
  return heads.map((form) => form.exec(title)?.[0]).find((found) => found !== undefined) ?? title;
}

/** 도구 쪽과 짓는 법 쪽의 그림에 놓는 이름이다. 도구 쪽은 첫 화면 가운데의 보기 카드와 같다. */
const TOOL_CARD_NAME = 123;
const HOW_CARD_NAME = 42;

function koreanNameOf(id: number): KoreanName {
  const name = KOREAN_NAMES.find((one) => one.id === id);
  if (name === undefined) throw new Error(`${id}번 이름이 없습니다`);
  return name;
}

function nameLocaleOf(locale: SiteLocale): KoreanNameIndexedLocale {
  if (!isKoreanNameIndexedLocale(locale)) throw new Error(`${locale} 의 한국 이름 글이 없습니다`);
  return locale;
}

function nameArt(name: KoreanName, locale: KoreanNameIndexedLocale): ShareArt {
  const { reading, sound, meaning } = nameWords(name, locale, koreanNameTexts(locale));
  return { kind: "name", id: name.id, locale, words: [reading, sound, meaning, koreanNameCopy(locale).card.invite, `crossfate.app${koreanNameHref(locale)}`] };
}

/** 받은 이름 카드 주소의 그림이다. 카드 모양 셋이 한 장을 함께 쓴다. */
export function nameShareCard(name: KoreanName, locale: KoreanNameIndexedLocale): ShareCard {
  const { reading, meaning } = nameWords(name, locale, koreanNameTexts(locale));
  return { file: `name-${name.id}`, title: fmt(koreanNameCopy(locale).received.image, { name: reading }), line: meaning, art: nameArt(name, locale) };
}

/** `url` 을 적지 않아 받은 주소 그대로 다시 전해진다. */
export function nameCardPreview(name: KoreanName, locale: KoreanNameIndexedLocale, text: SharePreviewText): Pick<Metadata, "openGraph" | "twitter"> {
  return withText(nameShareCard(name, locale), locale, text, undefined);
}

/** 받은 띠 궁합 주소의 그림이다. 나와 상대가 바뀐 두 주소가 한 장을 함께 쓴다. */
export function pairShareCard({ a, b }: ZodiacPair, locale: ZodiacMatchLocale): ShareCard {
  const [low, high] = [Math.min(a, b), Math.max(a, b)];
  const { pair, said } = zodiacMatchUi(locale);
  return {
    file: `zodiac-pair-${low + 1}-${high + 1}`,
    title: fmt(pair, pairVars(signNames(locale), low, high)),
    line: said[verdictOf(low, high)],
    art: { kind: "pair", a: low, b: high },
  };
}

/** `url` 을 적지 않아 받은 주소 그대로 다시 전해진다. */
export function pairCardPreview(pair: ZodiacPair, locale: ZodiacMatchLocale, text: SharePreviewText): Pick<Metadata, "openGraph" | "twitter"> {
  return withText(pairShareCard(pair, locale), locale, text, undefined);
}

function dateToolArt(tool: DateTool, copy: DateToolCopy): ShareArt {
  if (tool === "manse") return exampleTypes();
  return tool === "iljin" ? { kind: "day" } : sonnalArt(monthOf("2027-01"), copy);
}

/** 화면의 보기 표와 같은 여덟 글자다. 화면처럼 시·일·월·연 차례로 놓는다. */
function exampleTypes(): ShareArt {
  const table = computeManseTable(EXAMPLE_BIRTH);
  if (!table.ok || table.hour === null) throw new Error("보기 날짜의 네 기둥을 얻지 못했습니다");
  return { kind: "types", pillars: [table.hour, table.day, table.month, table.year].map(({ pillar }) => pillar) };
}

function dateCopyOf(locale: SiteLocale): DateToolCopy {
  if (!isAppLocale(locale)) throw new Error(`${locale} 의 날짜 도구 글이 없습니다`);
  return dateToolCopy(locale);
}

function monthOf(slug: string): SonnalMonth {
  const month = sonnalMonthOf(slug);
  if (month === null) throw new Error(`${slug} 달력을 찾지 못했습니다`);
  return month;
}

/** 달 이름을 한 줄에 모은다. 달 이름은 언어에 따라 제목 앞이나 뒤에 온다. */
function brokenAround(title: string, name: string): string {
  return title.split(name).map((part) => part.trim()).map((part, i) => (i === 0 ? part : `${name}\n${part}`)).join("\n").trim();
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

/** 서기 4년이 쥐띠 해다. */
function ddiOfYear(year: number): DdiSlug {
  return DDI_SLUGS[(year - 4) % 12] ?? "rat";
}

/** 그달의 손 없는 날을 칠한 달력이다. */
function sonnalArt(month: SonnalMonth, { date }: DateToolCopy): ShareArt {
  const { days, sonFreeDays } = sonnalCalendar(month);
  return {
    kind: "month",
    label: dateWords(date, month).month,
    firstWeekday: days[0]?.weekday ?? 0,
    length: days.length,
    marked: sonFreeDays.map(({ day }) => day),
  };
}

/** 설 연휴 나흘과 일요일을 칠한 2월 달력이다. */
function seollalMonthArt({ date }: DateToolCopy): ShareArt {
  const days = CALENDAR_MONTHS[1]?.days ?? [];
  return {
    kind: "month",
    label: dateWords(date, "2027-02").month,
    firstWeekday: days[0]?.weekday ?? 0,
    length: days.length,
    marked: days.filter(isRestDay).map(({ day }) => day),
  };
}

/** 2027년 추석(음력 8월 15일)을 칠한 9월 달력이다. */
function chuseokMonthArt({ date }: DateToolCopy): ShareArt {
  const days = CALENDAR_MONTHS[8]?.days ?? [];
  return { kind: "month", label: dateWords(date, "2027-09").month, firstWeekday: days[0]?.weekday ?? 0, length: days.length, marked: [15] };
}

/** 그 페이지의 공유 그림 내용이다. 그림을 그리는 스크립트와 시험도 이 함수를 읽는다. */
export function shareCardOf(page: PublicPage, locale: SiteLocale): ShareCard {
  return CARD_OF_KIND[page.kind](page, locale);
}

/** 등록표 밖의 생년월일 입력 화면이다. 색인하지 않아도 링크로 주고받는다. */
export function birthShareCard(locale: SiteLocale): ShareCard {
  return { ...defaultShareCard(locale), file: "birth", title: getMessages(locale).ui.birth.submit };
}

/**
 * 궁합 초대 링크의 그림이다. 언어마다 한 장을 모든 초대 링크가 함께 써서 초대한 사람의 이름과 유형이 실리지 않는다.
 * 궁합판 글이 없는 언어는 기본 그림이다. 그런 언어에는 화면이 없다.
 */
export function inviteShareCard(locale: SiteLocale): ShareCard {
  const base = defaultShareCard(locale);
  if (!hasFriendBoardCopy(locale)) return base;
  return { ...base, file: "invite", title: friendBoardCopy(locale).cardTitle, art: { kind: "friends", names: ["mist-fox", "first-tiger", "jade-peacock"] } };
}

/** 만세력 결과에서 저장하고 보내는 일간 카드다. 생년월일은 받지 않는다. */
export function dayShareCard(stem: Stem, locale: AppLocale): ShareCard {
  const day = manseDayCopy(locale);
  const id = stemIdOf(stem);
  const { name, thing } = day.stems[id];
  return { file: dayCardFile(id), title: fmt(day.card.imageTitle, { name, thing }), line: day.title, art: { kind: "stem", stem, id, element: STEM_ELEMENT[stem] } };
}

/** 일간 카드 주소의 미리보기다. `url` 을 적지 않아 받은 주소 그대로 다시 전해진다. */
export function dayCardPreview(stem: Stem, locale: AppLocale, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const { card, stems } = manseDayCopy(locale);
  return withText(dayShareCard(stem, locale), locale, { title: fmt(card.shareTitle, stems[stemIdOf(stem)]), description }, undefined);
}

export interface SharePreviewText {
  /** 탭 제목을 그대로 넘긴다. 끝의 서비스 이름은 여기서 뗀다. */
  title: string;
  description: string;
}

/**
 * 공개 페이지의 `openGraph`·`twitter` 메타데이터다. `generateMetadata` 가 펼쳐 넣는다.
 * 주소는 루트 레이아웃의 `metadataBase` 가 절대 주소로 바꾼다. 등록표에 그 언어판이 없으면 기본 그림을 단다.
 * `ownImage` 는 공통 틀로 그리지 않은 그 화면만의 그림(1200x630 JPEG)이다. 있으면 카드 그림 대신 단다.
 * `ownUrl` 은 친구가 보낸 값까지 단 주소다. 메신저는 받은 주소와 `og:url` 이 다르면 `og:url` 의 카드를 읽기도 해서 그 값을 함께 적는다.
 * 부르는 쪽은 읽은 숫자로 주소를 다시 만들어 넘긴다. 받은 주소의 글자와 유입 표지는 옮기지 않는다. 검색의 대표 주소(canonical)는 따로다.
 */
export function sharePreview(page: PublicPage | null, locale: SiteLocale, text: SharePreviewText, ownImage?: string, ownUrl?: string): Pick<Metadata, "openGraph" | "twitter"> {
  const path = page?.paths.get(locale);
  const card = page && path !== undefined ? shareCardOf(page, locale) : defaultShareCard(locale);
  const preview = withText(card, locale, text, ownUrl ?? path);
  if (ownImage === undefined) return preview;
  return { ...preview, openGraph: { ...preview.openGraph, images: [{ url: ownImage, ...SHARE_PREVIEW_SIZE, type: "image/jpeg", alt: text.title }] } };
}

/** 색인하지 않는 해별 쪽이다. 여든 장을 그리지 않고 그 해의 띠를 그린 신년 그림을 함께 쓴다. */
export function signSharePreview(birthYear: number, locale: SiteLocale, text: SharePreviewText, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const page = findPublicPage(`newyear_ddi:${ddiOfYear(birthYear)}`);
  return withText(page?.paths.has(locale) ? shareCardOf(page, locale) : defaultShareCard(locale), locale, text, path);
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

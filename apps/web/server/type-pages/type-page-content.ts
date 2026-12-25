import { TYPE_KEYS } from "@crossfate/axes";
import type { DomainId, TypeKey } from "@crossfate/axes";
import { domainCopy, isNarrateLocale, typeNames, typePageSentences, type Locale, type TypeName, type TypePageSection } from "@crossfate/narrate";

import type { TypePageLocale } from "@/content/type-pages/locales";
import type { TypePageCopy } from "@/content/type-pages/type-pages.ko";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { fromSlug, toSlug } from "@/lib/typeSlug";
import type { CopyCheck } from "@/server/guides/guide-copy";
import type { FaqItem } from "@/server/seo/json-ld";

import { SYSTEM_ORDER } from "./system-values";
import type { SystemId } from "./system-values";
import { TYPE_PAGE_PACKS } from "./type-page-packs";
import type { TypePagePack } from "./type-page-packs";
import { LEADING_LIFT_MIN, getTypeProfiles, typeProfile } from "./type-profiles";
import type { TypeProfile, TypeProfilesFile } from "./type-profiles";

const KEY_BY_SLUG: ReadonlyMap<string, TypeKey> = new Map(
  Object.entries(typeNames("ko")).map(([typeKey, type]) => [toSlug(type.name), typeKey]),
);

/** 한국어 유형 slug 로 유형 키를 찾는다. 인코딩 형과 디코딩 형 slug 를 모두 받는다. */
export function typeKeyForSlug(slug: string): TypeKey | null {
  const direct = KEY_BY_SLUG.get(slug);
  if (direct !== undefined) return direct;
  try {
    return KEY_BY_SLUG.get(toSlug(fromSlug(slug))) ?? null;
  } catch {
    // 깨진 퍼센트 인코딩(예: `%E0%A4%A`)은 decodeURIComponent 가 던진다. 없는 slug 로 본다.
    return null;
  }
}

export function typePageHeading(typeKey: TypeKey, locale: TypePageLocale = "ko"): string {
  return typeNames(locale)[typeKey]?.name ?? "";
}

export function typeTagline(typeKey: TypeKey, locale: TypePageLocale): string {
  return typeNames(locale)[typeKey]?.blurb ?? "";
}

export function typePageSlug(typeKey: TypeKey, locale: TypePageLocale = "ko"): string {
  return toSlug(typePageHeading(typeKey, locale));
}

export function typePagePath(typeKey: TypeKey, locale: TypePageLocale = "ko"): string {
  return publicPath(locale, `/type/${typePageSlug(typeKey, locale)}`);
}

export function typeIndexPath(locale: TypePageLocale = "ko"): string {
  return publicPath(locale, "/type");
}

const OTHER_TYPE_COUNT = 8;
/** 키 순서에서 이웃한 유형은 성격이 비슷하다. 다섯 칸씩 건너 골라 여러 성격이 섞이게 한다. 32 와 서로소라 겹치지 않는다. */
const OTHER_TYPE_STRIDE = 5;

/**
 * 유형 쪽 아래에 거는 다른 유형이다. 쪽마다 다르게 골라 서른두 쪽이 저마다 여덟 번씩 걸린다.
 * 어느 쪽에서나 같은 여덟을 걸면 나머지는 목록에서만 닿는다.
 */
export function otherTypes(typeKey: TypeKey, locale: Locale): readonly TypeName[] {
  const names = typeNames(locale);
  const at = TYPE_KEYS.indexOf(typeKey);
  return Array.from({ length: OTHER_TYPE_COUNT }, (_, n) => TYPE_KEYS[(at + (n + 1) * OTHER_TYPE_STRIDE) % TYPE_KEYS.length])
    .map((key) => (key === undefined ? undefined : names[key]))
    .filter((type) => type !== undefined);
}

export interface TypeDomainBody {
  headline: string;
  copy: string;
  points: readonly string[];
}

/** 성격(영역 A)·애정(C)·직업(D)·재물운(B)·흐름(E) 다섯 절이 읽는 유형 페이지 문장 목록이다. */
const SENTENCE_SECTION: Partial<Record<DomainId, TypePageSection>> = {
  A: "personality",
  C: "love",
  D: "career",
  B: "wealth",
  E: "flow",
};

/**
 * 유형 페이지 영역 절의 첫 문단·설명 문단·짚을 점 목록이다.
 * 문장 자료가 있는 언어(`isNarrateLocale`)의 다섯 절은 새로 쓴 문장을 덮어쓴 `typePageSentences` 를 `[headline, copy, ...points]` 순서로 읽는다.
 * 그 밖의 언어는 `domainCopy` 글 그대로다.
 */
export function typeDomainBody(domain: DomainId, side: number, typeKey: TypeKey, locale: Locale): TypeDomainBody {
  const copy = domainCopy(domain, side, locale);
  const section = SENTENCE_SECTION[domain];
  if (section === undefined || !isNarrateLocale(locale)) {
    return { headline: copy.headline, copy: copy.copy, points: copy.points };
  }
  const [headline = copy.headline, body = copy.copy, ...points] = typePageSentences(typeKey, section, locale);
  return { headline, copy: body, points };
}

export interface TypeSystemRow {
  system: SystemId;
  name: string;
  valueLabels: readonly string[];
  body: string;
}

const valueLabelsOf = (typeKey: TypeKey, system: SystemId, locale: TypePageLocale): readonly string[] =>
  typeProfile(typeKey).leading[system].map((value) => TYPE_PAGE_PACKS[locale].valueLabels[system][value] ?? "");

/** 네 체계를 `SYSTEM_ORDER` 순서로 낸다. 문구가 없는 유형이면 풀이는 빈 문자열이다. */
export function typeSystemRows(typeKey: TypeKey, locale: TypePageLocale = "ko"): readonly TypeSystemRow[] {
  const pack = TYPE_PAGE_PACKS[locale];
  return SYSTEM_ORDER.map((system) => ({
    system,
    name: pack.systemNames[system],
    valueLabels: valueLabelsOf(typeKey, system, locale),
    body: pack.types[typeKey]?.systems[system] ?? "",
  }));
}

export function typeSystemValueLine(row: TypeSystemRow, locale: TypePageLocale = "ko"): string {
  return row.valueLabels.join(TYPE_PAGE_PACKS[locale].listSeparator);
}

/** 유형 문구의 질문 둘 뒤에 모든 유형이 같은 고정 질문을 붙인다. 문구가 없는 유형이면 빈 목록이다. */
export function typeFaqItems(typeKey: TypeKey, locale: TypePageLocale = "ko"): readonly FaqItem[] {
  const pack = TYPE_PAGE_PACKS[locale];
  const copy = pack.types[typeKey];
  return copy === undefined ? [] : [...copy.faq, pack.ui.faqFixed];
}

/** 뒷붙이(` - 교차운세`) 앞 꼴이다. 붙이는 쪽은 `generateMetadata` 와 `publicPageTitle` 이다. */
export function typePageTitle(typeKey: TypeKey, locale: TypePageLocale = "ko"): string {
  return fmt(TYPE_PAGE_PACKS[locale].titleTemplate, {
    name: typePageHeading(typeKey, locale),
    saju: valueLabelsOf(typeKey, "saju", locale)[0] ?? "",
    western: valueLabelsOf(typeKey, "western", locale)[0] ?? "",
  });
}

export function typePageDescription(typeKey: TypeKey, locale: TypePageLocale = "ko"): string {
  const pack = TYPE_PAGE_PACKS[locale];
  const firstLabels = SYSTEM_ORDER.map((system) => valueLabelsOf(typeKey, system, locale)[0] ?? "");
  return fmt(pack.descriptionTemplate, {
    name: typePageHeading(typeKey, locale),
    values: firstLabels.join(pack.listSeparator),
    examples: typeProfile(typeKey).examples.length > 0 ? pack.descriptionExamples : "",
  });
}

const MASK = "◇";

/** 그 유형 끌린 값의 라벨과 짧은 이름이다. 긴 이름부터 가려야 `일간 정화` 가 `일간 ◇` 로 남지 않는다. */
function leadingNames(profile: TypeProfile, system: SystemId, pack: TypePagePack): readonly string[] {
  const ids = profile.leading[system];
  const names = [
    ...ids.map((id) => pack.valueLabels[system][id] ?? ""),
    ...ids.map((id) => pack.valueShort[system][id] ?? ""),
  ].filter((name) => name !== "");
  return [...new Set(names)].sort((a, b) => b.length - a.length);
}

const maskNames = (text: string, names: readonly string[]): string => names.reduce((rest, name) => rest.split(name).join(MASK), text);


/** 그 유형 그 체계 끌린 값 가운데 끌림이 `LEADING_LIFT_MIN` 미만인 값이다. 통계 칸이 없으면 약하다고 보지 않는다. */
function weakLeadingIds(profile: TypeProfile, system: SystemId): readonly string[] {
  return profile.leading[system].filter((id) => {
    const stat = profile.systems[system].find((item) => item.value === id);
    return stat !== undefined && stat.lift < LEADING_LIFT_MIN;
  });
}

/** 글이 그 값을 가리키는 이름이다. 수비학 짧은 이름은 숫자 하나라 다른 숫자에 걸리므로 라벨(`생명수 7`)만 쓴다. */
const mentionNames = (pack: TypePagePack, system: SystemId, id: string): readonly string[] =>
  system === "numerology" ? [pack.valueLabels[system][id] ?? ""] : [pack.valueShort[system][id] ?? "", pack.valueLabels[system][id] ?? ""];

/**
 * 끌림이 `LEADING_LIFT_MIN` 미만인 값은 `chooseLeading` 이 하나도 못 고른 체계에서 가장 큰 값일 뿐이라 평균보다 조금 높을 뿐이다.
 * 그런 값을 `strongWords` 낱말로 말하면 통계보다 세게 말한 것이다. 문구를 훑어 걸린 낱말을 언어 묶음에 더한다.
 */
const strongWordIn = (pack: TypePagePack, text: string): string | undefined => pack.strongWords.find((word) => text.includes(word));

/**
 * 문구 32개가 ADR-0032 2.2 규칙을 지키는지 본다. 위반마다 `<유형 키>: <이유>` 한 줄이고 지키면 빈 목록이다.
 * 규칙: 32 키가 모두 있고 그 밖 키가 없다 / 풀이·질문·답이 비지 않았다 / 풀이마다 그 체계 끌린 값의 짧은 이름이 모두 든다 /
 * 첫째 질문에 유형 이름과 사주 첫 값이 든다 / 둘째 질문에 서양·수비학·태국 값 이름 하나가 든다 /
 * 네 체계 절 본문이 유형끼리 다르다 / 값 이름을 가린 풀이가 같은 체계의 다른 유형과 같지 않다(같은 틀 복사) /
 * 끌림이 `LEADING_LIFT_MIN` 미만인 값의 체계 풀이와 그 값을 말하는 FAQ 답에 그 언어의 `strongWords` 가 없다(통계보다 세게 말하지 않는다).
 */
export function validateTypePageCopy(
  copyOrDefault?: Readonly<Record<TypeKey, TypePageCopy>>,
  profiles: TypeProfilesFile = getTypeProfiles(),
  locale: TypePageLocale = "ko",
): readonly string[] {
  const pack = TYPE_PAGE_PACKS[locale];
  const copy = copyOrDefault ?? pack.types;
  const problems: string[] = [];
  for (const typeKey of Object.keys(copy)) {
    if (!TYPE_KEYS.includes(typeKey)) problems.push(`${typeKey}: 유형 키가 아니다`);
  }
  const sections = new Map<string, TypeKey>();
  const masked = new Map<string, TypeKey>();
  for (const typeKey of TYPE_KEYS) {
    const typeCopy = copy[typeKey];
    if (typeCopy === undefined) {
      problems.push(`${typeKey}: 문구가 없다`);
      continue;
    }
    for (const system of SYSTEM_ORDER) {
      if (typeCopy.systems[system].trim() === "") problems.push(`${typeKey}: ${pack.systemNames[system]} 풀이가 비었다`);
    }
    typeCopy.faq.forEach((item, index) => {
      if (item.question.trim() === "") problems.push(`${typeKey}: FAQ ${index + 1} 질문이 비었다`);
      if (item.answer.trim() === "") problems.push(`${typeKey}: FAQ ${index + 1} 답이 비었다`);
    });

    const section = SYSTEM_ORDER.map((system) => typeCopy.systems[system]).join("\n");
    const sameSection = sections.get(section);
    if (sameSection === undefined) sections.set(section, typeKey);
    else problems.push(`${typeKey}: 네 체계 풀이가 ${sameSection} 와 같다`);

    const profile = profiles.types[typeKey];
    if (profile === undefined) {
      problems.push(`${typeKey}: 통계가 없다`);
      continue;
    }
    for (const system of SYSTEM_ORDER) {
      const body = typeCopy.systems[system];
      for (const id of profile.leading[system]) {
        const short = pack.valueShort[system][id] ?? "";
        if (!body.includes(short)) problems.push(`${typeKey}: ${pack.systemNames[system]} 풀이에 ${short} 이(가) 없다`);
      }
      const maskedBody = `${system}\n${maskNames(body, leadingNames(profile, system, pack))}`;
      const sameBody = masked.get(maskedBody);
      if (sameBody === undefined) masked.set(maskedBody, typeKey);
      else problems.push(`${typeKey}: ${pack.systemNames[system]} 풀이가 ${sameBody} 와 값 이름만 다르다`);

      for (const id of weakLeadingIds(profile, system)) {
        const short = pack.valueShort[system][id] ?? "";
        const bodyWord = strongWordIn(pack, body);
        if (bodyWord !== undefined) problems.push(`${typeKey}: ${pack.systemNames[system]} 풀이가 끌림 ${LEADING_LIFT_MIN} 미만인 ${short} 을(를) 센 말 "${bodyWord}" 로 풀었다`);
        const names = mentionNames(pack, system, id).filter((name) => name !== "");
        typeCopy.faq.forEach((item, index) => {
          if (!names.some((name) => `${item.question}\n${item.answer}`.includes(name))) return;
          const faqWord = strongWordIn(pack, item.answer);
          if (faqWord !== undefined) problems.push(`${typeKey}: FAQ ${index + 1} 답이 끌림 ${LEADING_LIFT_MIN} 미만인 ${short} 을(를) 센 말 "${faqWord}" 로 말한다`);
        });
      }
    }

    const [first, second] = typeCopy.faq;
    const sajuFirst = pack.valueShort.saju[profile.leading.saju[0] ?? ""] ?? "";
    if (!first.question.includes(typePageHeading(typeKey, locale)) || !first.question.includes(sajuFirst)) {
      problems.push(`${typeKey}: FAQ 1 질문에 유형 이름과 ${sajuFirst} 이(가) 모두 있어야 한다`);
    }
    const otherNames = (["western", "numerology", "thai"] as const).flatMap((system) =>
      profile.leading[system].map((id) => pack.valueLabels[system][id] ?? ""),
    );
    if (!otherNames.some((name) => second.question.includes(name))) {
      problems.push(`${typeKey}: FAQ 2 질문에 ${otherNames.join(", ")} 가운데 하나가 있어야 한다`);
    }
  }
  return problems;
}

/** 서버 번들이 `node:fs` 를 끌어오지 않게 `check` 기본값을 두지 않는다. 시험·스크립트가 `conventionsCopyCheck()` 를 넘긴다. */
export function typePageCopyViolations(
  copy: Readonly<Record<TypeKey, TypePageCopy>> = TYPE_PAGE_PACKS.ko.types,
  check?: CopyCheck,
): readonly { typeKey: TypeKey | null; field: string; rule: string; detail: string }[] {
  if (check === undefined) throw new Error("check 를 넘겨야 한다. 기본값 conventionsCopyCheck() 는 node:fs 를 쓴다.");
  const violations: { typeKey: TypeKey | null; field: string; rule: string; detail: string }[] = [];
  const run = (typeKey: TypeKey | null, field: string, text: string, allowed: readonly string[]): void => {
    const id = typeKey === null ? `ui#${field}` : `${typeKey}#${field}`;
    for (const reason of check({ id, text, lang: "ko" })) {
      if (allowed.includes(reason)) continue;
      const colon = reason.indexOf(":");
      violations.push({
        typeKey,
        field,
        rule: colon < 0 ? reason : reason.slice(0, colon),
        detail: colon < 0 ? "" : reason.slice(colon + 1).trim(),
      });
    }
  };

  for (const [typeKey, typeCopy] of Object.entries(copy)) {
    for (const system of SYSTEM_ORDER) run(typeKey, `systems.${system}`, typeCopy.systems[system], []);
    typeCopy.faq.forEach((item, index) => {
      run(typeKey, `faq${index}.question`, item.question, []);
      run(typeKey, `faq${index}.answer`, item.answer, []);
    });
    run(typeKey, "title", typePageTitle(typeKey), []);
    run(typeKey, "description", typePageDescription(typeKey), []);
  }
  for (const [field, text] of uiCopyFields()) run(null, field, text, UI_ALLOWED_REASONS);
  return violations;
}

/**
 * 고정 문구 넷(`systemsHeading`·`systemsLead`·`exampleHeading`·`exampleLead`)은 UX 명세가 글자 그대로 두라고 한 문구인데
 * `이 유형` 이 AI 투 목록에 걸린다. Product 가 문구나 검사기를 고치면 이 예외를 뺀다(impl TASK-1 D1).
 */
const UI_ALLOWED_REASONS: readonly string[] = ["AI 투 표현: 이 유형"];

/** 고정 문구의 글 칸 전부를 `[칸 이름, 글]` 로 낸다. 중첩인 `faqFixed` 는 `faqFixed.question` 꼴이다. */
function uiCopyFields(): readonly (readonly [string, string])[] {
  return Object.entries(TYPE_PAGE_PACKS.ko.ui).flatMap(([field, value]) =>
    typeof value === "string"
      ? [[field, value] as const]
      : Object.entries(value).map(([inner, text]) => [`${field}.${inner}`, String(text)] as const),
  );
}

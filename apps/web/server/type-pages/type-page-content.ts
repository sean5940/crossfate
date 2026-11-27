import { TYPE_KEYS } from "@crossfate/axes";
import type { DomainId, TypeKey } from "@crossfate/axes";
import { domainCopy, typeNames, typePageSentences, type Locale, type TypePageSection } from "@crossfate/narrate";

import { TYPE_PAGE_COPY_KO, TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import type { TypePageCopy } from "@/content/type-pages/type-pages.ko";
import { publicPath } from "@/i18n/public-path";
import { fromSlug, toSlug } from "@/lib/typeSlug";
import type { CopyCheck } from "@/server/guides/guide-copy";
import type { FaqItem } from "@/server/seo/json-ld";

import { SYSTEM_NAMES_KO, SYSTEM_ORDER, SYSTEM_VALUE_LABELS_KO, SYSTEM_VALUE_SHORT_KO } from "./system-values";
import type { SystemId } from "./system-values";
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

export function typePageHeading(typeKey: TypeKey): string {
  return typeNames("ko")[typeKey]?.name ?? "";
}

export function typeTagline(typeKey: TypeKey, locale: "ko"): string {
  return typeNames(locale)[typeKey]?.blurb ?? "";
}

export function typePageSlug(typeKey: TypeKey): string {
  return toSlug(typePageHeading(typeKey));
}

export function typePagePath(typeKey: TypeKey): string {
  return publicPath("ko", `/type/${typePageSlug(typeKey)}`);
}

export function typeIndexPath(): string {
  return publicPath("ko", "/type");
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
 * 한국어·영어 다섯 절은 새로 쓴 문장을 덮어쓴 `typePageSentences` 를 `[headline, copy, ...points]` 순서로 읽는다.
 * 그 밖의 언어는 `domainCopy` 글 그대로다.
 */
export function typeDomainBody(domain: DomainId, side: number, typeKey: TypeKey, locale: Locale): TypeDomainBody {
  const copy = domainCopy(domain, side, locale);
  const section = SENTENCE_SECTION[domain];
  if (section === undefined || (locale !== "ko" && locale !== "en")) {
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

const valueLabelsOf = (typeKey: TypeKey, system: SystemId): readonly string[] =>
  typeProfile(typeKey).leading[system].map((value) => SYSTEM_VALUE_LABELS_KO[system][value] ?? "");

/** 네 체계를 `SYSTEM_ORDER` 순서로 낸다. 문구가 없는 유형이면 풀이는 빈 문자열이다. */
export function typeSystemRows(typeKey: TypeKey): readonly TypeSystemRow[] {
  return SYSTEM_ORDER.map((system) => ({
    system,
    name: SYSTEM_NAMES_KO[system],
    valueLabels: valueLabelsOf(typeKey, system),
    body: TYPE_PAGE_COPY_KO[typeKey]?.systems[system] ?? "",
  }));
}

export function typeSystemValueLine(row: TypeSystemRow): string {
  return row.valueLabels.join(", ");
}

/** 유형 문구의 질문 둘 뒤에 모든 유형이 같은 고정 질문을 붙인다. 문구가 없는 유형이면 빈 목록이다. */
export function typeFaqItems(typeKey: TypeKey): readonly FaqItem[] {
  const copy = TYPE_PAGE_COPY_KO[typeKey];
  return copy === undefined ? [] : [...copy.faq, TYPE_PAGE_UI_COPY_KO.faqFixed];
}

/** 뒷붙이(` - 교차운세`) 앞 꼴이다. 붙이는 쪽은 `generateMetadata` 와 `publicPageTitle` 이다. */
export function typePageTitle(typeKey: TypeKey): string {
  return `${typePageHeading(typeKey)}: 사주 ${valueLabelsOf(typeKey, "saju")[0] ?? ""}·${valueLabelsOf(typeKey, "western")[0] ?? ""} 유형 풀이`;
}

export function typePageDescription(typeKey: TypeKey): string {
  const firstLabels = SYSTEM_ORDER.map((system) => valueLabelsOf(typeKey, system)[0] ?? "");
  const withExamples = typeProfile(typeKey).examples.length > 0 ? "와 생년월일 예시" : "";
  return `사주·서양 점성술·수비학·태국 점성술로 본 ${typePageHeading(typeKey)}. ${firstLabels.join(", ")}에서 자주 나오는 유형의 풀이${withExamples}를 볼 수 있어요.`;
}

const MASK = "◇";

/** 그 유형 끌린 값의 라벨과 짧은 이름이다. 긴 이름부터 가려야 `일간 정화` 가 `일간 ◇` 로 남지 않는다. */
function leadingNames(profile: TypeProfile, system: SystemId): readonly string[] {
  const ids = profile.leading[system];
  const names = [
    ...ids.map((id) => SYSTEM_VALUE_LABELS_KO[system][id] ?? ""),
    ...ids.map((id) => SYSTEM_VALUE_SHORT_KO[system][id] ?? ""),
  ].filter((name) => name !== "");
  return [...new Set(names)].sort((a, b) => b.length - a.length);
}

const maskNames = (text: string, names: readonly string[]): string => names.reduce((rest, name) => rest.split(name).join(MASK), text);

/**
 * 끌림이 `LEADING_LIFT_MIN` 미만인 값은 `chooseLeading` 이 하나도 못 고른 체계에서 가장 큰 값일 뿐이라 평균보다 조금 높을 뿐이다.
 * 그런 값을 이 낱말로 말하면 통계보다 세게 말한 것이다. 문구를 훑어 걸린 낱말을 더한다.
 */
export const STRONG_CLAIM_WORDS: readonly string[] = [
  "눈에 띄게",
  "가장 눈에 띄",
  "두드러지",
  "훨씬",
  "가장 자주",
  "가장 많이",
  "가장 앞서",
  "압도적",
  "대부분",
  "월등",
  "단연",
];

/** 그 유형 그 체계 끌린 값 가운데 끌림이 `LEADING_LIFT_MIN` 미만인 값이다. 통계 칸이 없으면 약하다고 보지 않는다. */
function weakLeadingIds(profile: TypeProfile, system: SystemId): readonly string[] {
  return profile.leading[system].filter((id) => {
    const stat = profile.systems[system].find((item) => item.value === id);
    return stat !== undefined && stat.lift < LEADING_LIFT_MIN;
  });
}

/** 글이 그 값을 가리키는 이름이다. 수비학 짧은 이름은 숫자 하나라 다른 숫자에 걸리므로 라벨(`생명수 7`)만 쓴다. */
const mentionNames = (system: SystemId, id: string): readonly string[] =>
  system === "numerology" ? [SYSTEM_VALUE_LABELS_KO[system][id] ?? ""] : [SYSTEM_VALUE_SHORT_KO[system][id] ?? "", SYSTEM_VALUE_LABELS_KO[system][id] ?? ""];

const strongWordIn = (text: string): string | undefined => STRONG_CLAIM_WORDS.find((word) => text.includes(word));

/**
 * 문구 32개가 ADR-0032 2.2 규칙을 지키는지 본다. 위반마다 `<유형 키>: <이유>` 한 줄이고 지키면 빈 목록이다.
 * 규칙: 32 키가 모두 있고 그 밖 키가 없다 / 풀이·질문·답이 비지 않았다 / 풀이마다 그 체계 끌린 값의 짧은 이름이 모두 든다 /
 * 첫째 질문에 유형 이름과 사주 첫 값이 든다 / 둘째 질문에 서양·수비학·태국 값 이름 하나가 든다 /
 * 네 체계 절 본문이 유형끼리 다르다 / 값 이름을 가린 풀이가 같은 체계의 다른 유형과 같지 않다(같은 틀 복사) /
 * 끌림이 `LEADING_LIFT_MIN` 미만인 값의 체계 풀이와 그 값을 말하는 FAQ 답에 `STRONG_CLAIM_WORDS` 가 없다(통계보다 세게 말하지 않는다).
 */
export function validateTypePageCopy(
  copy: Readonly<Record<TypeKey, TypePageCopy>> = TYPE_PAGE_COPY_KO,
  profiles: TypeProfilesFile = getTypeProfiles(),
): readonly string[] {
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
      if (typeCopy.systems[system].trim() === "") problems.push(`${typeKey}: ${SYSTEM_NAMES_KO[system]} 풀이가 비었다`);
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
        const short = SYSTEM_VALUE_SHORT_KO[system][id] ?? "";
        if (!body.includes(short)) problems.push(`${typeKey}: ${SYSTEM_NAMES_KO[system]} 풀이에 ${short} 이(가) 없다`);
      }
      const maskedBody = `${system}\n${maskNames(body, leadingNames(profile, system))}`;
      const sameBody = masked.get(maskedBody);
      if (sameBody === undefined) masked.set(maskedBody, typeKey);
      else problems.push(`${typeKey}: ${SYSTEM_NAMES_KO[system]} 풀이가 ${sameBody} 와 값 이름만 다르다`);

      for (const id of weakLeadingIds(profile, system)) {
        const short = SYSTEM_VALUE_SHORT_KO[system][id] ?? "";
        const bodyWord = strongWordIn(body);
        if (bodyWord !== undefined) problems.push(`${typeKey}: ${SYSTEM_NAMES_KO[system]} 풀이가 끌림 ${LEADING_LIFT_MIN} 미만인 ${short} 을(를) 센 말 "${bodyWord}" 로 풀었다`);
        const names = mentionNames(system, id).filter((name) => name !== "");
        typeCopy.faq.forEach((item, index) => {
          if (!names.some((name) => `${item.question}\n${item.answer}`.includes(name))) return;
          const faqWord = strongWordIn(item.answer);
          if (faqWord !== undefined) problems.push(`${typeKey}: FAQ ${index + 1} 답이 끌림 ${LEADING_LIFT_MIN} 미만인 ${short} 을(를) 센 말 "${faqWord}" 로 말한다`);
        });
      }
    }

    const [first, second] = typeCopy.faq;
    const sajuFirst = SYSTEM_VALUE_SHORT_KO.saju[profile.leading.saju[0] ?? ""] ?? "";
    if (!first.question.includes(typePageHeading(typeKey)) || !first.question.includes(sajuFirst)) {
      problems.push(`${typeKey}: FAQ 1 질문에 유형 이름과 ${sajuFirst} 이(가) 모두 있어야 한다`);
    }
    const otherNames = (["western", "numerology", "thai"] as const).flatMap((system) =>
      profile.leading[system].map((id) => SYSTEM_VALUE_LABELS_KO[system][id] ?? ""),
    );
    if (!otherNames.some((name) => second.question.includes(name))) {
      problems.push(`${typeKey}: FAQ 2 질문에 ${otherNames.join(", ")} 가운데 하나가 있어야 한다`);
    }
  }
  return problems;
}

/** 서버 번들이 `node:fs` 를 끌어오지 않게 `check` 기본값을 두지 않는다. 시험·스크립트가 `conventionsCopyCheck()` 를 넘긴다. */
export function typePageCopyViolations(
  copy: Readonly<Record<TypeKey, TypePageCopy>> = TYPE_PAGE_COPY_KO,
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
  return Object.entries(TYPE_PAGE_UI_COPY_KO).flatMap(([field, value]) =>
    typeof value === "string"
      ? [[field, value] as const]
      : Object.entries(value).map(([inner, text]) => [`${field}.${inner}`, String(text)] as const),
  );
}

// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 세부형 문장을 바꾸기 전 판의 값(기준 파일)을 읽고 바꾼 판의 값과 견준다(ADR-0039 2.7·6절).
// `dump-subtype-regression` 스크립트가 Node 로 직접 읽으므로 새 모듈은 상대 경로로 가져오고 타입만 가져올 때는 `import type` 으로 적는다.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { DomainId, TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";
import { RESULT_SECTION_TYPE_PAGE_SECTION } from "../server/result-view/follow-type-page";
import { selectReactionItemsFor } from "../server/result-view/reaction-items";
import { buildResultReading } from "../server/result-view/result-reading";
import type { ReadingSentence, SentenceSource } from "../server/result-view/result-reading-source";
import {
  isTypeSentenceItemKey,
  isTypeSentenceSource,
  SUBTYPE_SYSTEM,
  typeSentenceIndexOf,
  variantOfSource,
  WEALTH_SECTION_ID,
} from "../server/result-view/subtypes";
import { timingItemKey } from "../server/result-view/timing-item";
import { isDividedType } from "../../../packages/axes/src/subtypes";
import { normalizeSentenceForOverlap } from "../../../packages/narrate/src/subtypes/subtype-sentences";
import type { SubtypeSection } from "../../../packages/narrate/src/subtypes/subtype-sentences";
import { TYPE_PAGE_FIXES, TYPE_PAGE_SECTIONS } from "../../../packages/narrate/src/subtypes/type-page-fixes";
import type { TypePageFixes, TypePageSection } from "../../../packages/narrate/src/subtypes/type-page-fixes";
import type { BaseNarrateLocale as NarrateLocale } from "../../../packages/narrate/src/rich/locales";
import { REGRESSION_LOCALES, REGRESSION_REFERENCE_TEXT, REGRESSION_REFERENCE_TIME } from "./judgment-regression";
import { readPinnedNodeVersion } from "./pinned-node";
import { SUBTYPE_REGRESSION_PAIRS, subtypeFixtureInputs, subtypeKindFixtures } from "./subtype-sample";
import type { SubtypeKindFixture } from "./subtype-sample";

/** 기준 파일 경로(저장소 뿌리 기준). */
export const SUBTYPE_REGRESSION_BASE_PATH: string = "apps/web/test-support/__fixtures__/subtype-regression-base.json";

/** 바꾸기 전 코드에서 만든 결과 행 덤프 경로(저장소 뿌리 기준). 대유형마다 하나, 32행이다. */
export const LEGACY_SUBTYPE_RESULTS_PATH: string = "apps/web/test-support/__fixtures__/legacy-subtype-results.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 기준 파일을 뽑는 고정 Node 판이다. 저장소 뿌리 `.nvmrc` 에서 읽는다. */
export const PINNED_NODE_VERSION: string = readPinnedNodeVersion(REPO_ROOT);

/** 인수 시험 해시를 뽑는 두 뿌리와, 해시에서 뺄 이 에픽의 인수 시험 경로 조각이다. */
const ACCEPTANCE_ROOTS = ["test/acceptance", "integration_test/acceptance"] as const;
const OWN_EPIC_DIR = "epic-20261116-i3";

/** 유형 페이지 한 쪽의 주소와 메타 제목·설명이다. */
export interface TypePageMetaEntry {
  path: string;
  title: string;
  description: string;
}

/** 유형 페이지 다섯 절(성격·애정·직업·재물·흐름, 화면 순서)이다. narrate 의 정의를 시험 쪽 import 경로에 그대로 다시 내보낸다. */
export { TYPE_PAGE_SECTIONS };
export type { TypePageSection };

/** 절이 읽는 영역과, 유형 키(`A-B-C-D-E` 순)에서 그 영역 칸의 자리·양수 쪽 값이다. `page.tsx` 의 `DOMAIN_ORDER` 와 같은 규칙이다. */
const SECTION_DOMAIN: Readonly<Record<TypePageSection, { domain: DomainId; slot: number; positive: string }>> = {
  personality: { domain: "A", slot: 0, positive: "발산" },
  love: { domain: "C", slot: 2, positive: "속전" },
  career: { domain: "D", slot: 3, positive: "확장" },
  wealth: { domain: "B", slot: 1, positive: "순환" },
  flow: { domain: "E", slot: 4, positive: "만기" },
};

/** 기준 파일이 허용 키를 담는 여섯 이벤트다. */
const ANALYTICS_REGRESSION_EVENTS = [
  "type_page_view",
  "calc_start",
  "result_view",
  "trait_feedback",
  "checkout_view",
  "purchase_button_click",
] as const;
export type AnalyticsRegressionEvent = (typeof ANALYTICS_REGRESSION_EVENTS)[number];

export interface PersonalRegression {
  typeName: string;
  otherSections: Readonly<Record<string, readonly { source: SentenceSource; text: string }[]>>;
  nonTypeSentencesInSubtypeSections: readonly { section: string; source: SentenceSource; text: string }[];
  /** 성격 설명(`features`·`others`, 문서 순서)과 재물 구획의 문장 전부. 나눌 수 없는 대유형의 픽스처에서만 통째로 견준다. */
  subtypeSections: {
    personality: readonly { source: SentenceSource; text: string }[];
    wealth: readonly { source: SentenceSource; text: string }[];
  };
  /** 화면이 내는 반응 항목(`selectReactionItems` + 시기 항목). `variant` 는 세부형 문장 항목의 세부형 코드이고 그 밖은 null 이다. */
  reactionItems: readonly { itemKey: string; text: string; variant: string | null }[];
}

export interface CompatRegression {
  bodyText: string;
  /**
   * 기준 파일에는 담지 않는다(공유 그림 해시는 `share-image-baseline.json` 이 맡는다). 그리는 쪽이 `CompatRender` 로 낼 때만 채운다.
   * `subtype-plain-renderer.ts` 의 반환 타입 표기가 `CompatRegression` 이라 칸 자체는 선택으로 남긴다.
   */
  shareImageSha256?: string;
}

/** 그리는 쪽이 궁합 한 쌍에서 내는 값이다. 본문 글에 공유 그림 해시가 붙는다. 기준 파일에는 본문 글만 담는다. */
export type CompatRender = CompatRegression;

export interface SubtypeRegressionBase {
  baseCommit: string;
  /** 기준을 뽑은 커밋이다. `baseCommit` 과 같은 40자 sha 이고 바꾼 판에서는 `HEAD` 다. */
  sourceCommit: string;
  referenceTime: string;
  /** 기준을 뽑은 실행 환경이다. */
  nodeVersion: string;
  platform: string;
  arch: string;
  personal: { [inputId: string]: { [locale: string]: PersonalRegression } };
  compat: { [pairId: string]: { [locale: string]: CompatRegression } };
  /** 본문 글. 그 로캘 페이지가 없으면 칸이 없다. */
  typePages: { [typeKey: string]: { [locale: string]: string } };
  /** 유형 페이지 다섯 절의 문장 목록이다. 절마다 `[headline, copy, ...points]` 순서이고 유형 페이지 영역 절이 그리는 글이다. */
  typePageSentences: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, Readonly<Record<TypePageSection, readonly string[]>>>>>>;
  /** 유형 페이지 메타(`generateMetadata` 의 제목·설명)다. 로캘 → 유형 키 순이다. 렌더러가 메서드를 주지 않으면 비어 있다. */
  typePageMeta: Readonly<Record<NarrateLocale, Readonly<Partial<Record<TypeKey, TypePageMetaEntry>>>>>;
  /** 렌더한 유형 페이지의 `data-ux-key` 값 목록(나온 순서, 중복 포함)이다. 로캘 → 유형 키 순이다. 렌더러가 메서드를 주지 않으면 비어 있다. */
  typePageUxKeys: Readonly<Record<NarrateLocale, Readonly<Partial<Record<TypeKey, readonly string[]>>>>>;
  /** 여섯 이벤트가 허용하는 매개변수 키 목록이다(`ANALYTICS_EVENT_PARAMS` 의 복사). */
  analyticsEventParams: Readonly<Record<AnalyticsRegressionEvent, readonly string[]>>;
  /** 인수 시험 파일 경로(저장소 뿌리 기준 `/` 경로) → 원본 바이트 sha256. 이 에픽의 인수 시험은 뺀다. */
  acceptanceTestSha256: Readonly<Record<string, string>>;
  subAxisIds: readonly string[];
  typeKeys: readonly string[];
}

export function readSubtypeRegressionBase(): Promise<SubtypeRegressionBase> {
  const text = readFileSync(resolve(REPO_ROOT, SUBTYPE_REGRESSION_BASE_PATH), "utf8");
  return Promise.resolve(JSON.parse(text) as SubtypeRegressionBase);
}

function sameJson(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** 두 값이 다른 경로를 `paths` 에 더한다. 한쪽에만 있는 칸도 다른 것으로 센다. */
function pushIfDiffers(paths: string[], path: string, left: unknown, right: unknown): void {
  if (!sameJson(left, right)) paths.push(path);
}

function unionKeys(...records: readonly (object | undefined)[]): string[] {
  return [...new Set(records.flatMap((record) => Object.keys(record ?? {})))];
}

/**
 * 인수 시험 파일(`*.test.ts`·`*.test.tsx`)의 경로 → 원본 바이트 sha256 이다. 범위는 `test/acceptance`·`integration_test/acceptance`
 * 아래이고 이 에픽(`epic-20261116-i3`) 경로는 뺀다. 키는 `repoRoot` 기준 `/` 경로이고 정렬해서 담는다.
 */
export function acceptanceTestSha256(repoRoot: string = REPO_ROOT): Record<string, string> {
  const paths = ACCEPTANCE_ROOTS.flatMap((root) =>
    readdirSync(resolve(repoRoot, root), { recursive: true, encoding: "utf8" })
      .map((relative) => `${root}/${relative.split("\\").join("/")}`)
      .filter((path) => /\.test\.tsx?$/.test(path) && !path.includes(OWN_EPIC_DIR)),
  );
  return Object.fromEntries(
    paths.sort().map((path) => [path, createHash("sha256").update(readFileSync(resolve(repoRoot, path))).digest("hex")]),
  );
}

/** 경로 집합을 비교해 해시가 달라졌거나 지워졌거나 새로 생긴 경로를 정렬해서 낸다. */
export function changedAcceptanceTests(
  base: Readonly<Record<string, string>>,
  current: Readonly<Record<string, string>>,
): readonly string[] {
  return unionKeys(base, current)
    .filter((path) => base[path] !== current[path])
    .sort();
}

/**
 * 유형 페이지를 그린 글에서 다섯 절 문장(`sentences`)을 지우고 공백을 하나로 줄인 값이다.
 * 긴 문장부터 지워 짧은 문장이 긴 문장의 일부일 때 조각이 남지 않게 한다.
 * `locale`·`typeKey` 는 지우는 데 쓰지 않는다. 호출하는 쪽이 어느 쪽 글인지 밝히려고 받는다.
 */
export function typePageBodyOutsideSections(
  _locale: NarrateLocale,
  _typeKey: TypeKey,
  body: string,
  sentences: Readonly<Record<TypePageSection, readonly string[]>>,
): string {
  const longestFirst = TYPE_PAGE_SECTIONS.flatMap((section) => sentences[section]).sort((a, b) => b.length - a.length);
  return longestFirst
    .reduce((rest, sentence) => rest.split(sentence).join(""), body)
    .replace(/\s+/g, " ")
    .trim();
}

/** 그 쪽 기준의 유형 페이지 본문에서 다섯 절 문장을 지운 값이다. 그 로캘 페이지가 없으면 undefined 다. */
function typePageBodyOutside(base: SubtypeRegressionBase, typeKey: string, locale: string): string | undefined {
  const body = base.typePages[typeKey]?.[locale];
  if (body === undefined) return undefined;
  const sentences = base.typePageSentences[locale as NarrateLocale][typeKey as TypeKey];
  return typePageBodyOutsideSections(locale as NarrateLocale, typeKey as TypeKey, body, sentences);
}

/**
 * `otherSections` 가운데 결과 대응표(`RESULT_SECTION_TYPE_PAGE_SECTION`)에 든 구획이다. 구획 id → 유형 페이지 절이다.
 * 성격(`personality_features`)과 재물(`domain_b`)은 `otherSections` 에 없고 `subtypeSections` 가 담는다.
 */
const FOLLOWED_OTHER_SECTIONS: readonly (readonly [string, TypePageSection])[] = Object.entries(
  RESULT_SECTION_TYPE_PAGE_SECTION,
).filter((entry): entry is [string, TypePageSection] => entry[1] !== undefined && entry[1] !== "personality" && entry[1] !== "wealth");

/** 픽스처 id → 유형 키다. `subtypeFixtureInputs()` 순서다. */
function fixtureTypeKeys(): Map<string, TypeKey> {
  return new Map(subtypeFixtureInputs().map((fixture) => [fixture.id, computeAxes(fixture.input).typeKey]));
}

function undividedFixtureIds(typeKeyById: ReadonlyMap<string, TypeKey>): readonly string[] {
  return [...typeKeyById].filter(([, typeKey]) => !isDividedType(typeKey)).map(([id]) => id);
}

/** `otherSections` 에서 `keys` 칸을 뺀 사본이다. */
function withoutSections(
  sections: PersonalRegression["otherSections"],
  keys: readonly string[],
): PersonalRegression["otherSections"] {
  return Object.fromEntries(Object.entries(sections).filter(([key]) => !keys.includes(key)));
}

/**
 * `baseCommit`·`subtypeSections`·`reactionItems` 밖 칸에서 다른 자리의 경로 목록이다. 같으면 빈 목록이다.
 * 개인·궁합·유형 페이지는 칸마다 경로를 내고 `subAxisIds`·`typeKeys` 는 순서까지 견준다.
 * 나눌 수 없는 대유형 픽스처의 `otherSections` 는 결과 대응표 구획(애정·직업·흐름)을 빼고 견준다. 그 구획은 `diffUndivided` 가 본다(ADR-0053 2.3).
 * 유형 페이지 본문은 다섯 절 문장을 뺀 나머지만 견준다. 새 칸 `typePageSentences`·`typePageMeta`·`typePageUxKeys`·`analyticsEventParams`·
 * `acceptanceTestSha256`·`sourceCommit`·`nodeVersion`·`platform`·`arch` 는 견주지 않는다.
 */
export function diffOutsideSubtype(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const paths: string[] = [];
  const undividedIds = new Set(undividedFixtureIds(fixtureTypeKeys()));
  const followedKeys = FOLLOWED_OTHER_SECTIONS.map(([sectionId]) => sectionId);
  pushIfDiffers(paths, "referenceTime", before.referenceTime, after.referenceTime);
  pushIfDiffers(paths, "subAxisIds", before.subAxisIds, after.subAxisIds);
  pushIfDiffers(paths, "typeKeys", before.typeKeys, after.typeKeys);

  for (const id of unionKeys(before.personal, after.personal)) {
    for (const locale of unionKeys(before.personal[id], after.personal[id])) {
      const left = before.personal[id]?.[locale];
      const right = after.personal[id]?.[locale];
      const base = `personal.${id}.${locale}`;
      if (left === undefined || right === undefined) {
        paths.push(base);
        continue;
      }
      pushIfDiffers(paths, `${base}.typeName`, left.typeName, right.typeName);
      if (undividedIds.has(id)) {
        pushIfDiffers(
          paths,
          `${base}.otherSections`,
          withoutSections(left.otherSections, followedKeys),
          withoutSections(right.otherSections, followedKeys),
        );
      } else pushIfDiffers(paths, `${base}.otherSections`, left.otherSections, right.otherSections);
      pushIfDiffers(
        paths,
        `${base}.nonTypeSentencesInSubtypeSections`,
        left.nonTypeSentencesInSubtypeSections,
        right.nonTypeSentencesInSubtypeSections,
      );
    }
  }

  for (const id of unionKeys(before.compat, after.compat)) {
    for (const locale of unionKeys(before.compat[id], after.compat[id])) {
      pushIfDiffers(paths, `compat.${id}.${locale}`, before.compat[id]?.[locale], after.compat[id]?.[locale]);
    }
  }

  for (const typeKey of unionKeys(before.typePages, after.typePages)) {
    for (const locale of unionKeys(before.typePages[typeKey], after.typePages[typeKey])) {
      pushIfDiffers(
        paths,
        `typePages.${typeKey}.${locale}`,
        typePageBodyOutside(before, typeKey, locale),
        typePageBodyOutside(after, typeKey, locale),
      );
    }
  }
  return paths;
}

/** 로캘마다 `inputIds` 의 id 별로 `differs` 가 참인 개인 칸의 경로(`personal.<id>.<로캘>.<칸>`)를 모은다. */
function diffPersonalField(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  inputIds: readonly string[],
  field: "subtypeSections" | "reactionItems",
  differs: (id: string, locale: NarrateLocale, left: PersonalRegression, right: PersonalRegression) => boolean,
): string[] {
  const paths: string[] = [];
  for (const id of inputIds) {
    for (const locale of unionKeys(before.personal[id], after.personal[id])) {
      const left = before.personal[id]?.[locale];
      const right = after.personal[id]?.[locale];
      const changed =
        left === undefined || right === undefined ? left !== right : differs(id, locale as NarrateLocale, left, right);
      if (changed) paths.push(`personal.${id}.${locale}.${field}`);
    }
  }
  return paths;
}

/** 유형 페이지 새 문장 기록(`fixes`)에서 그 위치의 새 글이다. 그 위치가 기록에 없으면 undefined 다. */
function fixedText(
  fixes: TypePageFixes,
  locale: NarrateLocale,
  typeKey: TypeKey,
  section: TypePageSection,
  index: number,
): string | undefined {
  return fixes[locale]?.[typeKey]?.[section]?.[index];
}

const SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];
const NARRATE_LOCALES: readonly NarrateLocale[] = ["ko", "en"];

/**
 * 문장 목록 둘이 다르면 참이다. 출처와 개수는 그대로여야 하고 글은 유형 단위 문장이 `fixes` 위치에 놓인 자리만 그 새 글로 바뀔 수 있다.
 * 한쪽 목록이 없으면 다른 쪽도 없을 때만 같다.
 */
function followedListDiffers(
  a: readonly { source: SentenceSource; text: string }[] | undefined,
  b: readonly { source: SentenceSource; text: string }[] | undefined,
  section: TypePageSection,
  locale: NarrateLocale,
  typeKey: TypeKey,
  fixes: TypePageFixes,
): boolean {
  if (a === undefined || b === undefined) return a !== b;
  if (a.length !== b.length) return true;
  return a.some((sentence, index) => {
    const other = b[index]!;
    if (!sameJson(sentence.source, other.source)) return true;
    if (sentence.text === other.text) return false;
    const at = typeSentenceIndexOf(sentence.source, section);
    return at === null || fixedText(fixes, locale, typeKey, section, at) !== other.text;
  });
}

/**
 * 나눌 수 없는 대유형의 픽스처에서 결과 대응표 구획이 다른 자리의 경로 목록이다. 반응 항목은 `diffUnchangedReactions` 가 본다.
 * 성격·재물은 `subtypeSections` 를, 애정·직업·흐름은 `otherSections` 의 그 구획(`domain_c`·`domain_d`·`domain_e`)을 본다(ADR-0053 2.3).
 * 문장의 출처와 개수는 그대로여야 하고 글은 유형 단위 문장이 `fixes` 위치에 놓인 자리만 새 글로 바뀔 수 있다.
 * 경로는 `personal.<id>.<로캘>.subtypeSections` 와 `personal.<id>.<로캘>.otherSections.<구획 id>` 다.
 * 나눌 수 없는 대유형의 픽스처가 하나도 없으면 견줄 것이 없어 빈 목록이다.
 */
export function diffUndivided(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  const typeKeyById = fixtureTypeKeys();
  const undividedIds = undividedFixtureIds(typeKeyById);
  const paths = diffPersonalField(before, after, undividedIds, "subtypeSections", (id, locale, left, right) =>
    SECTIONS.some((section) =>
      followedListDiffers(left.subtypeSections[section], right.subtypeSections[section], section, locale, typeKeyById.get(id)!, fixes),
    ),
  );
  for (const id of undividedIds) {
    for (const locale of unionKeys(before.personal[id], after.personal[id])) {
      const left = before.personal[id]?.[locale];
      const right = after.personal[id]?.[locale];
      // 한쪽 로캘 칸이 통째로 없으면 `subtypeSections` 경로가 이미 났다.
      if (left === undefined || right === undefined) continue;
      for (const [sectionId, section] of FOLLOWED_OTHER_SECTIONS) {
        const differs = followedListDiffers(
          left.otherSections[sectionId],
          right.otherSections[sectionId],
          section,
          locale as NarrateLocale,
          typeKeyById.get(id)!,
          fixes,
        );
        if (differs) paths.push(`personal.${id}.${locale}.otherSections.${sectionId}`);
      }
    }
  }
  return paths;
}

/**
 * `fixtures` 가운데 갈래가 `undivided`(나눌 수 없는 대유형)인 입력에서 `reactionItems` 가 다른 자리의 경로 목록이다.
 * 항목 키·개수·순서는 모두 견준다. 글은 유형 단위 성격 문장 항목이 `fixes` 위치에 놓인 자리만 새 글로 바뀔 수 있다.
 * `axis-only`·`subtype-trait` 픽스처는 보지 않는다. 호출자가 `subtypeKindFixtures()` 를 넘긴다.
 */
export function diffUnchangedReactions(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  const undivided = fixtures.filter((fixture) => fixture.kind === "undivided");
  const typeKeyById = new Map(undivided.map((fixture) => [fixture.id, computeAxes(fixture.input).typeKey]));
  return diffPersonalField(before, after, [...typeKeyById.keys()], "reactionItems", (id, locale, left, right) => {
    if (left.reactionItems.length !== right.reactionItems.length) return true;
    return left.reactionItems.some((item, index) => {
      const other = right.reactionItems[index]!;
      if (item.itemKey !== other.itemKey) return true;
      if (item.text === other.text) return false;
      if (!isTypeSentenceItemKey(item.itemKey, "personality")) return true;
      const slot = Number(item.itemKey.split(":")[2]);
      return fixedText(fixes, locale, typeKeyById.get(id)!, "personality", slot) !== other.text;
    });
  });
}

/**
 * 나눌 수 있는 대유형 픽스처(`undivided` 가 아닌 갈래)의 `subtypeSections`(성격·재물 문장의 글과 출처)가 다른 자리의 경로 목록이다.
 * 호출자가 `subtypeKindFixtures()` 를 넘긴다.
 */
export function diffDividedSections(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
): readonly string[] {
  const dividedIds = fixtures.filter((fixture) => fixture.kind !== "undivided").map((fixture) => fixture.id);
  return diffPersonalField(before, after, dividedIds, "subtypeSections", (_id, _locale, left, right) =>
    !sameJson(left.subtypeSections, right.subtypeSections),
  );
}

/**
 * 유형 페이지 다섯 절 문장 목록(`typePageSentences`)이 다른 위치의 경로 목록이다.
 * 다른 위치가 `fixes` 위치이고 `before` 에서 로캘 안 다른 위치(다섯 절 전체)와 겹치던 문장이면 통과한다.
 * `before` 에서 겹치지 않던 문장이 바뀌었거나 절 목록의 길이가 다르면 경로로 낸다.
 * 경로는 `typePageSentences.<로캘>.<유형 키>.<절>.<자리>` 이고 길이가 다르면 자리 없이 절까지다.
 */
export function diffTypePageFixes(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  const paths: string[] = [];
  for (const locale of NARRATE_LOCALES) {
    const counts = new Map<string, number>();
    for (const typeKey of TYPE_KEYS) {
      for (const section of TYPE_PAGE_SECTIONS) {
        for (const text of before.typePageSentences[locale][typeKey][section]) {
          const key = normalizeSentenceForOverlap(text, locale);
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
    }

    for (const typeKey of TYPE_KEYS) {
      for (const section of TYPE_PAGE_SECTIONS) {
        const left = before.typePageSentences[locale][typeKey][section];
        const right = after.typePageSentences[locale][typeKey][section];
        const base = `typePageSentences.${locale}.${typeKey}.${section}`;
        if (left.length !== right.length) {
          paths.push(base);
          continue;
        }
        left.forEach((text, index) => {
          if (text === right[index]) return;
          const overlapped = counts.get(normalizeSentenceForOverlap(text, locale))! > 1;
          if (fixedText(fixes, locale, typeKey, section, index) === undefined || !overlapped) paths.push(`${base}.${index}`);
        });
      }
    }
  }
  return paths;
}

const META_FIELDS = ["path", "title", "description"] as const;

/**
 * 유형 페이지 메타(`typePageMeta`)가 다른 칸의 경로 목록이다. 같으면 빈 목록이다.
 * 로캘(ko·en) 다음 유형 순서(`TYPE_KEYS`)로 보고 경로는 `typePageMeta.<로캘>.<유형 키>.<칸>` 이다.
 * 한쪽에만 있는 유형은 칸 없이 `typePageMeta.<로캘>.<유형 키>` 다.
 */
export function diffTypePageMeta(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const paths: string[] = [];
  for (const locale of NARRATE_LOCALES) {
    for (const typeKey of TYPE_KEYS) {
      const left = before.typePageMeta[locale][typeKey];
      const right = after.typePageMeta[locale][typeKey];
      const base = `typePageMeta.${locale}.${typeKey}`;
      if (left === undefined && right === undefined) continue;
      if (left === undefined || right === undefined) {
        paths.push(base);
        continue;
      }
      for (const field of META_FIELDS) pushIfDiffers(paths, `${base}.${field}`, left[field], right[field]);
    }
  }
  return paths;
}

/**
 * 유형 페이지 `data-ux-key` 목록(`typePageUxKeys`)이 다른 유형의 경로 목록이다. 같으면 빈 목록이다.
 * 로캘(ko·en) 다음 유형 순서(`TYPE_KEYS`)로 보고 경로는 `typePageUxKeys.<로캘>.<유형 키>` 다. 순서와 중복까지 견준다.
 */
export function diffTypePageUxKeys(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const paths: string[] = [];
  for (const locale of NARRATE_LOCALES) {
    for (const typeKey of TYPE_KEYS) {
      pushIfDiffers(paths, `typePageUxKeys.${locale}.${typeKey}`, before.typePageUxKeys[locale][typeKey], after.typePageUxKeys[locale][typeKey]);
    }
  }
  return paths;
}

/** 화면과 공유 그림을 그려야 얻는 값을 만드는 쪽이다. 평 node 스크립트는 hook 으로, 시험은 `vi.mock` 으로 환경을 갖춰 넘긴다. */
export interface RegressionRenderer {
  /** 개인 결과 공유 그림 응답 바이트의 sha256(16진수). 기준 파일에는 담지 않는다(공유 그림 기준 파일이 쓴다). */
  personalShareImageSha256(fixtureId: string, locale: AppLocale): Promise<string>;
  /** 궁합 결과 화면 본문 글과 궁합 공유 그림 응답 바이트의 sha256. 기준 파일에는 본문 글만 담는다. */
  compat(pair: { id: string; a: string; b: string }, locale: AppLocale): Promise<CompatRender>;
  /** 유형 페이지 본문 글. 그 로캘 페이지가 없으면 null 이다. */
  typePageText(typeKey: TypeKey, locale: AppLocale): Promise<string | null>;
  /** 유형 페이지 메타. 없는 렌더러는 `typePageMeta` 칸이 빈 채로 남는다. */
  typePageMeta?(typeKey: TypeKey, locale: NarrateLocale): Promise<TypePageMetaEntry>;
  /** 유형 페이지를 렌더해 `data-ux-key` 값을 나온 순서대로 낸다. 없는 렌더러는 `typePageUxKeys` 칸이 빈 채로 남는다. */
  typePageUxKeys?(typeKey: TypeKey, locale: NarrateLocale): Promise<readonly string[]>;
}

/** 유형 페이지가 있는 로캘이다. 영어판은 한국어판만큼 풀어 쓰지 않아 기준에 담지 않는다. */
const TYPE_PAGE_LOCALES: readonly AppLocale[] = ["ko"];

function plain(list: readonly ReadingSentence[]): { source: SentenceSource; text: string }[] {
  return list.map((sentence) => ({ source: sentence.source, text: sentence.text }));
}

async function personalRegression(input: BirthInput, locale: AppLocale): Promise<PersonalRegression> {
  const reading = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME);
  const { features, others } = reading.personality;
  const personality = [...features, ...others];
  const wealthSection = reading.sections.find((section) => section.kind === "sentences" && section.id === WEALTH_SECTION_ID);
  const wealth = wealthSection?.kind === "sentences" ? wealthSection.sentences : [];

  const otherSections: Record<string, { source: SentenceSource; text: string }[]> = { year_fortune: plain(reading.yearFortune) };
  for (const section of reading.sections) {
    if (section.kind === "sentences" && section.id !== WEALTH_SECTION_ID) otherSections[section.id] = plain(section.sentences);
  }

  const nonTypeSentencesInSubtypeSections = [
    ...personality
      .filter((sentence) => sentence.source.system !== SUBTYPE_SYSTEM && !isTypeSentenceSource(sentence.source, "personality"))
      .map((sentence) => ({ section: "personality", source: sentence.source, text: sentence.text })),
    ...wealth
      .filter((sentence) => sentence.source.system !== SUBTYPE_SYSTEM && !isTypeSentenceSource(sentence.source, "wealth"))
      .map((sentence) => ({ section: "wealth", source: sentence.source, text: sentence.text })),
  ];

  return {
    typeName: reading.typeBlock.name,
    otherSections,
    nonTypeSentencesInSubtypeSections,
    subtypeSections: { personality: plain(personality), wealth: plain(wealth) },
    reactionItems: [
      ...selectReactionItemsFor(reading.personality).map((item) => ({
        itemKey: item.itemKey,
        text: item.text,
        variant: variantOfSource(item.source) ?? null,
      })),
      { itemKey: timingItemKey(reading.timing.band), text: reading.timing.text, variant: null },
    ],
  };
}

/** 지금 코드로 기준 파일과 같은 꼴의 값을 만든다. 기준 파일은 `baseCommit` 에 바꾸기 전 커밋 sha 를 적어 이 함수로 뽑는다. */
export async function buildSubtypeRegression(renderer: RegressionRenderer, baseCommit: string): Promise<SubtypeRegressionBase> {
  const fixtures = await subtypeKindFixtures();

  const personal: SubtypeRegressionBase["personal"] = {};
  for (const fixture of fixtures) {
    const byLocale: { [locale: string]: PersonalRegression } = {};
    for (const locale of REGRESSION_LOCALES) byLocale[locale] = await personalRegression(fixture.input, locale);
    personal[fixture.id] = byLocale;
  }

  const compat: SubtypeRegressionBase["compat"] = {};
  for (const pair of SUBTYPE_REGRESSION_PAIRS) {
    const byLocale: { [locale: string]: CompatRegression } = {};
    for (const locale of REGRESSION_LOCALES) byLocale[locale] = { bodyText: (await renderer.compat(pair, locale)).bodyText };
    compat[pair.id] = byLocale;
  }

  const typePages: SubtypeRegressionBase["typePages"] = {};
  for (const typeKey of TYPE_KEYS) {
    const byLocale: { [locale: string]: string } = {};
    for (const locale of TYPE_PAGE_LOCALES) {
      const text = await renderer.typePageText(typeKey, locale);
      if (text !== null) byLocale[locale] = text;
    }
    typePages[typeKey] = byLocale;
  }

  const typePageMeta: { [locale in NarrateLocale]: { [typeKey: string]: TypePageMetaEntry } } = { ko: {}, en: {} };
  if (renderer.typePageMeta !== undefined) {
    for (const locale of NARRATE_LOCALES) {
      for (const typeKey of TYPE_KEYS) typePageMeta[locale][typeKey] = await renderer.typePageMeta(typeKey, locale);
    }
  }

  const typePageUxKeys: { [locale in NarrateLocale]: { [typeKey: string]: readonly string[] } } = { ko: {}, en: {} };
  if (renderer.typePageUxKeys !== undefined) {
    for (const locale of NARRATE_LOCALES) {
      for (const typeKey of TYPE_KEYS) typePageUxKeys[locale][typeKey] = await renderer.typePageUxKeys(typeKey, locale);
    }
  }

  // 화면이 영역 절마다 읽는 글을 그대로 뽑는다. 동적으로 가져와 이 모듈만 읽는 시험이 유형 페이지 모듈을 끌어오지 않게 한다.
  const { typeDomainBody } = await import("../server/type-pages/type-page-content");
  const { ANALYTICS_EVENT_PARAMS } = await import("../lib/analytics/events");

  const sectionSentences = (typeKey: TypeKey, section: TypePageSection, locale: NarrateLocale): string[] => {
    const { domain, slot, positive } = SECTION_DOMAIN[section];
    const side = typeKey.split("-")[slot] === positive ? 1 : -1;
    const { headline, copy, points } = typeDomainBody(domain, side, typeKey, locale);
    return [headline, copy, ...points];
  };
  const pageSentences = (locale: NarrateLocale) =>
    Object.fromEntries(
      TYPE_KEYS.map((typeKey) => [
        typeKey,
        Object.fromEntries(
          TYPE_PAGE_SECTIONS.map((section) => [section, sectionSentences(typeKey, section, locale)]),
        ) as Record<TypePageSection, string[]>,
      ]),
    ) as SubtypeRegressionBase["typePageSentences"][NarrateLocale];

  return {
    baseCommit,
    sourceCommit: baseCommit,
    referenceTime: REGRESSION_REFERENCE_TEXT,
    nodeVersion: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    personal,
    compat,
    typePages,
    typePageSentences: { ko: pageSentences("ko"), en: pageSentences("en") },
    typePageMeta,
    typePageUxKeys,
    analyticsEventParams: Object.fromEntries(
      ANALYTICS_REGRESSION_EVENTS.map((name) => [name, Array.from<string>(ANALYTICS_EVENT_PARAMS[name])]),
    ) as Record<AnalyticsRegressionEvent, string[]>,
    acceptanceTestSha256: acceptanceTestSha256(),
    subAxisIds: [...SUB_AXIS_IDS],
    typeKeys: [...TYPE_KEYS],
  };
}

/** 바꾼 판에서 기준 파일과 같은 꼴의 값을 만든다. `baseCommit` 은 `HEAD` 다. */
export function currentSubtypeRegression(renderer: RegressionRenderer): Promise<SubtypeRegressionBase> {
  return buildSubtypeRegression(renderer, "HEAD");
}

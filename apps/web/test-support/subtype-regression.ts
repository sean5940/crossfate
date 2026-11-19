// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 세부형 문장을 바꾸기 전 판의 값(기준 파일)을 읽고 바꾼 판의 값과 견준다(ADR-0039 2.7·6절).
// `dump-subtype-regression` 스크립트가 Node 로 직접 읽으므로 새 모듈은 상대 경로로 가져오고 타입만 가져올 때는 `import type` 으로 적는다.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";
import { selectReactionItems } from "../server/result-view/reaction-items";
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
import type { SubtypeSection } from "../../../packages/narrate/src/subtypes/subtype-sentences";
import { TYPE_PAGE_FIXES, typePageSentences } from "../../../packages/narrate/src/subtypes/type-page-fixes";
import type { TypePageFixes } from "../../../packages/narrate/src/subtypes/type-page-fixes";
import type { NarrateLocale } from "../../../packages/narrate/src/timing";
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
const OWN_EPIC_DIR = "epic-20261116-i2";

export interface PersonalRegression {
  typeName: string;
  otherSections: Readonly<Record<string, readonly { source: SentenceSource; text: string }[]>>;
  nonTypeSentencesInSubtypeSections: readonly { section: string; source: SentenceSource; text: string }[];
  shareImageSha256: string;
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
  shareImageSha256: string;
}

export interface SubtypeRegressionBase {
  baseCommit: string;
  referenceTime: string;
  /** 기준을 뽑은 실행 환경이다. 공유 그림 sha256 은 이 셋이 같을 때만 같다. */
  nodeVersion: string;
  platform: string;
  arch: string;
  personal: { [inputId: string]: { [locale: string]: PersonalRegression } };
  compat: { [pairId: string]: { [locale: string]: CompatRegression } };
  /** 본문 글. 그 로캘 페이지가 없으면 칸이 없다. */
  typePages: { [typeKey: string]: { [locale: string]: string } };
  /** 유형 페이지 성격·재물운 절의 문장 목록(`typePageSentences`). */
  typePageSentences: Readonly<
    Record<NarrateLocale, Readonly<Record<TypeKey, { personality: readonly string[]; wealth: readonly string[] }>>>
  >;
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
 * 아래이고 이 에픽(`epic-20261116-i2`) 경로는 뺀다. 키는 `repoRoot` 기준 `/` 경로이고 정렬해서 담는다.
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
 * `baseCommit`·`subtypeSections`·`reactionItems` 밖 칸에서 다른 자리의 경로 목록이다. 같으면 빈 목록이다.
 * 개인·궁합·유형 페이지는 칸마다 경로를 내고 `subAxisIds`·`typeKeys` 는 순서까지 견준다.
 */
export function diffOutsideSubtype(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const paths: string[] = [];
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
      pushIfDiffers(paths, `${base}.otherSections`, left.otherSections, right.otherSections);
      pushIfDiffers(
        paths,
        `${base}.nonTypeSentencesInSubtypeSections`,
        left.nonTypeSentencesInSubtypeSections,
        right.nonTypeSentencesInSubtypeSections,
      );
      pushIfDiffers(paths, `${base}.shareImageSha256`, left.shareImageSha256, right.shareImageSha256);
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
        before.typePages[typeKey]?.[locale],
        after.typePages[typeKey]?.[locale],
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
  section: SubtypeSection,
  index: number,
): string | undefined {
  return fixes[locale][typeKey]?.[section]?.[index];
}

const SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];

/**
 * 나눌 수 없는 대유형의 픽스처에서 `subtypeSections` 가 다른 자리의 경로 목록이다. 반응 항목은 `diffUnchangedReactions` 가 본다.
 * 문장의 출처와 개수는 그대로여야 하고 글은 유형 단위 문장이 `fixes` 위치에 놓인 자리만 새 글로 바뀔 수 있다.
 * 나눌 수 없는 대유형의 픽스처가 하나도 없으면 견줄 것이 없어 빈 목록이다.
 */
export function diffUndivided(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixes: TypePageFixes = TYPE_PAGE_FIXES,
): readonly string[] {
  const typeKeyById = new Map(subtypeFixtureInputs().map((fixture) => [fixture.id, computeAxes(fixture.input).typeKey]));
  const undividedIds = [...typeKeyById].filter(([, typeKey]) => !isDividedType(typeKey)).map(([id]) => id);
  return diffPersonalField(before, after, undividedIds, "subtypeSections", (id, locale, left, right) =>
    SECTIONS.some((section) => {
      const a = left.subtypeSections[section];
      const b = right.subtypeSections[section];
      if (a.length !== b.length) return true;
      return a.some((sentence, index) => {
        const other = b[index]!;
        if (!sameJson(sentence.source, other.source)) return true;
        if (sentence.text === other.text) return false;
        const at = typeSentenceIndexOf(sentence.source, section);
        return at === null || fixedText(fixes, locale, typeKeyById.get(id)!, section, at) !== other.text;
      });
    }),
  );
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

/** 화면과 공유 그림을 그려야 얻는 값을 만드는 쪽이다. 평 node 스크립트는 hook 으로, 시험은 `vi.mock` 으로 환경을 갖춰 넘긴다. */
export interface RegressionRenderer {
  /** 개인 결과 공유 그림 응답 바이트의 sha256(16진수). */
  personalShareImageSha256(fixtureId: string, locale: AppLocale): Promise<string>;
  /** 궁합 결과 화면 본문 글과 궁합 공유 그림 응답 바이트의 sha256. */
  compat(pair: { id: string; a: string; b: string }, locale: AppLocale): Promise<CompatRegression>;
  /** 유형 페이지 본문 글. 그 로캘 페이지가 없으면 null 이다. */
  typePageText(typeKey: TypeKey, locale: AppLocale): Promise<string | null>;
}

/** 유형 페이지가 있는 로캘이다. 영어판은 한국어판만큼 풀어 쓰지 않아 기준에 담지 않는다. */
const TYPE_PAGE_LOCALES: readonly AppLocale[] = ["ko"];

function plain(list: readonly ReadingSentence[]): { source: SentenceSource; text: string }[] {
  return list.map((sentence) => ({ source: sentence.source, text: sentence.text }));
}

async function personalRegression(
  input: BirthInput,
  locale: AppLocale,
  shareImageSha256: string,
): Promise<PersonalRegression> {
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
    shareImageSha256,
    subtypeSections: { personality: plain(personality), wealth: plain(wealth) },
    reactionItems: [
      ...selectReactionItems(features).map((item) => ({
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
    for (const locale of REGRESSION_LOCALES) {
      byLocale[locale] = await personalRegression(
        fixture.input,
        locale,
        await renderer.personalShareImageSha256(fixture.id, locale),
      );
    }
    personal[fixture.id] = byLocale;
  }

  const compat: SubtypeRegressionBase["compat"] = {};
  for (const pair of SUBTYPE_REGRESSION_PAIRS) {
    const byLocale: { [locale: string]: CompatRegression } = {};
    for (const locale of REGRESSION_LOCALES) byLocale[locale] = await renderer.compat(pair, locale);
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

  const pageSentences = (locale: NarrateLocale) =>
    Object.fromEntries(
      TYPE_KEYS.map((typeKey) => [
        typeKey,
        {
          personality: typePageSentences(typeKey, "personality", locale),
          wealth: typePageSentences(typeKey, "wealth", locale),
        },
      ]),
    ) as SubtypeRegressionBase["typePageSentences"][NarrateLocale];

  return {
    baseCommit,
    referenceTime: REGRESSION_REFERENCE_TEXT,
    nodeVersion: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    personal,
    compat,
    typePages,
    typePageSentences: { ko: pageSentences("ko"), en: pageSentences("en") },
    acceptanceTestSha256: acceptanceTestSha256(),
    subAxisIds: [...SUB_AXIS_IDS],
    typeKeys: [...TYPE_KEYS],
  };
}

/** 바꾼 판에서 기준 파일과 같은 꼴의 값을 만든다. `baseCommit` 은 `HEAD` 다. */
export function currentSubtypeRegression(renderer: RegressionRenderer): Promise<SubtypeRegressionBase> {
  return buildSubtypeRegression(renderer, "HEAD");
}

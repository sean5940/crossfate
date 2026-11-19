// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 세부형 문장을 바꾸기 전 판의 값(기준 파일)을 읽고 바꾼 판의 값과 견준다(ADR-0039 2.7·6절).
// `dump-subtype-regression` 스크립트가 Node 로 직접 읽으므로 새 모듈은 상대 경로로 가져오고 타입만 가져올 때는 `import type` 으로 적는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";
import { pickReactionItems } from "../server/result-view/reaction-items";
import { buildResultReading } from "../server/result-view/result-reading";
import type { ReadingSentence, SentenceSource } from "../server/result-view/result-reading-source";
import { isTypeSentenceSource, SUBTYPE_SYSTEM, WEALTH_SECTION_ID } from "../server/result-view/subtypes";
import { timingItemKey } from "../server/result-view/timing-item";
import { isDividedType } from "../../../packages/axes/src/subtypes";
import { REGRESSION_LOCALES, REGRESSION_REFERENCE_TEXT, REGRESSION_REFERENCE_TIME } from "./judgment-regression";
import { SUBTYPE_REGRESSION_PAIRS, subtypeFixtureInputs, subtypeKindFixtures } from "./subtype-sample";
import type { SubtypeKindFixture } from "./subtype-sample";

/** 기준 파일 경로(저장소 뿌리 기준). */
export const SUBTYPE_REGRESSION_BASE_PATH: string = "apps/web/test-support/__fixtures__/subtype-regression-base.json";

/** 바꾸기 전 코드에서 만든 결과 행 덤프 경로(저장소 뿌리 기준). 대유형마다 하나, 32행이다. */
export const LEGACY_SUBTYPE_RESULTS_PATH: string = "apps/web/test-support/__fixtures__/legacy-subtype-results.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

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
  /** 바꾸기 전 코드의 반응 항목(`pickReactionItems` + 시기 항목). 성격 특징에 세부형 문장이 없는 픽스처에서 통째로 견준다. */
  reactionItems: readonly { itemKey: string; text: string }[];
}

export interface CompatRegression {
  bodyText: string;
  shareImageSha256: string;
}

export interface SubtypeRegressionBase {
  baseCommit: string;
  referenceTime: string;
  personal: { [inputId: string]: { [locale: string]: PersonalRegression } };
  compat: { [pairId: string]: { [locale: string]: CompatRegression } };
  /** 본문 글. 그 로캘 페이지가 없으면 칸이 없다. */
  typePages: { [typeKey: string]: { [locale: string]: string } };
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

/** 칸 이름이 `fields` 인 칸이 다른 개인 칸의 경로를 `inputIds` 의 id 마다 모은다. */
function diffPersonalFields(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  inputIds: readonly string[],
  fields: readonly ("subtypeSections" | "reactionItems")[],
): string[] {
  const paths: string[] = [];
  for (const id of inputIds) {
    for (const locale of unionKeys(before.personal[id], after.personal[id])) {
      const left = before.personal[id]?.[locale];
      const right = after.personal[id]?.[locale];
      for (const field of fields) {
        pushIfDiffers(paths, `personal.${id}.${locale}.${field}`, left?.[field], right?.[field]);
      }
    }
  }
  return paths;
}

/**
 * 나눌 수 없는 대유형의 픽스처에서 `subtypeSections`·`reactionItems` 가 다른 자리의 경로 목록이다.
 * 나눌 수 없는 대유형의 픽스처가 하나도 없으면 견줄 것이 없어 빈 목록이다.
 */
export function diffUndivided(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[] {
  const undividedIds = subtypeFixtureInputs()
    .filter((fixture) => !isDividedType(computeAxes(fixture.input).typeKey))
    .map((fixture) => fixture.id);
  return diffPersonalFields(before, after, undividedIds, ["subtypeSections", "reactionItems"]);
}

/**
 * `fixtures` 가운데 갈래가 `axis-only`·`undivided` 인 입력에서 `reactionItems`(키·글·순서)가 다른 자리의 경로 목록이다.
 * `subtype-trait` 픽스처는 보지 않는다. 호출자가 `subtypeKindFixtures()` 를 넘긴다.
 */
export function diffUnchangedReactions(
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
): readonly string[] {
  const unchangedIds = fixtures.filter((fixture) => fixture.kind !== "subtype-trait").map((fixture) => fixture.id);
  return diffPersonalFields(before, after, unchangedIds, ["reactionItems"]);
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
      ...pickReactionItems(features).map((item) => ({ itemKey: item.itemKey, text: item.text })),
      { itemKey: timingItemKey(reading.timing.band), text: reading.timing.text },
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

  return {
    baseCommit,
    referenceTime: REGRESSION_REFERENCE_TEXT,
    personal,
    compat,
    typePages,
    subAxisIds: [...SUB_AXIS_IDS],
    typeKeys: [...TYPE_KEYS],
  };
}

/** 바꾼 판에서 기준 파일과 같은 꼴의 값을 만든다. `baseCommit` 은 `HEAD` 다. */
export function currentSubtypeRegression(renderer: RegressionRenderer): Promise<SubtypeRegressionBase> {
  return buildSubtypeRegression(renderer, "HEAD");
}

// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 세부형 문장을 바꾸기 전 판의 값(기준 파일)을 읽고 바꾼 판의 값과 견준다(ADR-0039 2.7·6절).
// `dump-subtype-regression` 스크립트가 Node 로 직접 읽으므로 새 모듈은 상대 경로로 가져오고 타입만 가져올 때는 `import type` 으로 적는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { computeAxes } from "@crossfate/axes";
import type { SentenceSource } from "../server/result-view/result-reading-source";
import { isDividedType } from "../../../packages/axes/src/subtypes";
import { subtypeFixtureInputs } from "./subtype-sample";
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

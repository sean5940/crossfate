// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 판정 골든(대조 task 가 출처 규칙으로 손으로 계산해 쓴 입력과 판정 값)을 읽고 지금 판의 판정 값·문장 데이터와 견주게 돕는다(ADR-0033 6절).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";
import { auditSystemOf, copyBook, pack } from "@crossfate/narrate";
import type { Locale as AppLocale, NarrateLocale } from "@crossfate/narrate";

import { buildResultReading } from "../server/result-view/result-reading";
import { REGRESSION_BASE_PATH, REGRESSION_FIXTURE_INPUTS } from "./judgment-regression";
import type { RegressionSnapshot } from "./judgment-regression";

/** 판정 골든 경로. 저장소 뿌리 기준이다. */
export const JUDGMENT_GOLDEN_PATH: string = "apps/web/test-support/__fixtures__/judgment-golden.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * 판정 골든 한 경우. ADR-0063 6절의 `inputId`·`expected` 는 2증분부터 쓴 이름 `id`·`expectedValue` 로 둔다.
 * `id` 는 경우 아이디이고 입력 아이디는 `REGRESSION_FIXTURE_INPUTS` 가 입력에서 끌어낸다(`g01`…).
 */
export interface JudgmentGoldenCase {
  id: string;
  system: string;
  input: BirthInput;
  /** 출처 규칙이 그 입력에 주는 사주 판정 값(ADR-0063 2.1, `SentenceSource.verdict` 와 같은 이름). */
  expectedValue: string;
  /** 규칙 경계의 앞뒤 픽스처인가. */
  boundary: "none" | "below" | "above";
  /** 코드를 돌리지 않고 출처 규칙으로 낸 셈 과정. */
  handComputation: string;
  /** 기대값이 사주 판정 값이라는 표지. 이 증분 골든은 모두 `saju` 다. */
  basis: "saju";
}

export function readJudgmentGolden(): Promise<readonly JudgmentGoldenCase[]> {
  const text = readFileSync(resolve(REPO_ROOT, JUDGMENT_GOLDEN_PATH), "utf8");
  return Promise.resolve(JSON.parse(text) as JudgmentGoldenCase[]);
}

/**
 * 문장 출처 목록에서 그 판정의 값을 낸다. 판정 값은 `_positive`·`_negative` 로 끝난다.
 * 영역 행의 덧붙임(`_nuance`)과 주의할 점 구획의 `_split`·`_about` 은 판정 값이 아니라서 건너뛴다.
 * 그 판정의 문장이 없으면 null 이다.
 */
function judgmentValueIn(
  sources: readonly { system: string; verdict: string }[],
  system: string,
): string | null {
  const found = sources.find((s) => auditSystemOf(s) === system && /_(positive|negative)$/.test(s.verdict));
  return found === undefined ? null : found.verdict;
}

/**
 * `buildResultReading` 결과에서 그 판정을 출처로 한 문장의 판정 값을 낸다.
 * 소축 문장은 영역 평균과 반대 방향이거나 상한에 밀리면 안 나와 null 이 될 수 있다.
 */
export async function judgmentValueOf(
  system: string,
  input: BirthInput,
  locale: AppLocale,
  referenceTime: Date,
): Promise<string | null> {
  const reading = await buildResultReading(input, locale, referenceTime, { subtypeSentences: false });
  const sentences = [
    ...reading.personality.features,
    ...reading.personality.others,
    ...reading.sections.flatMap((section) => (section.kind === "sentences" ? section.sentences : [])),
  ];
  return judgmentValueIn(
    sentences.map((s) => s.source),
    system,
  );
}

/** 문장 데이터가 그 판정 값에 매긴 글 전부를 slot 순으로 낸다. 문장 데이터가 없는 판정이면 빈 목록이다. */
export function sentencesForValue(system: string, value: string, locale: NarrateLocale): readonly string[] {
  const [kind, id] = system.split(":");
  const side = value.endsWith("_negative") ? "negative" : "positive";

  if (kind === "axis" && id !== undefined) {
    const copy = (copyBook(locale) as unknown as Record<
      string,
      Record<"positive" | "negative", { points: string[] }>
    >)[id];
    return copy?.[side].points.slice(0, 2) ?? [];
  }
  if (kind === "domain" && id !== undefined) {
    const domains = pack(locale).domains;
    if (value.endsWith("_nuance")) {
      const nuance = (domains.nuance as Record<string, string>)[id];
      return nuance === undefined ? [] : [nuance];
    }
    const copy = (
      domains.copy as unknown as Record<
        string,
        Record<"positive" | "negative", { headline: string; copy: string; points: string[] }>
      >
    )[id]?.[side];
    return copy ? [copy.headline, copy.copy, ...copy.points] : [];
  }
  return [];
}

/**
 * 회귀 기준 파일(바꾸기 전 판)의 판정 값. `unverifiable` 행이 바꾸기 전과 같은지 볼 때 쓴다.
 * 입력이 `REGRESSION_FIXTURE_INPUTS` 에 없거나 그 판정의 문장이 없으면 null 이다.
 */
export function unverifiableBaseline(system: string, input: BirthInput): Promise<string | null> {
  const fixture = REGRESSION_FIXTURE_INPUTS.find((item) => JSON.stringify(item.input) === JSON.stringify(input));
  if (fixture === undefined) return Promise.resolve(null);
  const base = JSON.parse(readFileSync(resolve(REPO_ROOT, REGRESSION_BASE_PATH), "utf8")) as {
    snapshots: Record<string, Record<string, RegressionSnapshot>>;
  };
  const snapshot = base.snapshots[fixture.id]?.ko;
  if (snapshot === undefined) return Promise.resolve(null);
  return Promise.resolve(judgmentValueIn(Object.values(snapshot.sections).flat(), system));
}

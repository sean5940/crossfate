// @vitest-environment node
/**
 * 다시 쓴 판과 바꾸기 전 판이 같은 판정·같은 자리의 문장을 고르는지(TC-024),
 * 한국어 밖 언어 판의 결과 문장 글이 바꾸기 전과 같은지(TC-026)를 골든 파일 `selection-base.json` 으로 견준다.
 *
 * 골든은 구현 task(TASK-1)가 만든다. 파일이 없으면 읽기 전에 `existsSync` 단언에서 먼저 실패한다.
 * 시험은 git 을 부르지 않는다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import type { SelectionSnapshot } from "@/server/results/selection-snapshot";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { expectFixturesReady } from "../../../integration_test/acceptance/result-expectation-gap/head-checks";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));

interface SelectionGolden {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, SelectionSnapshot>>;
}

const GOLDEN_PATH = fileURLToPath(new URL("../../../apps/web/server/results/__fixtures__/selection-base.json", import.meta.url));
const LOCALES: readonly AppLocale[] = ["ko", "en"];
const LONG_TIMEOUT = 300_000;

/** 골든 파일이 있다고 단언한 뒤 읽는다. 없으면 assertion 실패이고 빈 골든을 낸다. */
function readGolden(): SelectionGolden {
  expect(existsSync(GOLDEN_PATH), "골든 파일 selection-base.json").toBe(true);
  if (!existsSync(GOLDEN_PATH)) return { baseCommit: "", referenceTime: "", snapshots: {} };
  return JSON.parse(readFileSync(GOLDEN_PATH, "utf8")) as SelectionGolden;
}

function sourcesOf(snapshot: SelectionSnapshot): string {
  return JSON.stringify(snapshot.sections.map((section) => [section.sectionId, section.sources]));
}

describe("판정·출처 자리 골든", () => {
  it("TC-result-expectation-gap-024 다시 쓴 판과 바꾸기 전 판이 같은 판정과 같은 자리의 문장을 고른다", async () => {
    const golden = readGolden();
    await expectFixturesReady();
    const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME, dumpSelection } = await import("@/server/results/selection-snapshot");
    expect(SELECTION_FIXTURE_INPUTS.length, "SELECTION_FIXTURE_INPUTS 길이").toBeGreaterThanOrEqual(32);

    expect(new Date(golden.referenceTime).getTime(), "골든 referenceTime").toBe(SELECTION_REFERENCE_TIME.getTime());
    expect(Object.keys(golden.snapshots).sort(), "골든 입력 id 목록").toEqual(SELECTION_FIXTURE_INPUTS.map((entry) => entry.id).sort());

    const problems: string[] = [];
    for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
      for (const locale of LOCALES) {
        const want = golden.snapshots[id]?.[locale];
        if (want === undefined) {
          problems.push(`${id} ${locale}: 골든에 없음`);
          continue;
        }
        const dumped = await settle(() => dumpSelection(input, locale, SELECTION_REFERENCE_TIME));
        if (!dumped.ok) {
          problems.push(`${id} ${locale}: dumpSelection 던짐 ${describeError(dumped.error)}`);
          continue;
        }
        const got = dumped.value;
        if (got.type32 !== want.type32) problems.push(`${id} ${locale}: type32 ${got.type32} != ${want.type32}`);
        if (JSON.stringify(got.scores) !== JSON.stringify(want.scores)) problems.push(`${id} ${locale}: scores 다름`);
        if (JSON.stringify(got.crossVerdicts) !== JSON.stringify(want.crossVerdicts)) problems.push(`${id} ${locale}: crossVerdicts 다름`);
        if (sourcesOf(got) !== sourcesOf(want)) problems.push(`${id} ${locale}: 구획 id 또는 sources 다름`);
        const gotTexts = got.sections.map((section) => section.texts);
        const wantTexts = want.sections.map((section) => section.texts);
        if (locale === "en") {
          if (JSON.stringify(gotTexts) !== JSON.stringify(wantTexts)) problems.push(`${id} en: texts 다름`);
        } else if (JSON.stringify(gotTexts.map((texts) => texts.length)) !== JSON.stringify(wantTexts.map((texts) => texts.length))) {
          problems.push(`${id} ko: texts 길이 다름`);
        }
      }
    }
    expect(problems, "골든과 다른 경우").toEqual([]);

    const type32Values = new Set(Object.values(golden.snapshots).flatMap((byLocale) => Object.values(byLocale).map((snapshot) => snapshot.type32)));
    expect(type32Values.size, "골든 전체의 서로 다른 type32 값").toBe(32);

    // 견줌이 빈 비교가 아님: 골든 사본 하나의 sources[0].slot 을 바꾸면 달라야 한다
    const sample = Object.values(golden.snapshots)[0]?.ko;
    const target = sample?.sections.find((section) => section.sources.length > 0);
    expect(target, "sources 가 있는 구획").toBeDefined();
    if (sample !== undefined && target !== undefined) {
      const first = target.sources[0];
      const changed: SelectionSnapshot = {
        ...sample,
        sections: sample.sections.map((section) =>
          section === target && first !== undefined
            ? { ...section, sources: [{ ...first, slot: first.slot + 1 }, ...section.sources.slice(1)] }
            : section,
        ),
      };
      expect(sourcesOf(changed), "slot 을 바꾼 사본").not.toBe(sourcesOf(sample));
    }
  }, LONG_TIMEOUT);

  it("TC-result-expectation-gap-026 한국어 밖 언어 판의 결과 문장 글이 바꾸기 전과 같다", async () => {
    const golden = readGolden();
    await expectFixturesReady();
    const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME, dumpSelection } = await import("@/server/results/selection-snapshot");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { SUBTYPE_SYSTEM } = await import("@/server/result-view/subtypes");
    expect(SELECTION_FIXTURE_INPUTS.length, "SELECTION_FIXTURE_INPUTS 길이").toBeGreaterThanOrEqual(32);

    let differentSentences = 0;
    const missing: string[] = [];
    for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
      const want = golden.snapshots[id]?.en;
      if (want === undefined) {
        missing.push(`${id}: 골든 en 없음`);
        continue;
      }
      const dumped = await settle(() => dumpSelection(input, "en", SELECTION_REFERENCE_TIME));
      if (!dumped.ok) {
        missing.push(`${id}: dumpSelection 던짐 ${describeError(dumped.error)}`);
        continue;
      }
      const wantBySection = new Map(want.sections.map((section) => [section.sectionId, section.texts]));
      for (const section of dumped.value.sections) {
        const wantTexts = wantBySection.get(section.sectionId) ?? [];
        const length = Math.max(section.texts.length, wantTexts.length);
        for (let index = 0; index < length; index += 1) {
          if (section.texts[index] !== wantTexts[index]) differentSentences += 1;
        }
      }

      const reading = await settle(() => buildResultReading(input, "en", SELECTION_REFERENCE_TIME));
      if (!reading.ok) {
        missing.push(`${id}: buildResultReading 던짐 ${describeError(reading.error)}`);
        continue;
      }
      const goldenTexts = new Set(want.sections.flatMap((section) => section.texts));
      const read = reading.value;
      const sentences = [
        ...read.yearFortune,
        ...read.personality.features,
        ...read.personality.others,
        ...read.sections.flatMap((section) => (section.kind === "sentences" ? section.sentences : [])),
      ];
      // 나눌 수 있는 대유형은 대유형 판정이 고르던 자리가 세부형 문장이 된다(ADR-0039 2.3, TC-epic-20261116-002).
      // 그 문장은 출처 system 이 subtype32 이라 골든 글에 없는 것이 맞고, 나머지 문장은 바꾸기 전 글과 같아야 한다.
      const outsiders = sentences.filter((sentence) => sentence.source.system !== SUBTYPE_SYSTEM && !goldenTexts.has(sentence.text));
      if (outsiders.length > 0) missing.push(`${id}: 읽기 en 문장 ${outsiders.length}개가 골든에 없음`);
    }
    expect(missing, "골든에 없거나 던진 경우").toEqual([]);
    expect(differentSentences, "골든 en 과 다른 문장 수").toBe(0);
  }, LONG_TIMEOUT);
});

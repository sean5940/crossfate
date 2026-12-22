// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { sortedJson } from "../../../scripts/sorted-json";
import { ITEM_KEY_PATTERN, itemKeyOf } from "../../result-view/reaction-items";
import {
  SELECTION_FIXTURE_INPUTS,
  SELECTION_LOCALES,
  SELECTION_REFERENCE_TIME,
  dumpSelection,
} from "../selection-snapshot";
import type { SelectionSnapshot } from "../selection-snapshot";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 120_000 });

interface SelectionGolden {
  baseCommit: string;
  referenceTime: string;
  snapshots: Record<string, Record<string, SelectionSnapshot>>;
}

const golden = JSON.parse(
  readFileSync(fileURLToPath(new URL("../__fixtures__/selection-base.json", import.meta.url)), "utf8"),
) as SelectionGolden;

type Dumped = Record<string, Record<string, SelectionSnapshot>>;

let dumped: Dumped = {};

beforeAll(async () => {
  const result: Dumped = {};
  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const byLocale: Record<string, SelectionSnapshot> = {};
    for (const locale of SELECTION_LOCALES) {
      byLocale[locale] = await dumpSelection(input, locale, SELECTION_REFERENCE_TIME);
    }
    result[id] = byLocale;
  }
  dumped = result;
});

/** 골든은 키를 정렬해 쓰므로 양쪽을 키 순서와 무관하게 견준다. */
function sourcesOf(snapshot: SelectionSnapshot): string {
  return sortedJson(snapshot.sections.map((section) => [section.sectionId, section.sources]));
}

/** 입력 id와 로캘마다 지금 판과 골든 쌍을 돌며 어긋난 곳을 모은다. */
function mismatches(differs: (now: SelectionSnapshot, base: SelectionSnapshot, locale: string) => boolean): string[] {
  const found: string[] = [];
  for (const { id } of SELECTION_FIXTURE_INPUTS) {
    for (const locale of SELECTION_LOCALES) {
      const now = dumped[id]?.[locale];
      const base = golden.snapshots[id]?.[locale];
      if (now === undefined || base === undefined || differs(now, base, locale)) found.push(`${id} ${locale}`);
    }
  }
  return found;
}

describe("바꾸기 전 선택 골든", () => {
  it("골든의 입력 id와 입력마다 한국어·영어 두 로캘이 픽스처와 같고 기준 시각이 일치한다", () => {
    expect(Object.keys(golden.snapshots).sort()).toEqual(SELECTION_FIXTURE_INPUTS.map((entry) => entry.id).sort());
    for (const byLocale of Object.values(golden.snapshots)) {
      expect(Object.keys(byLocale).sort()).toEqual([...SELECTION_LOCALES].sort());
    }
    expect(new Date(golden.referenceTime).getTime()).toBe(SELECTION_REFERENCE_TIME.getTime());
  });

  it("골든 전체의 서로 다른 유형 값이 32개다", () => {
    const type32Values = new Set(
      Object.values(golden.snapshots).flatMap((byLocale) => Object.values(byLocale).map((snapshot) => snapshot.type32)),
    );
    expect(type32Values.size).toBe(32);
  });

  it("지금 판의 유형·축 점수·교차 판정이 두 로캘 모두 골든과 같다", () => {
    const found = mismatches(
      (now, base) =>
        now.type32 !== base.type32 ||
        sortedJson(now.scores) !== sortedJson(base.scores) ||
        JSON.stringify(now.crossVerdicts) !== JSON.stringify(base.crossVerdicts),
    );
    expect(found).toEqual([]);
  });

  it("지금 판의 구획 차례와 문장 출처 자리가 두 로캘 모두 골든과 같다", () => {
    expect(mismatches((now, base) => sourcesOf(now) !== sourcesOf(base))).toEqual([]);
  });

  it("영어 문장 글은 골든과 같고 한국어는 구획별 문장 수만 같다", () => {
    const found = mismatches((now, base, locale) => {
      const nowTexts = now.sections.map((section) => section.texts);
      const baseTexts = base.sections.map((section) => section.texts);
      return locale === "en"
        ? JSON.stringify(nowTexts) !== JSON.stringify(baseTexts)
        : JSON.stringify(nowTexts.map((texts) => texts.length)) !== JSON.stringify(baseTexts.map((texts) => texts.length));
    });
    expect(found).toEqual([]);
  });

  it("골든에 적힌 문장 출처가 모두 항목 키 꼴이다", () => {
    const badKeys = Object.values(golden.snapshots).flatMap((byLocale) =>
      Object.values(byLocale).flatMap((snapshot) =>
        snapshot.sections.flatMap((section) => section.sources.map(itemKeyOf).filter((key) => !ITEM_KEY_PATTERN.test(key))),
      ),
    );
    expect(badKeys).toEqual([]);
  });

  it("골든 사본의 첫 출처 slot 을 1 올리면 출처 견줌이 달라진다", () => {
    const sample = Object.values(golden.snapshots)[0]?.ko;
    const target = sample?.sections.find((section) => section.sources.length > 0);
    const first = target?.sources[0];
    if (sample === undefined || target === undefined || first === undefined) throw new Error("출처가 있는 구획이 골든에 없다");
    const changed: SelectionSnapshot = {
      ...sample,
      sections: sample.sections.map((section) =>
        section === target ? { ...section, sources: [{ ...first, slot: first.slot + 1 }, ...section.sources.slice(1)] } : section,
      ),
    };
    expect(sourcesOf(changed)).not.toBe(sourcesOf(sample));
  });
});

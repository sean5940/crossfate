/** 시기 글자와 시기 문장의 방향(TC-001·002·003). */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReadingBaseDump, ReferenceSet } from "@/test-support/reading-accuracy";

import {
  loadAxes,
  loadAxesCorrections,
  loadAxesTimingIndicators,
  loadAxesTimingJudge,
  loadAxesTimingSign,
  loadEngines,
  loadEnginesCorrections,
  loadReadingAccuracy,
  loadTimingReconcile,
} from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

/** ADR-0073 2.1 부호 표다. 곱한 값이 양수면 만기 쪽이다. */
const SIGN = { E1: 1, E2: -1, E3: 1 } as const;

/** 서머타임 기간 자정 직후에 태어나 한 시간을 빼면 일주가 전날로 가는 표본이다(ADR-0080 2.2·2.3). 이 밖의 표본은 E2 가 덤프와 같아야 한다. */
const PILLAR_MOVED_E2 = ["audit-0312", "audit-0408", "audit-0432"];

type Meaning = "late" | "early" | "neutral";
interface TimingSentenceClass {
  code: string;
  meaning: Meaning;
  basis: string;
}

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;
let classes: ReferenceSet<TimingSentenceClass>;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
  classes = await support.loadReferenceSet<TimingSentenceClass>("timing-sentence-classes");
});

afterAll(() => restoreNetwork());

describe("시기 판정", () => {
  it("TC-reading-accuracy-fix-001 시기 글자가 세 소축의 부호를 맞춘 평균 방향과 같다", async () => {
    const { TYPE_DOMAIN_CUTS, computeAxes, timingLetterDirection } = await loadAxes();
    const { TIMING_SIGN_TABLE, alignedTimingValue, timingDirectionOf } = await loadAxesTimingSign();
    const { auditSample } = await loadReadingAccuracy();
    const samples = auditSample();
    expect(samples, "점검 표본 수").toHaveLength(1200);
    expect(TIMING_SIGN_TABLE, "부호 표").toEqual(SIGN);

    const wrongLetter: string[] = [];
    const wrongValue: string[] = [];
    const agreed = { late: 0, early: 0 };
    const wrongAgreed: string[] = [];
    for (const { id, input } of samples) {
      const { subAxes, typeKey } = computeAxes(input);
      const parts = [subAxes.E1 * SIGN.E1, subAxes.E2 * SIGN.E2, subAxes.E3 * SIGN.E3];
      const mean = parts.reduce((sum, part) => sum + part, 0) / 3;
      // 시기 글자는 0 이 아니라 시기 영역의 가르는 값에서 갈린다(ADR-0079 2.2).
      const letter = timingLetterDirection(subAxes, TYPE_DOMAIN_CUTS.E) === "late" ? "만기" : "조기";
      if (!typeKey.endsWith(letter)) wrongLetter.push(`${id}: 평균 ${mean}, 유형 ${typeKey}`);

      const aligned = alignedTimingValue(subAxes);
      if (Math.abs(aligned - mean) > 1e-9 || timingDirectionOf(aligned) !== (mean >= 0 ? "late" : "early")) {
        wrongValue.push(`${id}: 평균 ${mean}, 함수 ${aligned}`);
      }

      if (parts.every((part) => part >= 0)) {
        agreed.late += 1;
        if (!typeKey.endsWith("만기")) wrongAgreed.push(id);
      } else if (parts.every((part) => part < 0)) {
        agreed.early += 1;
        if (!typeKey.endsWith("조기")) wrongAgreed.push(id);
      }
    }
    expect(agreed.late, "세 소축이 모두 만기 쪽인 표본 수").toBeGreaterThan(0);
    expect(agreed.early, "세 소축이 모두 조기 쪽인 표본 수").toBeGreaterThan(0);
    expect.soft(wrongLetter, "가르는 값이 정한 방향과 시기 글자가 다른 표본").toEqual([]);
    expect.soft(wrongAgreed, "세 소축이 한쪽인데 글자가 반대인 표본").toEqual([]);
    expect.soft(wrongValue, "부호를 맞춘 평균 함수가 다른 표본").toEqual([]);
  });

  it("TC-reading-accuracy-fix-002 E2 점수는 표본 1,200건 모두 바꾸기 전과 같다", async () => {
    const { computeAxes } = await loadAxes();
    const { judgeE2 } = await loadAxesTimingJudge();
    const { computeTimingIndicators } = await loadAxesTimingIndicators();
    const { computePillars } = await loadEngines();
    const { NO_CORRECTIONS, computePillarsWith } = await loadEnginesCorrections();
    const { computeAxesWith } = await loadAxesCorrections();
    const { auditSample } = await loadReadingAccuracy();
    const before = new Map(baseDump.samples.map(({ id, e2 }) => [id, e2]));
    const samples = auditSample();
    expect(samples, "점검 표본 수").toHaveLength(1200);

    // 덤프를 뽑은 기계와 부동소수 끝자리가 다를 수 있어 차이 1e-9 까지 같은 값으로 본다(ADR-0073 2.12). 부호는 그대로 같아야 한다.
    const same = (base: number, now: number) => Math.abs(now - base) <= 1e-9 && Math.sign(now) === Math.sign(base);
    const exempt: string[] = [];
    const changed = samples.flatMap(({ id, input }) => {
      const judged = judgeE2(computeTimingIndicators(input)).value;
      const { E2 } = computeAxes(input).subAxes;
      const base = before.get(id);
      if (base === undefined) return [`${id}: 덤프에 없다`];
      // reading-accuracy-calendar 가 연·월·일주를 바꾼 표본만 갈래를 끈 계산으로 덤프와 견준다(ADR-0080 2.7).
      // 시주만 바뀐 표본을 포함한 나머지는 지금 값이 덤프와 같아야 한다.
      const [now, old] = [computePillars(input), computePillarsWith(input, NO_CORRECTIONS)];
      const pillarsKept = now.year === old.year && now.month === old.month && now.day === old.day;
      const uncorrected = computeAxesWith(input, NO_CORRECTIONS).subAxes.E2;
      if (!pillarsKept && !same(base, E2)) exempt.push(id);
      if (same(base, uncorrected) && same(judged, E2) && (!pillarsKept || same(base, E2))) return [];
      return [`${id}: 기둥 ${pillarsKept ? "그대로" : "바뀜"}, 갈래 끈 값 ${uncorrected}, 덤프 ${base}, 판정 ${judged}(차이 ${Math.abs(judged - base)}), 소축 ${E2}(차이 ${Math.abs(E2 - base)})`];
    });
    expect({ changed, exempt }, `E2 가 바뀐 표본 ${changed.length}건. 첫 표본: ${changed[0] ?? "없음"}`).toEqual({ changed: [], exempt: PILLAR_MOVED_E2 });
  });

  it("TC-reading-accuracy-fix-003 어떤 결과에도 제목의 시기와 반대로 말하는 문장이 없다", async () => {
    const { auditSample, isTimingCode, resultSentences, timingSentenceCatalog } = await loadReadingAccuracy();
    const { TIMING_SENTENCE_DIRECTION } = await loadTimingReconcile();
    const meaningOf = new Map(classes.values.map(({ code, meaning }) => [code, meaning]));
    expect(meaningOf.size, "분류표에 겹친 코드가 없다").toBe(classes.values.length);
    const opposite = { late: "early", early: "late" } as const;
    const contradicts = (title: "late" | "early", codes: readonly string[]) =>
      codes.filter((code) => meaningOf.get(code) === opposite[title]);

    const before = baseDump.samples.filter(({ timingTitle, sentenceCodes }) => contradicts(timingTitle, sentenceCodes).length > 0);
    expect(before.length, "바꾸기 전 덤프에서 분류표가 찾은 모순 수").toBeGreaterThan(0);

    const unclassified = new Set<string>();
    const contradictions: string[] = [];
    let timingCodes = 0;
    for (const locale of ["ko", "en"] as const) {
      for (const { code } of timingSentenceCatalog(locale)) if (!meaningOf.has(code)) unclassified.add(code);
      for (const { id, input } of auditSample()) {
        const { timingTitle, codes } = await resultSentences(input, locale);
        for (const code of codes.filter(isTimingCode)) {
          timingCodes += 1;
          if (!meaningOf.has(code)) unclassified.add(code);
        }
        const wrong = contradicts(timingTitle, codes);
        if (wrong.length > 0) contradictions.push(`${locale} ${id}: 제목 ${timingTitle}, 문장 ${wrong.join(" ")}`);
      }
    }
    expect(timingCodes, "결과에서 읽은 시기 문장 수").toBeGreaterThan(0);
    expect([...unclassified], "분류표에 없는 시기 문장").toEqual([]);
    expect.soft(contradictions.length, `제목과 반대로 말하는 결과 수. 예: ${contradictions.slice(0, 3).join(" / ")}`).toBe(0);

    const direction = Object.entries(TIMING_SENTENCE_DIRECTION);
    expect.soft(direction.length, "구현의 문장 방향 표 항목 수").toBeGreaterThan(0);
    expect.soft(direction.filter(([code, value]) => meaningOf.get(code) !== value), "분류표와 다른 방향 항목").toEqual([]);
  });
});

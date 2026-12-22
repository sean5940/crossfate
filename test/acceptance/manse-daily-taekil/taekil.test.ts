// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

import { TAEKIL_MAX_PICKS, TAEKIL_RULES, pickTaekil } from "../../../packages/engines/src/date-tools";
import type { BirthInput } from "../../../packages/engines/src/index";

import {
  DISCLAIMER_MARKS,
  DM10,
  KASI_2027,
  MONTHS_2027,
  PURPOSES,
  S01_INPUT,
  SAMPLES,
  TAEKIL_RULE_MARKS,
  assertDayMasterInputs,
  assertKasi2027Fixture,
  assertSamplesFixture,
  assertTenGodReference,
  dayMasterOf,
  engineTenGod,
  expectedTenGod,
  forbiddenHits,
  ganji,
  missingMarks,
  sampleInput,
} from "./helpers";

// TC-008 이 택일을 3,072번 부른다.
vi.setConfig({ testTimeout: 120_000 });

type Purpose = (typeof PURPOSES)[number];

beforeAll(() => {
  assertSamplesFixture();
  assertKasi2027Fixture();
  assertTenGodReference();
  assertDayMasterInputs();
});

/** 결과가 `ok` 인지 단언하고 한 달 택일로 좁힌다. */
function taekilMonth(input: BirthInput, purpose: Purpose, month: string) {
  const result = pickTaekil(input, purpose, month);
  expect(result.ok, `${input.date} ${purpose} ${month} ${JSON.stringify(result)}`).toBe(true);
  if (!result.ok) throw new Error("닿지 않는다");
  return result;
}

/** 목적마다 0 으로 시작하는 셈. */
function perPurpose(): Record<Purpose, number> {
  return { move: 0, marriage: 0, opening: 0, contract: 0 };
}

describe("택일", () => {
  it('TC-manse-daily-taekil-007 2027년 열두 달의 택일 결과에서 손 없는 날 표시가 공개 기준값의 음력 끝자리 9·0 날과 같다', () => {
    let sonFreeTotal = 0;
    for (const month of MONTHS_2027) {
      const kasiDays = KASI_2027.filter((d) => d.date.startsWith(month));
      const expectedSonFree = kasiDays.filter((d) => [9, 0].includes(d.lunar.day % 10)).map((d) => d.date);

      const byPurpose = PURPOSES.map((purpose) => taekilMonth(S01_INPUT, purpose, month).days);
      for (const [i, days] of byPurpose.entries()) {
        const label = `${month} ${PURPOSES[i]}`;
        expect(days.map(({ date, lunar }) => ({ date, lunar })), label).toEqual(
          kasiDays.map(({ date, lunar }) => ({ date, lunar })),
        );
        expect(days.filter((d) => d.sonFree).map((d) => d.date), label).toEqual(expectedSonFree);
        expect(days.map((d) => ganji(d.iljin)), `${label} 일진`).toEqual(kasiDays.map((d) => d.iljin));
        expect(days.map((d) => d.relation), `${label} 관계`).toEqual(
          days.map((d) => engineTenGod(dayMasterOf(S01_INPUT), d.iljin.stem)),
        );
        expect(days, label).toStrictEqual(byPurpose[0]);
      }
      sonFreeTotal += expectedSonFree.length;
    }
    console.info(`2027년 손 없는 날 ${sonFreeTotal}일`);
  });

  it('TC-manse-daily-taekil-008 목적 넷·표본 일간·열두 달 조합마다 고른 날이 그 달 안이고 날마다 까닭이 있으며 고를 날이 없으면 빈 목록과 까닭 표지가 나온다', () => {
    const empty = perPurpose();
    const filled = perPurpose();

    for (const sample of SAMPLES) {
      const input = sampleInput(sample);
      const dm = dayMasterOf(input);
      for (const purpose of PURPOSES) {
        const rule = TAEKIL_RULES[purpose];
        for (const month of MONTHS_2027) {
          const label = `${sample.id} ${purpose} ${month}`;
          const result = taekilMonth(input, purpose, month);
          expect(pickTaekil(input, purpose, month), label).toStrictEqual(result);

          const { days, picks, emptyReason } = result;
          // 후보가 있는데 덜 고르거나 비워 두면 실패한다.
          const candidates = days.filter(
            (d) => rule.favored.includes(d.relation) && (rule.sonFree !== "required" || d.sonFree),
          );
          expect(picks.length, label).toBe(Math.min(TAEKIL_MAX_PICKS, candidates.length));
          expect(new Set(picks.map((p) => p.date)).size, label).toBe(picks.length);
          expect(emptyReason, label).toBe(picks.length === 0 ? "no_pick" : null);
          if (picks.length === 0) empty[purpose] += 1;
          else filled[purpose] += 1;

          for (const pick of picks) {
            const at = `${label} ${pick.date}`;
            expect(pick.date.startsWith(`${month}-`), at).toBe(true);
            const { date, lunar, sonFree, iljin, relation } = pick;
            expect({ date, lunar, sonFree, iljin, relation }, at).toEqual(days.find((d) => d.date === date));
            expect(relation, at).toBe(engineTenGod(dm, iljin.stem));
            expect(pick.relationLabel, at).toBe(expectedTenGod(dm, iljin.stem));
            expect(pick.reason.trim(), at).not.toBe("");
            expect(rule.favored, at).toContain(relation);
            if (rule.sonFree === "required") expect(sonFree, at).toBe(true);
          }
        }
      }
    }

    for (const purpose of PURPOSES) {
      expect(filled[purpose], `${purpose} 고른 날이 있는 조합`).toBeGreaterThan(0);
    }
    console.info(`고른 날이 없는 조합(목적마다 384개 중) ${JSON.stringify(empty)}`);
  });

  it('TC-manse-daily-taekil-011 택일 결과마다 쓴 규칙 글과 참고용 문장이 있고 실제로 나온 까닭 글에 금지 낱말이 없다', () => {
    const texts = new Set<string>();
    const reasons = perPurpose();

    for (const input of DM10) {
      for (const purpose of PURPOSES) {
        for (const month of MONTHS_2027) {
          const label = `${input.date} ${purpose} ${month}`;
          const { rules, disclaimer, picks } = taekilMonth(input, purpose, month);
          expect(missingMarks(rules, TAEKIL_RULE_MARKS), `${label} 규칙 글`).toEqual([]);
          expect(missingMarks(disclaimer, DISCLAIMER_MARKS), `${label} 참고용 문장`).toEqual([]);
          texts.add(rules).add(disclaimer);
          for (const pick of picks) texts.add(pick.reason);
          reasons[purpose] += picks.length;
        }
      }
    }

    expect(forbiddenHits(texts)).toEqual([]);
    for (const purpose of PURPOSES) {
      expect(reasons[purpose], `${purpose} 까닭 글`).toBeGreaterThan(0);
    }
  });
});

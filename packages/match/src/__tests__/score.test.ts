import { describe, expect, it, vi } from "vitest";

import { matchGrade, matchRead, matchTier, toScore, type MatchVerdict } from "../index";
import { madeUpPairs, madeUpPeople, readBirth } from "./people";

vi.setConfig({ testTimeout: 60_000 });

const pairs = madeUpPairs(4_000, 20261226).map(([a, b]) => ({ a, b, reading: matchRead(a, b) }));
const share = (hits: number) => (100 * hits) / pairs.length;

describe("점수와 등급", () => {
  it("보통인 두 사람이 70점이고 40점 아래와 99점 위는 없다", () => {
    expect(toScore(0)).toBe(70);
    expect(toScore(0.1)).toBe(76);
    expect(toScore(-3)).toBe(40);
    expect(toScore(1)).toBe(99);
  });

  it("값이 커질 때 점수가 내려가지 않는다", () => {
    const scores = Array.from({ length: 401 }, (_, i) => toScore((i - 200) / 100));
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
  });

  it.each([
    [49, "careful"],
    [50, "work"],
    [59, "work"],
    [60, "fair"],
    [71, "fair"],
    [72, "good"],
    [84, "good"],
    [85, "best"],
  ])("%i점의 등급은 %s 다", (score, grade) => {
    expect(matchGrade(score)).toBe(grade);
  });

  it("지어낸 생일로 셈하면 `/match` 에 적은 몫대로 퍼진다", () => {
    const scores = pairs.map(({ reading }) => toScore(reading.overall));
    const middle = share(scores.filter((s) => s >= 50 && s <= 84).length);
    const high = share(scores.filter((s) => s >= 85).length);
    expect(middle).toBeGreaterThan(84);
    expect(middle).toBeLessThan(93);
    expect(high).toBeGreaterThan(4);
    expect(high).toBeLessThan(10);
    expect(100 - middle - high).toBeGreaterThan(2);
    expect(100 - middle - high).toBeLessThan(8);
  });

  it("생일이 같고 시각을 둘 다 비우면 99점이다", () => {
    for (let i = 0; i < 60; i += 1) {
      const birthday = new Date(Date.UTC(1962, 3, 11) + i * 307 * 86_400_000).toISOString().slice(0, 10);
      expect(toScore(matchRead(readBirth(birthday), readBirth(birthday)).overall), birthday).toBe(99);
    }
  });
});

/** 두 사람이 서로 다른 쪽에 섰다고 말해도 되는지다. 한 사람이 가운데면 꽤 떨어져 있어야 한다. */
const differs = ({ sides, gap }: MatchVerdict) => sides[0] !== sides[1] && (!sides.includes("middle") || gap >= 0.75);
const sameSide = ({ sides }: MatchVerdict) => sides[0] === sides[1] && sides[0] !== "middle";

describe("단계는 글이 참일 때만 붙는다", () => {
  const people = madeUpPeople(60, 7);
  const verdicts = people.flatMap((a, i) => people.slice(i + 1).flatMap((b) => matchRead(a, b).verdicts));

  it.each(["M1", "M2", "M3", "M4", "M5"])("%s", (id) => {
    const mine = verdicts.filter((v) => v.def.id === id);
    const high = mine.filter((v) => matchTier(v) === "high");
    const low = mine.filter((v) => matchTier(v) === "low");
    expect(high.length).toBeGreaterThan(0);
    expect(low.length).toBeGreaterThan(0);
    // 앞장서는 일(M1)만 서로 달라야 잘 맞는다.
    expect(high.filter((v) => differs(v) !== (id === "M1"))).toEqual([]);
    expect(low.filter((v) => (id === "M1" ? !sameSide(v) : !differs(v)))).toEqual([]);
  });

  it("맥락만 말하는 갈래는 늘 가운데다", () => {
    expect(new Set(verdicts.filter((v) => v.def.id === "M6").map(matchTier))).toEqual(new Set(["mid"]));
  });
});

/** 카드는 한쪽인데 접힘 안에 그쪽을 말하는 체계가 없고 반대쪽만 있다. */
function cardContradicts(item: MatchVerdict): boolean {
  const tier = matchTier(item);
  if (tier === "mid") return false;
  const signs = item.verdict.scores.map(({ score }) => Math.sign(score) * (tier === "high" ? 1 : -1));
  return !signs.includes(1) && signs.includes(-1);
}

it("카드와 접힘 안의 체계가 반대로 말하는 궁합은 열에 하나를 넘지 않는다", () => {
  expect(share(pairs.filter(({ reading }) => reading.verdicts.some(cardContradicts)).length)).toBeLessThan(10);
});

it("두 사람의 차례를 바꿔도 점수와 단계가 같다", () => {
  for (const { a, b, reading } of pairs.slice(0, 1_000)) {
    const swapped = matchRead(b, a);
    expect(toScore(swapped.overall)).toBe(toScore(reading.overall));
    expect(swapped.verdicts.map(matchTier)).toEqual(reading.verdicts.map(matchTier));
  }
});

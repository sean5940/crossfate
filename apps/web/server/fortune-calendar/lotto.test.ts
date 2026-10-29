import { describe, expect, it } from "vitest";

import { drawLottoLines, formatLottoLine, LOTTO_SEED_PREFIX, lottoLines } from "./lotto";

/** 호출할 때마다 정해 둔 값을 돌려주는 가짜 난수다. 마지막 값 뒤에는 처음으로 돌아간다. */
function sequence(values: readonly number[]): { next: () => number; calls: () => number } {
  let count = 0;
  return {
    next: () => {
      const value = values[count % values.length] ?? 0;
      count += 1;
      return value;
    },
    calls: () => count,
  };
}

/** 한 줄을 뽑는 데 쓰는 난수 여섯 번을 모두 같은 값으로 채운다 */
function lineDraws(value: number): number[] {
  return [value, value, value, value, value, value];
}

describe("로또 다섯 줄", () => {
  it("매치와 주가 정해지면 서로 다른 여섯 수 오름차순 줄 다섯이 나온다", () => {
    const lines = lottoLines("m-a", "2026-10-12");

    expect(lines).toHaveLength(5);
    for (const line of lines) {
      expect(line).toHaveLength(6);
      expect(line.every((value) => Number.isInteger(value) && value >= 1 && value <= 45)).toBe(true);
      expect([...line].sort((x, y) => x - y)).toEqual([...line]);
      expect(new Set(line).size).toBe(6);
    }
    expect(new Set(lines.map(formatLottoLine)).size).toBe(5);
  });

  it("같은 매치와 같은 주를 두 번 부르면 같은 다섯 줄이 나온다", () => {
    expect(lottoLines("m-a", "2026-10-12")).toEqual(lottoLines("m-a", "2026-10-12"));
  });

  it("매치가 다르면 다섯 줄이 달라진다", () => {
    expect(lottoLines("m-a", "2026-10-12")).not.toEqual(lottoLines("m-b", "2026-10-12"));
  });

  it("주가 다르면 다섯 줄이 달라진다", () => {
    expect(lottoLines("m-a", "2026-10-12")).not.toEqual(lottoLines("m-a", "2026-10-19"));
  });

  it("알려진 매치와 주의 다섯 줄이 처음 정한 값과 같다", () => {
    // 회귀 방지용이다. 알고리즘이나 씨앗 꼴이 바뀌면 이미 본 사람의 줄이 바뀌므로 깨져야 한다.
    expect(lottoLines("m-fc-x", "2026-10-12").map(formatLottoLine)).toEqual([
      "5 · 6 · 26 · 29 · 37 · 41",
      "11 · 12 · 22 · 24 · 34 · 42",
      "9 · 18 · 22 · 35 · 40 · 45",
      "6 · 16 · 27 · 30 · 36 · 45",
      "8 · 9 · 18 · 25 · 29 · 37",
    ]);
  });

  it("씨앗 앞머리는 fortune-calendar/lotto/v1 이다", () => {
    expect(LOTTO_SEED_PREFIX).toBe("fortune-calendar/lotto/v1");
  });

  it("난수가 0에 가까우면 1부터 6까지 줄이 나온다", () => {
    const rng = sequence([...lineDraws(0), ...lineDraws(0.5), ...lineDraws(0.3), ...lineDraws(0.7), ...lineDraws(0.9)]);

    expect(drawLottoLines(rng.next)[0]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("난수가 1에 가까우면 45가 든 줄이 나온다", () => {
    const rng = sequence([...lineDraws(0.999999), ...lineDraws(0), ...lineDraws(0.5), ...lineDraws(0.3), ...lineDraws(0.7)]);

    expect(drawLottoLines(rng.next)[0]).toEqual([1, 2, 3, 4, 5, 45]);
  });

  it("앞서 나온 줄과 같은 줄은 버리고 같은 난수열에서 이어 뽑는다", () => {
    // 첫째와 둘째 시도가 같은 줄이라 둘째는 버려진다. 시도 여섯 번(난수 36번)에 다섯 줄이 찬다.
    const rng = sequence([
      ...lineDraws(0),
      ...lineDraws(0),
      ...lineDraws(0.999999),
      ...lineDraws(0.5),
      ...lineDraws(0.3),
      ...lineDraws(0.7),
    ]);

    const lines = drawLottoLines(rng.next);

    expect(lines).toHaveLength(5);
    expect(lines.slice(0, 2)).toEqual([
      [1, 2, 3, 4, 5, 6],
      [1, 2, 3, 4, 5, 45],
    ]);
    expect(new Set(lines.map(formatLottoLine)).size).toBe(5);
    expect(rng.calls()).toBe(36);
  });

  it("같은 줄만 나오는 난수면 시도 상한에서 오류를 던진다", () => {
    const rng = sequence([0]);

    expect(() => drawLottoLines(rng.next)).toThrow(Error);
    expect(rng.calls()).toBe(200 * 6);
  });
});

describe("로또 줄 표기", () => {
  it("여섯 수를 가운뎃점으로 이어 적는다", () => {
    expect(formatLottoLine([3, 11, 19, 24, 32, 41])).toBe("3 · 11 · 19 · 24 · 32 · 41");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const store = vi.hoisted(() => ({
  getReading: vi.fn(),
  getMatch: vi.fn(),
}));
vi.mock("@/lib/store", () => store);

import { getPersonSource } from "./person-source";

function reading(id: string, date: string) {
  return { id, input: { date }, createdAt: "2026-09-06T00:00:00.000Z" };
}

beforeEach(() => {
  store.getReading.mockReset();
  store.getMatch.mockReset();
});

describe("getPersonSource: 저장된 결과에서 사람 읽기", () => {
  it("2026-10-12 부터 열흘 동안 태어난 사람의 일간이 갑부터 계까지 순번 0~9 로 나온다", async () => {
    // 일진 순번 55~59 와 0~4 가 이어지는 열흘이라 천간 열 글자가 한 번씩 나온다
    const dates = Array.from({ length: 10 }, (_, offset) => `2026-10-${String(12 + offset)}`);
    store.getReading.mockImplementation(async (id: string) => reading(id, dates[Number(id)] ?? "2026-10-12"));

    const stems = await Promise.all(dates.map(async (_, index) => (await getPersonSource().person(String(index)))?.dayMaster));

    expect(stems).toEqual([5, 6, 7, 8, 9, 0, 1, 2, 3, 4]);
  });

  it("양력 생년월일 문자열이 연·월·일 숫자로 풀린다", async () => {
    store.getReading.mockResolvedValue(reading("r1", "1995-03-04"));

    const person = await getPersonSource().person("r1");

    expect(person?.birth).toEqual({ year: 1995, month: 3, day: 4 });
  });

  it("저장소에 없는 결과 아이디는 null 이다", async () => {
    store.getReading.mockResolvedValue(null);

    expect(await getPersonSource().person("missing")).toBeNull();
  });

  it("저장된 결과가 있으면 소축 원값을 일하는 방식 축에 묶인 8개 id 로 낸다", async () => {
    store.getReading.mockResolvedValue(reading("r1", "1990-05-17"));

    const values = await getPersonSource().subAxes("r1");

    expect(Object.keys(values ?? {})).toHaveLength(8);
  });

  it("저장소에 없는 결과 아이디의 소축 값은 null 이다", async () => {
    store.getReading.mockResolvedValue(null);

    expect(await getPersonSource().subAxes("missing")).toBeNull();
  });

  it("궁합을 읽으면 저장된 a, b 순서대로 두 사람이 나온다", async () => {
    store.getMatch.mockResolvedValue({ id: "m1", a: "ra", b: "rb", createdAt: "2026-09-06T00:00:00.000Z" });
    store.getReading.mockImplementation(async (id: string) => reading(id, id === "ra" ? "1995-03-04" : "1997-11-28"));

    const pair = await getPersonSource().pair("m1");

    expect([pair?.a.birth.year, pair?.b.birth.year]).toEqual([1995, 1997]);
  });

  it("궁합에 든 결과 한쪽이 지워졌으면 null 이다", async () => {
    store.getMatch.mockResolvedValue({ id: "m1", a: "ra", b: "rb", createdAt: "2026-09-06T00:00:00.000Z" });
    store.getReading.mockImplementation(async (id: string) => (id === "ra" ? reading(id, "1995-03-04") : null));

    expect(await getPersonSource().pair("m1")).toBeNull();
  });
});

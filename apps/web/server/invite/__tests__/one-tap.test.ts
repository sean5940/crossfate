// @vitest-environment node
import type { BirthInput } from "@crossfate/engines";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { StoredReading } from "@/lib/store";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const getReading = vi.hoisted(() => vi.fn());
vi.mock("@/lib/store", () => ({ getReading }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));

import { ownerCookieHeader } from "@/lib/ownership";

import { loadOneTapPeople, pickOneTapReadings } from "../one-tap";

const INVITER: StoredReading = { id: "inviter", nickname: "가온", input: { date: "1993-03-17", time: "07:20" }, createdAt: "2026-12-01T00:00:00.000Z" };

/** `day` 가 클수록 나중에 만든 결과다. */
const made = (id: string, day: number, input: string | BirthInput, nickname?: string): StoredReading => ({
  id,
  nickname,
  input: typeof input === "string" ? { date: input } : input,
  createdAt: new Date(Date.UTC(2026, 11, day)).toISOString(),
});
const idsOf = (mine: readonly StoredReading[], inviter = INVITER) => pickOneTapReadings(inviter, mine).map(({ id }) => id);

describe("바로 보기에 낼 사람 고르기", () => {
  it("시간을 고쳐 넣은 같은 사람은 가장 나중 결과 하나만 낸다", () => {
    expect(idsOf([made("old", 2, "1990-07-07", "나래"), made("new", 3, { date: "1990-07-07", time: "05:10" }, " 나래 ")])).toEqual(["new"]);
  });

  it("생일이 같고 한쪽만 이름이 비었으면 나중에 만들었어도 이름이 있는 쪽을 낸다", () => {
    expect(idsOf([made("named", 2, "1990-07-07", "나래"), made("blank", 3, "1990-07-07")])).toEqual(["named"]);
    expect(idsOf([made("blank", 2, "1990-07-07"), made("named", 3, "1990-07-07", "나래")])).toEqual(["named"]);
  });

  it("이름이 같고 생일만 고쳐 넣었으면 가장 나중 결과 하나만 낸다", () => {
    expect(idsOf([made("typo", 2, "1990-07-08", "나래"), made("fixed", 3, "1990-07-07", "나래"), made("mom", 4, "1965-05-05", "엄마")])).toEqual([
      "fixed",
      "mom",
    ]);
  });

  it("이름이 없고 태어난 해만 고쳐 넣었으면 가장 나중 결과 하나만 낸다", () => {
    expect(idsOf([made("typo", 2, "1991-07-07"), made("fixed", 3, "1990-07-07")])).toEqual(["fixed"]);
  });

  it("생일이 같아도 이름이 다르면 다른 사람이다", () => {
    expect(idsOf([made("one", 2, "1990-07-07", "나래"), made("two", 3, "1990-07-07", "다솜")])).toEqual(["one", "two"]);
  });

  it("받은 차례와 상관없이 먼저 만든 사람부터 셋까지 낸다", () => {
    const four = [made("d", 5, "1991-01-01", "라"), made("b", 3, "1992-01-01", "나"), made("a", 2, "1990-01-01"), made("c", 4, "1995-01-01", "다")];
    expect(idsOf(four)).toEqual(["a", "b", "c"]);
  });

  it("결과를 고쳐 넣어도 그 사람의 차례는 처음 만든 때를 따른다", () => {
    expect(idsOf([made("me", 2, "1990-07-07"), made("mom", 3, "1965-05-05", "엄마"), made("me-again", 4, "1990-07-07", "나래")])).toEqual([
      "me-again",
      "mom",
    ]);
  });

  it.each([
    ["입력이 모두 같다", made("x", 2, INVITER.input, "다른 이름")],
    ["생일과 이름이 같다", made("x", 2, INVITER.input.date, "가온")],
  ])("초대한 사람과 같은 사람은 내지 않는다: %s", (_name, mine) => {
    expect(idsOf([mine])).toEqual([]);
    expect(idsOf([mine, made("friend", 3, "1990-07-07", "나래")])).toEqual(["friend"]);
  });

  it("초대한 사람과 같은 사람이면 고쳐 넣은 다른 결과도 내지 않는다", () => {
    const inviter = { ...INVITER, nickname: undefined };
    expect(idsOf([made("x", 2, INVITER.input, "가온"), made("y", 3, INVITER.input.date, "가온")], inviter)).toEqual([]);
  });

  it("초대한 사람과 생일만 같은 친구는 낸다", () => {
    expect(idsOf([made("twin", 2, INVITER.input.date, "나래")])).toEqual(["twin"]);
  });
});

describe("쿠키에서 읽기", () => {
  const saved = new Map<string, StoredReading>();
  const save = (...readings: StoredReading[]) => {
    for (const reading of readings) saved.set(reading.id, reading);
    return ownerCookieHeader(readings.map(({ id }) => id));
  };

  beforeEach(() => {
    vi.stubEnv("OWNER_SECRET", "one-tap-test");
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    saved.clear();
    saved.set(INVITER.id, INVITER);
    getReading.mockReset().mockImplementation(async (id: string) => saved.get(id) ?? null);
  });
  afterEach(() => vi.unstubAllEnvs());

  const labels = async (locale: Parameters<typeof loadOneTapPeople>[1], cookie: string | null) =>
    (await loadOneTapPeople(INVITER.id, locale, cookie)).map(({ label }) => label);

  it("소유 쿠키가 일곱이면 앞의 여섯 결과만 읽는다", async () => {
    const seven = Array.from({ length: 7 }, (_, i) => made(`r${i}`, 10 - i, `199${i}-01-01`, `사람${i}`));
    const people = await loadOneTapPeople(INVITER.id, "ko", `theme=dark; ${await save(...seven)}`);
    expect(getReading.mock.calls.map(([id]) => id)).toEqual(["inviter", "r0", "r1", "r2", "r3", "r4", "r5"]);
    expect(people.map(({ readingId }) => readingId)).toEqual(["r5", "r4", "r3"]);
  });

  it("초대한 사람의 결과가 지워졌으면 빈 목록이다", async () => {
    const cookie = await save(made("r", 2, "1990-03-05", "나래"));
    expect(await labels("ko", cookie)).toHaveLength(1);
    saved.delete(INVITER.id);
    expect(await labels("ko", cookie)).toEqual([]);
  });

  it.each(["나래", "Sam", "민지3"])("단추에 닉네임을 적는다. 영문이나 숫자로 끝나도 조사가 맞다: %s", async (nickname) => {
    const cookie = await save(made("r", 2, "1990-03-05", nickname));
    expect([await labels("ko", cookie), await labels("en", cookie), await labels("ja", cookie)]).toEqual([
      [`${nickname}님으로 바로 보기`],
      [`Continue as ${nickname}`],
      [`${nickname}さんとして\u898bる`],
    ]);
  });

  it("이름이 없으면 단추에 달과 날을 적는다. 음력으로 넣었어도 저장된 날은 양력이다", async () => {
    const cookie = await save(made("r", 2, "1990-03-05"));
    expect([await labels("ko", cookie), await labels("en", cookie), await labels("ja", cookie)]).toEqual([
      ["양력 3월 5일생으로 바로 보기"],
      ["Use my March 5 birthday"],
      ["3\u67085\u65e5\u751fまれですぐ\u898bる"],
    ]);
  });

  it("태국어 단추의 날짜는 태국어로 적는다", async () => {
    const cookie = await save(made("r", 2, "1990-03-05"));
    expect(await labels("th", cookie)).toEqual(["ดูเลยด้วยวันเกิด 5 มีนาคม"]);
  });

  it("동의를 받는 언어에서는 읽지도 내지도 않는다", async () => {
    const cookie = await save(made("r", 2, "1990-03-05", "나래"));
    for (const locale of ["zh-hant", "vi"] as const) expect(await labels(locale, cookie), locale).toEqual([]);
    expect(getReading).not.toHaveBeenCalled();
  });

  it("그 언어의 나이 기준에 못 미치는 결과는 내지 않는다", async () => {
    const child = `${new Date().getUTCFullYear() - 10}-01-02`;
    const cookie = await save(made("r", 2, child, "나래"));
    expect(await labels("en", cookie)).toEqual([]);
    expect(await labels("ko", cookie)).toEqual(["나래님으로 바로 보기"]);
  });

  it("저장소를 읽지 못하면 로그 하나를 남기고 내지 않는다", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const cookie = await save(made("r", 2, "1990-03-05", "나래"), made("s", 3, "1991-03-05", "다솜"));
    getReading.mockRejectedValue(new Error("읽기 실패"));
    expect(await labels("ko", cookie)).toEqual([]);
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
});

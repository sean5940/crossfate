// @vitest-environment node
/**
 * 전에 만든 결과로 궁합을 여는 서버 액션이다. 화면을 거치지 않고 직접 보낸 요청으로 본다.
 * 소유 쿠키는 진짜 서명으로 확인하고 저장소만 대역이다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const held = vi.hoisted(() => ({
  cookie: "",
  setCookie: vi.fn(),
  readings: {} as Record<string, unknown>,
  matches: [] as { id: string; a: string; b: string }[],
  saveMatch: vi.fn(),
  saveReading: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({
    get: (name: string) => {
      const part = held.cookie.split("; ").find((p) => p.startsWith(`${name}=`));
      return part === undefined ? undefined : { name, value: part.slice(name.length + 1) };
    },
    set: held.setCookie,
  }),
}));
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => held.readings[id] ?? null,
  findMatchBetween: async (a: string, b: string) =>
    held.matches.find((m) => (m.a === a && m.b === b) || (m.a === b && m.b === a)) ?? null,
  listMatchesOf: async (id: string) =>
    held.matches.filter((m) => m.a === id || m.b === id).map((m) => ({ id: m.id, a: held.readings[m.a], b: held.readings[m.b] })),
  saveMatch: held.saveMatch,
  saveReading: held.saveReading,
}));

import { matchWithMine } from "@/app/actions";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { getMessages } from "@/i18n/messages";
import { ownerCookieHeader } from "@/lib/ownership";

const { errors } = getMessages("ko").ui;

function send(fields: Record<string, string> = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ inviterId: "ga", readingId: "na", locale: "ko", ...fields })) form.set(name, value);
  return matchWithMine(form);
}

beforeEach(async () => {
  vi.stubEnv("OWNER_SECRET", "match-with-mine-test");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,zh-hant,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  const child = `${new Date().getUTCFullYear() - 10}-01-02`;
  held.readings = Object.fromEntries(
    Object.entries({ ga: "1993-03-17", na: "1990-07-07", da: "1998-11-18", child }).map(([id, date]) => [
      id,
      { id, input: { date }, createdAt: "2026-12-26T00:00:00.000Z" },
    ]),
  );
  held.matches = [];
  held.cookie = await ownerCookieHeader(["na", "child"]);
  held.saveMatch.mockImplementation(async (a: string, b: string) => {
    const match = { id: `m-${held.matches.length + 1}`, a, b };
    held.matches.push(match);
    return match;
  });
});

afterEach(() => {
  // 어느 길로 끝나도 결과와 소유 쿠키를 새로 만들지 않는다.
  expect(held.saveReading).not.toHaveBeenCalled();
  expect(held.setCookie).not.toHaveBeenCalled();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("전에 만든 결과로 궁합 보기", () => {
  it("처음이면 초대한 사람을 앞에 두고 한 번 만들고 다시 눌러도 같은 궁합으로 간다", async () => {
    expect(await send()).toEqual({ ok: true, matchPath: "/match/m-1" });
    expect(await send()).toEqual({ ok: true, matchPath: "/match/m-1" });
    expect(await send({ locale: "en" })).toEqual({ ok: true, matchPath: "/en/match/m-1" });
    expect(held.saveMatch.mock.calls).toEqual([["ga", "na"]]);
  });

  it("내가 초대해서 만든 궁합이 있어도 그리로 간다", async () => {
    held.matches = [{ id: "mine", a: "na", b: "ga" }];
    expect(await send()).toEqual({ ok: true, matchPath: "/match/mine" });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });

  describe("같은 값을 폼으로 두 번 넣어 결과가 둘일 때", () => {
    beforeEach(() => {
      held.readings["na-2"] = { ...(held.readings.na as object), id: "na-2" };
    });

    it.each([
      ["초대받아 만든 것", { id: "first", a: "ga", b: "na" }],
      ["내가 초대해 만든 것", { id: "first", a: "na", b: "ga" }],
    ])("이 사람과 전에 본 궁합으로 간다: %s", async (_name, earlier) => {
      held.cookie = await ownerCookieHeader(["na", "na-2"]);
      held.matches = [earlier];
      expect(await send({ readingId: "na-2" })).toEqual({ ok: true, matchPath: "/match/first" });
      expect(held.saveMatch).not.toHaveBeenCalled();
    });

    it("남이 같은 값을 넣어 만든 궁합이면 알려 주지 않고 새로 만든다", async () => {
      held.cookie = await ownerCookieHeader(["na-2"]);
      held.matches = [{ id: "theirs", a: "ga", b: "na" }];
      expect(await send({ readingId: "na-2" })).toEqual({ ok: true, matchPath: "/match/m-2" });
      expect(held.saveMatch.mock.calls).toEqual([["ga", "na-2"]]);
    });

    it("시간을 고쳐 넣었으면 고친 값으로 새로 만든다", async () => {
      held.cookie = await ownerCookieHeader(["na", "na-2"]);
      held.readings["na-2"] = { ...(held.readings.na as object), id: "na-2", input: { date: "1990-07-07", time: "05:10" } };
      held.matches = [{ id: "first", a: "ga", b: "na" }];
      expect(await send({ readingId: "na-2" })).toEqual({ ok: true, matchPath: "/match/m-2" });
    });
  });

  it.each([
    ["남의 결과", { readingId: "da" }, errors.readingGone],
    ["결과 아이디가 없음", { readingId: "" }, errors.readingGone],
    ["없는 초대", { inviterId: "none" }, errors.badInvite],
    ["초대 아이디가 없음", { inviterId: "" }, errors.badInvite],
    ["내 초대에 내 결과", { inviterId: "na" }, errors.badInvite],
  ])("거절하고 저장하지 않는다: %s", async (_name, fields, error) => {
    expect(await send(fields)).toMatchObject({ ok: false, state: { error } });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });

  it("남의 결과면 이미 있는 궁합의 주소도 알려 주지 않는다", async () => {
    held.matches = [{ id: "theirs", a: "ga", b: "da" }];
    expect(await send({ readingId: "da" })).toMatchObject({ ok: false });
  });

  it("서명이 틀린 쿠키는 만든 사람으로 보지 않는다", async () => {
    held.cookie = (await ownerCookieHeader(["na"])).replace("own_na=", "own_da=");
    expect(await send({ readingId: "da" })).toMatchObject({ ok: false, state: { error: errors.readingGone } });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });

  it("지운 결과의 쿠키가 남아 있으면 만들지 않는다", async () => {
    delete held.readings.na;
    expect(await send()).toMatchObject({ ok: false, state: { error: errors.badInvite } });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });

  it("그 언어의 나이 기준에 못 미치면 만들지 않는다", async () => {
    const refused = await send({ readingId: "child", locale: "en" });
    expect(refused).toMatchObject({ ok: false, state: { error: expect.stringContaining("13") } });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });

  it.each(["zh-hant", "vi"])("동의를 받는 언어에서는 폼으로만 만든다: %s", async (locale) => {
    expect(await send({ locale })).toMatchObject({ ok: false, state: { error: birthConsentCopy(locale)!.error } });
    expect(held.saveMatch).not.toHaveBeenCalled();
  });
});

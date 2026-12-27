// @vitest-environment node
/** 결과를 만든 브라우저의 첫 화면에만 내 것으로 돌아가는 줄이 있는지 서버가 그린 HTML 로 본다. */
import { createRequire } from "node:module";

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import type { MatchWithReadings, StoredReading } from "@/lib/db/types";

const held = vi.hoisted(() => ({ cookie: "", getReading: vi.fn(), listMatchesOf: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => {} }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(held.cookie === "" ? {} : { cookie: held.cookie }),
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("@/lib/store", () => ({ getReading: held.getReading, listMatchesOf: held.listMatchesOf }));

import Home from "@/app/[locale]/page";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { getHomeMessages } from "@/components/home/messages";
import { ownerCookieHeader } from "@/lib/ownership";
import { loadMyCorner } from "@/server/home/my-corner";
import { loadFriendBoard } from "@/server/invite/friend-board";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";

vi.setConfig({ testTimeout: 60_000 });

const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string) => { window: { document: Document } };
};
const CORNER = '[data-ux-key^="ux.friend_board.03.home_"]';
const MINE: BirthInput = { date: "1994-03-15", time: "07:20" };

let readings: StoredReading[] = [];
let matches: MatchWithReadings[] = [];

function reading(id: string, date: string, nickname?: string, createdAt = "2026-12-01T00:00:00.000Z"): StoredReading {
  return { id, input: { ...MINE, date }, nickname, createdAt };
}

function met(a: StoredReading, b: StoredReading, createdAt: string): MatchWithReadings {
  return { id: `m-${a.id}-${b.id}`, createdAt, a, b };
}

async function home(locale: string): Promise<{ html: string; corner: Element | null }> {
  const html = renderToStaticMarkup(await Home({ params: Promise.resolve({ locale }) }));
  return { html, corner: new JSDOM(html).window.document.querySelector(CORNER) };
}

async function own(...ids: string[]): Promise<void> {
  held.cookie = await ownerCookieHeader(ids);
}

const loggedError = vi.spyOn(console, "error").mockImplementation(() => {});

beforeEach(() => {
  vi.stubEnv("OWNER_SECRET", "home-my-corner-test");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "group");
  held.cookie = "";
  readings = [];
  matches = [];
  held.getReading.mockReset().mockImplementation(async (id: string) => readings.find((r) => r.id === id) ?? null);
  held.listMatchesOf.mockReset().mockImplementation(async (id: string) =>
    matches.filter(({ a, b }) => a.id === id || b.id === id).sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1)),
  );
  loggedError.mockReset().mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("처음 온 사람의 첫 화면", () => {
  it.each(["ko", "en", "ja"])("%s: 소유 쿠키가 없으면 저장소를 부르지 않고 줄도 없다", async (locale) => {
    const bare = await home(locale);
    held.cookie = "cf_consent=granted; theme=dark";
    expect((await home(locale)).html).toBe(bare.html);
    expect(bare.corner).toBeNull();
    expect(held.getReading).not.toHaveBeenCalled();
    expect(held.listMatchesOf).not.toHaveBeenCalled();
    expect(loggedError).not.toHaveBeenCalled();
  });

  it.each(["ko", "en", "ja"])("%s: 만든 브라우저의 화면에서 그 줄만 빼면 처음 온 사람의 화면과 글자까지 같다", async (locale) => {
    const bare = await home(locale);
    readings = [reading("r-1", "1994-03-15", "지민")];
    await own("r-1");
    const mine = await home(locale);
    const line = mine.corner?.parentElement?.outerHTML ?? "";
    expect(line).not.toBe("");
    // 카드 목록 밖이라 카드 셋은 그대로다.
    expect(mine.corner?.closest("ul")).toBeNull();
    expect(mine.html.split(line)).toHaveLength(2);
    expect(mine.html.replace(line, "")).toBe(bare.html);
  });
});

describe("내 것으로 돌아가는 줄", () => {
  it.each([
    ["ko", "", "이럴 땐 누구랑", "지금까지 2명과 궁합을 봤어요"],
    ["en", "/en", "My go-to person for…", "Matched with 2 so far"],
    ["ja", "/ja", "こんなとき、誰と？", "これまでに2人と相性を見ました"],
  ])("%s: 모인 사람이 있으면 초대 화면으로 가고 수가 그 화면과 같다", async (locale, prefix, title, desc) => {
    const me = reading("r-me", "1994-03-15", "지민");
    const friend = reading("r-f1", "1991-08-23", "현우");
    readings = [me];
    matches = [
      met(me, friend, "2026-12-20T00:00:00.000Z"),
      // 같은 사람이 두 번 넣었다.
      met(me, { ...friend, id: "r-f2" }, "2026-12-21T00:00:00.000Z"),
      // 내가 내 링크를 시험했다.
      met(me, reading("r-test", "1994-03-15", "지민"), "2026-12-22T00:00:00.000Z"),
      // 내가 다른 사람의 링크로 들어갔다.
      met(reading("r-f3", "1989-05-02"), me, "2026-12-19T00:00:00.000Z"),
    ];
    await own("r-me");

    const { html, corner } = await home(locale);
    expect(corner?.getAttribute("data-ux-key")).toBe("ux.friend_board.03.home_friends");
    expect(corner?.getAttribute("href")).toBe(`${prefix}/invite/r-me`);
    expect([...(corner?.querySelectorAll("span > span") ?? [])].map((node) => node.textContent)).toEqual([title, desc]);

    const board = await loadFriendBoard("r-me", { locale: "ko", someone: "-", inviter: "-" });
    expect(board?.people).toHaveLength(2);

    for (const secret of ["지민", "현우", "1994-03-15", "1991-08-23", "1989-05-02", "r-f1", "r-f3"]) expect(html).not.toContain(secret);
  });

  it.each([
    ["ko", "/result/r-new", "전에 본 결과", "이 브라우저에서 만든 결과를 다시 열어요"],
    ["en", "/en/result/r-new", "Your latest reading", "Open the reading you made in this browser"],
    ["ja", "/ja/result/r-new", "前に見た結果", "このブラウザで作った結果をもう一度開けます"],
  ])("%s: 모인 사람이 없으면 가장 최근에 만든 결과로 간다", async (locale, href, title, desc) => {
    const old = reading("r-old", "1994-03-15", "지민", "2026-11-01T00:00:00.000Z");
    const recent = reading("r-new", "1994-03-15", "지민", "2026-12-24T00:00:00.000Z");
    readings = [old, recent];
    matches = [met(old, recent, "2026-12-25T00:00:00.000Z")];
    await own("r-new", "r-old");
    const { corner } = await home(locale);
    expect(corner?.getAttribute("data-ux-key")).toBe("ux.friend_board.03.home_result");
    expect(corner?.getAttribute("href")).toBe(href);
    expect([...(corner?.querySelectorAll("span > span") ?? [])].map((node) => node.textContent)).toEqual([title, desc]);
  });

  it("모인 결과가 둘이면 최근에 궁합을 본 쪽으로 간다", async () => {
    const first = reading("r-1", "1994-03-15", "지민");
    const second = reading("r-2", "1960-01-05", "어머니", "2026-12-24T00:00:00.000Z");
    readings = [first, second];
    matches = [
      met(second, reading("r-f1", "1991-08-23", "현우"), "2026-12-24T01:00:00.000Z"),
      met(first, reading("r-f2", "1992-02-11", "서연"), "2026-12-25T00:00:00.000Z"),
    ];
    await own("r-1", "r-2");
    expect((await home("ko")).corner?.getAttribute("href")).toBe("/invite/r-1");
  });

  it("상대의 생일을 직접 넣어도 상대 쪽이 아니라 친구들이 모인 내 화면으로 간다", async () => {
    const me = reading("r-me", "1994-03-15", "지민");
    const entered = reading("r-entered", "1960-01-05", "어머니", "2026-12-25T00:00:00.000Z");
    readings = [me, entered];
    matches = [
      met(me, reading("r-f1", "1991-08-23", "현우"), "2026-12-24T00:00:00.000Z"),
      met(me, entered, "2026-12-25T00:00:00.000Z"),
    ];
    await own("r-me", "r-entered");
    const { corner } = await home("ko");
    expect(corner?.getAttribute("href")).toBe("/invite/r-me");
    expect(corner?.textContent).toContain("지금까지 2명과");
  });

  it.each([1, 7])("상대 %i명을 직접 넣기만 한 사람도 내 화면으로 간다", async (count) => {
    const me = reading("r-me", "1994-03-15", "지민");
    const entered = Array.from({ length: count }, (_, i) =>
      reading(`r-e${i}`, `196${i}-01-05`, `가족${i}`, `2026-12-2${i}T00:00:00.000Z`),
    );
    readings = [me, ...entered];
    matches = entered.map((other) => met(me, other, other.createdAt));
    await own("r-me", ...entered.map(({ id }) => id));
    const { corner } = await home("ko");
    expect(corner?.getAttribute("href")).toBe("/invite/r-me");
    expect(corner?.textContent).toContain(`지금까지 ${count}명과`);
  });

  it("쿠키가 많으면 뒤의 여섯만 읽는다", async () => {
    const ids = Array.from({ length: 9 }, (_, i) => `r-${i}`);
    readings = ids.map((id) => reading(id, "1994-03-15"));
    await own(...ids);
    await home("ko");
    expect(held.getReading.mock.calls.map(([id]) => id)).toEqual(ids.slice(-6));
  });

  it("지운 결과와 서명이 틀린 쿠키만 있으면 줄이 없다", async () => {
    readings = [reading("r-forged", "1994-03-15")];
    await own("r-deleted");
    held.cookie += "; own_r-forged=abc";
    expect((await home("ko")).corner).toBeNull();
    expect(held.getReading.mock.calls).toEqual([["r-deleted"]]);
    expect(loggedError).not.toHaveBeenCalled();
  });

  it("글이 없는 언어에는 저장소를 부르지 않고 줄도 없다", async () => {
    readings = [reading("r-1", "1994-03-15")];
    await own("r-1");
    for (const locale of ["zh-hans", "id", "ar"]) expect(await loadMyCorner(locale, readRequestCookieHeader), locale).toBeNull();
    expect(held.getReading).not.toHaveBeenCalled();
  });
});

describe("느리거나 실패할 때", () => {
  it("저장소가 던지면 줄만 빠지고 첫 화면은 그대로 나온다", async () => {
    const bare = await home("ko");
    await own("r-1");
    held.getReading.mockRejectedValue(new Error("D1 이 답하지 않는다"));
    expect((await home("ko")).html).toBe(bare.html);
    expect(loggedError).toHaveBeenCalledTimes(1);
  });

  it("쿠키를 읽지 못해도 던지지 않는다", async () => {
    expect(await loadMyCorner("ko", () => Promise.reject(new Error("요청 밖이다")))).toBeNull();
    expect(loggedError).toHaveBeenCalledTimes(1);
  });

  it("0.7초 안에 답이 없으면 줄 없이 낸다", async () => {
    await own("r-1");
    held.getReading.mockReturnValue(new Promise(() => {}));
    vi.useFakeTimers();
    let corner: unknown = "아직";
    const loading = loadMyCorner("ko", readRequestCookieHeader).then((value) => (corner = value));
    await vi.advanceTimersByTimeAsync(699);
    expect(corner).toBe("아직");
    await vi.advanceTimersByTimeAsync(1);
    await loading;
    expect(corner).toBeNull();
    expect(loggedError).toHaveBeenCalledTimes(1);
  });
});

it("줄이 붙어도 카드 셋의 주소가 그대로다", () => {
  const html = renderToStaticMarkup(
    <HomeDashboard locale="ko" messages={getHomeMessages("ko")} myCorner={{ kind: "result", id: "r-1" }} />,
  );
  const hrefs = [...new JSDOM(html).window.document.querySelectorAll("ul a")].map((a) => a.getAttribute("href"));
  expect(hrefs).toEqual(["/birth", "/birth?start=group", "/birth?start=match"]);
});

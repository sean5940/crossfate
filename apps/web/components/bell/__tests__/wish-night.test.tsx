// @vitest-environment jsdom
/** 제야 밤을 한 사람씩 따라간다. 종과 줄을 한 화면에 그리고 그림·소리·움직임만 뺀다. 시계는 가짜다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BellPlay } from "@/components/bell/BellPlay";
import { WishLine } from "@/components/bell/WishLine";
import { bellCopy, bellLines, bellWishCopy } from "@/content/bell";
import { wishLayout } from "@/lib/bell/wish";

const night = vi.hoisted(() => ({ hit: (() => {}) as (power: number) => void, cancelled: 0, pushed: [] as string[] }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: (url: string) => night.pushed.push(url) }) }));
vi.mock("@/components/bell/bell-engine", () => ({
  createBellEngine: ({ onImpact }: { onImpact(power: number): void }) => {
    night.hit = onImpact;
    const own: Record<string, unknown> = { tap: () => onImpact(1), echo: (then: () => void) => then(), cancel: () => (night.cancelled += 1) };
    return new Proxy({}, { get: (_, key) => own[String(key)] ?? (() => {}) });
  },
}));
vi.mock("@/components/bell/wish-engine", () => ({
  createWishEngine: () => new Proxy({}, { get: (_, key) => (key === "resize" ? wishLayout : () => {}) }),
}));
vi.mock("@/lib/bell/painter", () => ({ createBellPainter: async () => null }));
vi.mock("@/lib/bell/sound", () => ({
  createBellSound: () => new Proxy({}, { get: () => () => {} }),
  readBellSound: () => false,
  writeBellSound: () => {},
}));

const PAGE = "https://crossfate.app/bell";
const copy = bellWishCopy("ko");
const { hang } = copy;
const play = bellCopy("ko").play;
const MINE = "bell:wish:2027";

/** 가짜 서버다. `total` 이 늘면 줄도 는다. */
const server = { total: 5, eve: null as number | null, down: false, room: 7, made: null as string | null, posts: [] as number[], roomAsks: 0, answer: null as null | ((init: RequestInit) => Promise<Response>) };
const board = (total = server.total) => Response.json({ total, recent: "abcde", counts: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], eve: server.eve });

async function answer(url: string, init?: RequestInit): Promise<Response> {
  if (url === "/api/bell") return server.made === null ? new Response(null, { status: 503 }) : Response.json({ id: server.made }, { status: 201 });
  if (url.endsWith("/strike")) return server.down ? new Response(null, { status: 503 }) : Response.json({ strikes: (server.room += 1), rung: true });
  if (url.startsWith("/api/bell/r")) {
    server.roomAsks += 1;
    return Response.json({ strikes: server.room, goal: 33 });
  }
  if (init?.method === "POST") {
    server.posts.push(JSON.parse(String(init.body)).wish as number);
    if (server.answer !== null) return server.answer(init);
    if (server.down) return new Response(null, { status: 503 });
    server.total += 1;
  }
  return server.down ? new Response(null, { status: 503 }) : board();
}

const at = (key: string) => document.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
const has = (key: string) => at(key) !== null;
const click = (key: string) => act(async () => at(key)?.click());
const pick = (wish: number) => act(async () => document.querySelectorAll<HTMLElement>('[data-ux-key="ux.bell.02.pick"]')[wish - 1]?.click());
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const lineText = () => document.querySelector("#wish-line")?.closest("section")?.textContent ?? "";
/** 줄에서 `nth` 번째 종이를 누른다. */
const tapPaper = (nth: number) => act(async () => document.querySelectorAll<HTMLElement>("#wish-line")[0]?.closest("section")?.querySelectorAll<HTMLElement>("ol button")[nth - 1]?.click());
const hungOn = (day: string, wish = 2) => localStorage.setItem(MINE, JSON.stringify({ wish, ordinal: 2, day }));
const saved = () => JSON.parse(localStorage.getItem(MINE) ?? "null") as { wish: number; day: string } | null;

async function open({ time, sent = null, passed = 0, room = null }: { time: Date; sent?: number | null; passed?: number; room?: string | null }): Promise<void> {
  vi.setSystemTime(time);
  window.history.replaceState(null, "", `/bell${sent === null ? "" : `?w=${sent}`}`);
  render(
    <>
      <BellPlay
        copy={play}
        shareCopy={bellCopy("ko").share}
        lines={bellLines("ko")}
        goal={33}
        passed={passed}
        limit={3}
        together
        pageUrl={PAGE}
        room={room === null ? null : { id: room, url: `${PAGE}/${room}` }}
        kakaoKey={null}
        fortuneHref={null}
        lunarNewYears={[]}
        wishDoor={{ open: hang.open, join: hang.joinSent, sentLabel: hang.sent, sent: sent === null ? null : (copy.wishes[sent - 1] ?? null) }}
      />
      <WishLine copy={copy} shareCopy={bellCopy("ko").share} locale="ko" pageUrl={PAGE} kakaoKey={null} sent={sent} />
    </>,
  );
  await wait(10);
}

const eve = (h: number, m: number, s = 0) => new Date(2026, 11, 31, h, m, s);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("fetch", answer);
  Element.prototype.scrollIntoView = () => {};
  Object.assign(server, { total: 5, eve: null, down: false, room: 7, made: null, posts: [], roomAsks: 0, answer: null });
  Object.assign(night, { cancelled: 0, pushed: [] });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("0시 앞뒤", () => {
  it("23시 58분에 걸고 켜 둔 채 0시 1분에 다시 건다", async () => {
    await open({ time: eve(23, 58), passed: 33 });
    await click("ux.bell.02.open");
    await pick(3);
    expect(saved()).toMatchObject({ wish: 3, day: "2026-12-31" });
    expect([has("ux.bell.02.open"), has("ux.bell.01.wish"), lineText().includes(hang.again)]).toEqual([false, false, true]);
    await wait(115_000);
    expect(has("ux.bell.02.open")).toBe(false);
    await wait(10_000);
    expect([has("ux.bell.02.open"), has("ux.bell.01.wish"), lineText().includes(hang.again)]).toEqual([true, true, false]);
    // 0시가 지나도 방금 건 소원과 보내기·저장은 눈앞에 남는다. 다른 종이를 읽는 동안에는 거는 단추만 채운다.
    const status = () => document.querySelector("#wish-line")?.closest("section")?.querySelector("[role=status]")?.textContent;
    expect(status()).toContain(copy.wishes[2]);
    expect([has("ux.bell.02.send"), has("ux.bell.02.save")]).toEqual([true, true]);
    const loud = at("ux.bell.02.send")?.className;
    await tapPaper(1);
    expect([has("ux.bell.02.join"), has("ux.bell.02.send"), at("ux.bell.02.send")?.className === loud]).toEqual([true, true, false]);
    await click("ux.bell.02.mine");
    expect(status()).toContain(copy.wishes[2]);
    await wait(60_000);
    await click("ux.bell.02.open");
    await pick(7);
    expect(server.posts).toEqual([3, 7]);
    expect(saved()).toMatchObject({ wish: 7, day: "2027-01-01" });
    expect(lineText()).toContain(hang.again);
  });

  it("종을 안 친 채 소원을 고르고 있으면 0시가 지나도 위쪽이 그대로다", async () => {
    await open({ time: eve(23, 59, 30) });
    await click("ux.bell.02.open");
    /** 시계 말고 칸 위에 있는 모든 것 */
    const above = () => [document.querySelector("section [role=status]")?.textContent, has("ux.bell.01.together"), at("ux.bell.01.strike")?.textContent, document.querySelectorAll("section ol")[0]?.textContent, lineText()];
    const before = above();
    server.eve = 1_234;
    server.total = 38;
    await wait(95_000);
    expect(new Date().getFullYear()).toBe(2027);
    expect(above()).toEqual(before);
    expect(localStorage.getItem("bell:solo:33")).toBeNull();
    await pick(1);
    expect(lineText()).toContain("1,234장");
  });

  it("23시 59분 59초에 건 장은 답이 새해에 와도 새해 몫을 쓰지 않는다", async () => {
    await open({ time: eve(23, 59, 50) });
    await click("ux.bell.02.open");
    let reply = () => {};
    server.answer = () => new Promise((done) => (reply = () => done(board(6))));
    await wait(9_000);
    await pick(4);
    await wait(3_000);
    await act(async () => reply());
    expect(saved()).toMatchObject({ wish: 4, day: "2026-12-31" });
    expect(lineText()).toContain(copy.wishes[3]);
    expect(has("ux.bell.02.open")).toBe(true);
  });

  it("가려 두었던 탭은 다시 열 때 날짜를 센다", async () => {
    hungOn("2026-12-31");
    await open({ time: eve(23, 58) });
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    await act(async () => document.dispatchEvent(new Event("visibilitychange")));
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5));
    visibility.mockReturnValue("visible");
    await act(async () => document.dispatchEvent(new Event("visibilitychange")));
    expect(has("ux.bell.02.open")).toBe(true);
  });

  it("여럿이 치는 종은 오래 기다려도 1분마다 묻고 0시에는 몇 초 안에 다시 묻는다", async () => {
    await open({ time: eve(23, 40), passed: 7, room: "r1" });
    await wait(10 * 60_000);
    let before = server.roomAsks;
    await wait(5 * 60_000);
    expect(server.roomAsks - before).toBe(5);
    await wait(5 * 60_000 - 1_000);
    before = server.roomAsks;
    server.room = 9;
    await wait(6_000);
    expect(server.roomAsks).toBeGreaterThan(before);
    expect(document.body.textContent).toContain("9번째");
  });
});

describe("친구의 링크", () => {
  it("오늘 이미 걸었으면 그렇게 말하고 내 소원지로 돌아갈 수 있다", async () => {
    hungOn("2026-12-31");
    await open({ time: eve(21, 0), sent: 3 });
    expect(lineText()).toContain(copy.wishes[2]);
    expect(lineText()).toContain(hang.already);
    expect([has("ux.bell.02.join"), has("ux.bell.02.send"), has("ux.bell.02.save")]).toEqual([false, true, true]);
    await click("ux.bell.02.mine");
    await wait(20);
    expect(lineText()).not.toContain(hang.already);
    expect(document.activeElement?.textContent).toContain(copy.wishes[1]);
    await tapPaper(5);
    expect([has("ux.bell.02.mine"), has("ux.bell.02.send"), has("ux.bell.02.save")]).toEqual([true, true, true]);
  });

  it("다른 종이를 읽다가 종 쪽 「같이 걸기」 를 누르면 친구의 소원이 걸린다", async () => {
    await open({ time: eve(21, 0), sent: 3 });
    await tapPaper(5);
    await click("ux.bell.01.wish_join");
    await click("ux.bell.02.join");
    expect(server.posts).toEqual([3]);
  });

  it("다 찬 종에서는 「같이 걸기」 가 종 쪽에 하나만 있다", async () => {
    await open({ time: eve(21, 0), sent: 3, passed: 33 });
    expect([has("ux.bell.01.wish_join"), has("ux.bell.01.wish")]).toEqual([false, true]);
  });

  it("종을 먼저 쳐도 「같이 걸기」 가 큰 단추로 남고 걸고 나면 내려간다", async () => {
    await open({ time: eve(21, 0), sent: 3 });
    const loud = at("ux.bell.01.strike")?.className;
    await act(async () => night.hit(1));
    const joins = document.querySelectorAll('[data-ux-key="ux.bell.01.wish_join"]');
    expect(joins).toHaveLength(1);
    expect(at("ux.bell.01.strike")?.className).not.toBe(loud);
    expect(joins[0]?.compareDocumentPosition(at("ux.bell.01.together") as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await click("ux.bell.01.wish_join");
    await click("ux.bell.02.join");
    expect([server.posts, has("ux.bell.01.wish_join"), has("ux.bell.01.together")]).toEqual([[3], false, true]);
  });

  it("줄이 안 되는 때에 오면 「같이 걸기」 대신 저장과 보내기가 있다", async () => {
    server.down = true;
    await open({ time: eve(21, 0), sent: 3 });
    expect(lineText()).toContain(hang.off);
    expect(["join", "send", "save", "other"].map((key) => has(`ux.bell.02.${key}`))).toEqual([false, true, true, true]);
    server.down = false;
    await wait(60_000);
    expect(["join", "send", "save", "other"].map((key) => has(`ux.bell.02.${key}`))).toEqual([true, false, false, true]);
  });

  it("종을 쳐도 주소의 소원 번호는 남는다", async () => {
    await open({ time: eve(21, 0), sent: 3 });
    window.history.replaceState(null, "", "/bell?n=2&w=3");
    await act(async () => night.hit(1));
    expect(window.location.search).toBe("?w=3");
  });
});

describe("줄이 닫혔을 때", () => {
  it("고른 소원을 다시 걸 수 있고 줄이 살아나면 단추 이름이 바뀐다", async () => {
    await open({ time: eve(21, 0) });
    server.down = true;
    await click("ux.bell.02.open");
    await pick(3);
    expect(lineText()).toContain(hang.off);
    expect(at("ux.bell.02.retry")?.textContent).toBe(hang.retry);
    expect([has("ux.bell.02.send"), has("ux.bell.02.save")]).toEqual([true, true]);
    await click("ux.bell.02.retry");
    expect(server.posts).toEqual([3, 3]);
    server.down = false;
    await wait(60_000);
    expect(at("ux.bell.02.retry")?.textContent).toBe(hang.this);
    // 다른 소원을 걸면 앞서 고른 것은 남지 않는다.
    await click("ux.bell.02.other");
    await pick(5);
    expect(lineText()).toContain(copy.wishes[4]);
    expect(lineText()).not.toContain(copy.wishes[2]);
    expect(saved()?.wish).toBe(5);
  });

  it("「여럿이 이어 치기」 가 실패하면 소원지를 건 사람에게도 넘기는 단추가 있고 다시 누를 수 있다", async () => {
    hungOn("2026-12-31");
    await open({ time: eve(21, 0) });
    await act(async () => night.hit(1));
    expect(has("ux.bell.01.pass")).toBe(false);
    await click("ux.bell.01.together");
    expect(document.body.textContent).toContain(play.together.off);
    expect(has("ux.bell.01.pass")).toBe(true);
    expect((at("ux.bell.01.together") as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("내 줄에서 건너온 사람", () => {
  const PAPERS = "bell:paper:2027";
  const tied = () => [...document.querySelectorAll("[aria-labelledby=my-papers] li")].map((e) => e.textContent);

  it("내 줄에 걸었던 종이가 모두의 줄 아래에 그대로 있고 오늘 한 장을 더 걸 수 있다", async () => {
    const before = [{ wish: 2, day: "2026-12-27", from: "friend" }, { wish: 1, day: "2026-12-27" }, { wish: 7, day: "2026-12-31" }];
    localStorage.setItem(PAPERS, JSON.stringify(before));
    await open({ time: eve(21, 0) });
    expect(tied()).toEqual([`${copy.wishes[6]}12월 31일`, `${copy.wishes[0]}12월 27일`]);
    await click("ux.bell.02.open");
    await pick(3);
    expect(tied()).toHaveLength(3);
    // 스위치를 다시 끄면 내 줄이 이 자리를 읽는다. 모두의 줄에 건 장도 거기 있어야 한다.
    expect(JSON.parse(localStorage.getItem(PAPERS) ?? "null")).toEqual([...before, { wish: 3, day: "2026-12-31" }]);
  });

  it("줄을 불러오지 못해도 내 종이는 보인다. 건 적이 없으면 띠가 없다", async () => {
    server.down = true;
    await open({ time: eve(21, 0) });
    expect(document.querySelector("#my-papers")).toBeNull();
    cleanup();
    localStorage.setItem(PAPERS, JSON.stringify([{ wish: 7, day: "2026-12-30" }]));
    await open({ time: eve(21, 0) });
    expect(lineText()).toContain(hang.off);
    expect(tied()).toHaveLength(1);
  });

  it("내 줄이 만든 소원 링크로 와도 친구의 소원을 먼저 본다", async () => {
    localStorage.setItem(PAPERS, JSON.stringify([{ wish: 7, day: "2026-12-30" }]));
    await open({ time: eve(21, 0), sent: 3 });
    expect(document.querySelector("#wish-line")?.closest("section")?.querySelector("[role=status]")?.textContent).toContain(`${hang.sent}${copy.wishes[2]}`);
    await click("ux.bell.02.join");
    expect(server.posts).toEqual([3]);
  });
});

describe("여럿이 치는 종", () => {
  it("받은 종을 열 때 친구가 친 횟수는 내 몫에서 빼지 않는다", async () => {
    server.made = "room000001";
    await open({ time: eve(21, 0), passed: 12 });
    await act(async () => night.hit(1));
    await click("ux.bell.01.together");
    expect([night.pushed, localStorage.getItem("bell:mine:room000001")]).toEqual([["/bell/room000001"], "1"]);
  });

  it("치기가 닿지 않으면 치는 단추 바로 뒤에서 알린다", async () => {
    server.down = true;
    await open({ time: eve(21, 0), passed: 7, room: "r1" });
    await act(async () => night.hit(1));
    expect(at("ux.bell.01.strike")?.nextElementSibling?.textContent).toBe(play.together.failed);
    expect(at("ux.bell.01.strike")?.nextElementSibling?.getAttribute("role")).toBe("alert");
  });

  it("내 몫을 다 치면 치는 단추에 있던 초점이 그 자리의 글로 간다", async () => {
    await open({ time: eve(21, 0), passed: 7, room: "r1" });
    act(() => at("ux.bell.01.strike")?.focus());
    for (let i = 0; i < 3; i += 1) await act(async () => night.hit(1));
    await wait(20);
    expect(has("ux.bell.01.strike")).toBe(false);
    expect(document.activeElement?.textContent).toBe(play.together.next);
  });
});

describe("줄과 손", () => {
  it("늦게 온 옛 답은 방금 건 종이를 지우지 않는다", async () => {
    await open({ time: eve(21, 0) });
    let late = () => {};
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => (init?.method === undefined && url.endsWith("wishes") ? new Promise((done) => (late = () => done(board(5)))) : answer(url, init)));
    await wait(60_000);
    await click("ux.bell.02.open");
    await pick(3);
    expect(lineText()).toContain("모두 6장");
    await act(async () => late());
    expect(lineText()).toContain("모두 6장");
  });

  it("초점이 고르는 칸의 제목으로 갔다가 결과 글로 온다", async () => {
    await open({ time: eve(21, 0), passed: 33 });
    await click("ux.bell.01.wish");
    await wait(20);
    expect(document.activeElement?.textContent).toBe(hang.choose);
    await pick(3);
    await wait(20);
    expect(document.activeElement?.getAttribute("role")).toBe("status");
    expect(document.activeElement?.textContent).toContain(copy.wishes[2]);
  });

  it("누르고 있는 동안 남이 마지막을 채우면 당긴 당목을 놓아준다", async () => {
    await open({ time: eve(21, 0), passed: 32, room: "r1" });
    const before = night.cancelled;
    server.room = 33;
    await wait(6_000);
    expect(has("ux.bell.01.strike")).toBe(false);
    expect(night.cancelled).toBe(before + 1);
  });

  it("다 친 종에서 걸면 종 쪽 단추가 내려간 뒤에 줄로 움직인다", async () => {
    await open({ time: eve(21, 0), passed: 33 });
    await click("ux.bell.01.wish");
    await wait(20);
    const left: boolean[] = [];
    Element.prototype.scrollIntoView = () => void left.push(has("ux.bell.01.wish"));
    await pick(3);
    await wait(20);
    expect(left).toEqual([false]);
  });

  it("답이 15초 동안 오지 않으면 다시 걸 수 있다. 그동안 고른 칸만 흐리지 않다", async () => {
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      const stop = new AbortController();
      setTimeout(() => stop.abort(), ms);
      return stop.signal;
    });
    await open({ time: eve(21, 0) });
    await click("ux.bell.02.open");
    server.answer = ({ signal }) => new Promise((_, fail) => signal?.addEventListener("abort", () => fail(new Error("늦었다"))));
    await pick(3);
    await wait(14_000);
    const tiles = [...document.querySelectorAll<HTMLButtonElement>('[data-ux-key="ux.bell.02.pick"]')];
    expect(tiles.every(({ disabled }) => disabled)).toBe(true);
    expect(tiles.flatMap(({ className }, i) => (className.includes("disabled:opacity-60") ? [] : [i + 1]))).toEqual([3]);
    await wait(2_000);
    expect([has("ux.bell.02.pick"), at("ux.bell.02.retry")?.textContent]).toEqual([false, hang.retry]);
  });

  it("다른 탭에서 오늘 몫을 걸었으면 보내지 않고 그 장을 보인다", async () => {
    await open({ time: eve(21, 0) });
    await click("ux.bell.02.open");
    hungOn("2026-12-31", 7);
    await pick(3);
    expect(server.posts).toEqual([]);
    expect(lineText()).toContain(copy.wishes[6]);
    expect([has("ux.bell.02.pick"), has("ux.bell.02.open"), saved()?.wish]).toEqual([false, false, 7]);
  });

  it("남은 자리의 수가 바뀔 때마다 소리 내어 읽지 않고 고른 소원은 읽는다", async () => {
    await open({ time: eve(21, 0) });
    const live = () => document.querySelector("#wish-line")?.closest("section")?.querySelector("[role=status]")?.getAttribute("aria-live");
    expect(live()).toBe("off");
    await tapPaper(1);
    expect(live()).toBe("polite");
  });

  it("거는 단추 곁마다 무엇이 남는지 적혀 있다", async () => {
    await open({ time: eve(21, 0) });
    expect(lineText()).not.toContain(hang.privacy);
    await tapPaper(1);
    expect(has("ux.bell.02.join")).toBe(true);
    expect(lineText()).toContain(hang.privacy);
    await click("ux.bell.02.other");
    expect(lineText()).toContain(hang.privacy);
  });
});

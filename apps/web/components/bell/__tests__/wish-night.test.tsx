// @vitest-environment jsdom
/** 제야 밤을 한 사람씩 따라간다. 종과 줄을 한 화면에 그리고 그림·소리·움직임만 뺀다. 시계는 가짜다. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BellPlay } from "@/components/bell/BellPlay";
import { WishLine } from "@/components/bell/WishLine";
import { bellCopy, bellLines, bellWishCopy } from "@/content/bell";
import paidWish from "@/content/wish/copy.ko.json";
import { wishLayout } from "@/lib/bell/wish";

const night = vi.hoisted(() => ({ pictures: [] as { sheets: { letter: { text: string; own?: boolean } }[] }[], hit: (() => {}) as (power: number) => void, cancelled: 0, pushed: [] as string[] }));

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
vi.mock("@/lib/bell/wish-picture", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/bell/wish-picture")>()),
  drawWishPicture: async (picture: (typeof night.pictures)[number]) => {
    night.pictures.push(picture);
    return new Blob(["그림"], { type: "image/png" });
  },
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

async function open({ time, sent = null, passed = 0, room = null, offer }: { time: Date; sent?: number | null; passed?: number; room?: string | null; offer?: typeof paidWish.offer }): Promise<void> {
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
      <WishLine copy={copy} shareCopy={bellCopy("ko").share} locale="ko" pageUrl={PAGE} kakaoKey={null} sent={sent} offer={offer} />
    </>,
  );
  await wait(10);
}

const eve = (h: number, m: number, s = 0) => new Date(2026, 11, 31, h, m, s);

beforeEach(() => {
  // 시작 시각을 시험이 쓰는 날보다 앞에 둔다. 기기의 시각에 맡기면 그날이 지난 뒤 다음 프레임이 최대 31ms 뒤로 밀린다.
  vi.useFakeTimers({ now: new Date(2026, 11, 1) });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("fetch", answer);
  Element.prototype.scrollIntoView = () => {};
  Object.assign(server, { total: 5, eve: null, down: false, room: 7, made: null, posts: [], roomAsks: 0, answer: null });
  Object.assign(night, { cancelled: 0, pushed: [], pictures: [] });
  URL.createObjectURL = () => "blob:wish";
  URL.revokeObjectURL = () => {};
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

  it("해가 바뀌면 종 위에 인사를 10초 동안 크게 보이고 그날은 시각 자리에 인사를 둔다", async () => {
    const greetings = () => (document.body.textContent ?? "").split(play.clock.firstDay).length - 1;
    await open({ time: eve(23, 59, 55) });
    expect([document.body.textContent?.includes("00:00:05"), greetings()]).toEqual([true, 0]);
    await wait(6_000);
    expect(greetings()).toBe(2);
    await wait(10_000);
    expect(greetings()).toBe(1);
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

  it("「친구와 이어 치기」 가 실패하면 소원지를 건 사람에게도 넘기는 단추가 있고 다시 누를 수 있다", async () => {
    hungOn("2026-12-31");
    await open({ time: eve(21, 0) });
    await act(async () => night.hit(1));
    expect(has("ux.bell.01.pass")).toBe(false);
    await click("ux.bell.01.together");
    expect(document.body.textContent).toContain(play.together.off);
    expect(has("ux.bell.01.pass")).toBe(true);
    expect((at("ux.bell.01.together") as HTMLButtonElement).disabled).toBe(false);
  });

  it("종을 열지 못하면 누르던 단추 자리에 까닭 글이 오고 넘기는 단추가 그 뒤에 온다", async () => {
    await open({ time: eve(21, 0) });
    await act(async () => night.hit(1));
    expect(at("ux.bell.01.strike")?.nextElementSibling).toBe(at("ux.bell.01.together"));
    await click("ux.bell.01.together");
    const why = at("ux.bell.01.strike")?.nextElementSibling;
    expect(why?.textContent).toBe(play.together.off);
    // 단추의 높이(56)만큼은 글이 덮어야 같은 자리를 다시 눌러도 공유 창이 열리지 않는다.
    expect(why?.className).toContain("min-h-14");
    expect(why?.nextElementSibling?.contains(at("ux.bell.01.pass"))).toBe(true);
  });
});

describe("다 찬 종의 단추 차례", () => {
  const FULL = ["new_bell", "wish", "save", "pass"];
  const order = () => [...document.querySelectorAll("[data-ux-key]")].map((e) => e.getAttribute("data-ux-key")!.replace("ux.bell.01.", "")).filter((key) => FULL.includes(key));

  it.each([null, "r1"])("다 찬 종을 받으면 새 종 만들기가 먼저이고 울려 봐도 차례가 그대로다 (여럿이 치는 종 %s)", async (room) => {
    server.room = 33;
    await open({ time: eve(21, 0), passed: 33, room });
    expect(order()).toEqual(FULL);
    const before = FULL.map((key) => at(`ux.bell.01.${key}`));
    await act(async () => night.hit(1));
    await wait(5_000);
    expect(order()).toEqual(FULL);
    expect(FULL.map((key) => at(`ux.bell.01.${key}`))).toEqual(before);
  });

  it("직접 마지막을 치거나 친구의 소원으로 왔으면 소원지가 먼저다", async () => {
    const wishFirst = ["wish", "save", "pass", "new_bell"];
    await open({ time: eve(21, 0), passed: 32 });
    await act(async () => night.hit(1));
    expect(order()).toEqual(wishFirst);
    cleanup();
    localStorage.clear();
    await open({ time: eve(21, 0), passed: 33, sent: 3 });
    expect(order()).toEqual(wishFirst);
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

describe("직접 쓰기", () => {
  const OWN = "올해는 엄마랑 바다 보러 가기를";
  const { write } = copy;
  const area = () => at("ux.bell.02.write_text") as HTMLTextAreaElement;
  const hangButton = () => at("ux.bell.02.write_hang") as HTMLButtonElement;
  const type = (value: string) => act(async () => void fireEvent.change(area(), { target: { value } }));
  const status = () => document.querySelector("#wish-line")?.closest("section")?.querySelector("[role=status]")?.textContent;
  const tied = () => [...document.querySelectorAll("[aria-labelledby=my-papers] li")].map((e) => e.textContent);
  const begin = async () => {
    await click("ux.bell.02.open");
    await click("ux.bell.02.write");
  };

  it("열두 칸보다 먼저 있고 누르면 그 자리에서 적는 칸이 되어 초점을 받는다", async () => {
    await open({ time: eve(21, 0) });
    await click("ux.bell.02.open");
    const first = document.querySelector('[data-ux-key="ux.bell.02.pick"]');
    expect(first?.compareDocumentPosition(at("ux.bell.02.write") as Node)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    await click("ux.bell.02.write");
    expect(document.activeElement).toBe(area());
    expect([has("ux.bell.02.write"), lineText().includes(write.note), lineText().includes("30자 남았어요"), hangButton().disabled]).toEqual([false, true, true, true]);
    // 브라우저의 맞춤법 검사와 번역이 글을 밖으로 보내지 않게 한다.
    expect([area().getAttribute("spellcheck"), area().getAttribute("translate"), area().name, area().closest("form")]).toEqual(["false", "no", "", null]);
    await click("ux.bell.02.write_cancel");
    expect(document.activeElement).toBe(at("ux.bell.02.write"));
  });

  it("쓴 글은 큰 글씨와 모음과 그림에 나오고 서버에는 번호 12 만 간다", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      asked.push(`${url} ${JSON.stringify(init ?? {})}`);
      return answer(url, init);
    });
    const copied = vi.fn(async () => {});
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: copied } });
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await open({ time: eve(21, 0) });
    await begin();
    await type(` 올해는 엄마랑\n바다 보러 가기를 `);
    expect(lineText()).toContain("13자 남았어요");
    await act(async () => hangButton().click());
    expect(server.posts).toEqual([12]);
    expect(status()).toContain(`${OWN}${write.folded}`);
    expect(status()).not.toContain(hang.first);
    expect(tied()).toEqual([`${OWN}12월 31일`]);
    expect(lineText()).toContain(write.share);
    expect(saved()).toEqual({ wish: 12, ordinal: 6, day: "2026-12-31", own: OWN });
    await click("ux.bell.02.save");
    expect(night.pictures[0]?.sheets[0]?.letter).toEqual({ text: OWN, own: true });
    expect((clicked.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe("crossfate-wish.png");
    await click("ux.bell.02.send");
    expect(JSON.stringify(copied.mock.calls)).toContain("w=12");
    // 요청, 보낸 주소, 지금 주소, 문서 제목 어디에도 글이 없다.
    const out = decodeURIComponent([...asked, JSON.stringify(copied.mock.calls), window.location.href, document.title].join(" "));
    expect(out).not.toContain("엄마");
    // 누른 곳을 기록하는 도구가 읽는 속성과 링크에도 없다.
    const attributes = [...document.querySelectorAll("*")].flatMap((e) => [...e.attributes].map(({ value }) => value));
    expect(attributes.filter((value) => value.includes("엄마"))).toEqual([]);
    expect([...document.querySelectorAll("a, button")].filter((e) => e.textContent?.includes("엄마"))).toEqual([]);
    expect(asked.filter((ask) => ask.includes("POST"))).toEqual([expect.stringContaining('{\\"wish\\":12}')]);

    // 새로 고쳐도, 다음 날에도 남는다.
    cleanup();
    await open({ time: eve(22, 0) });
    expect(status()).toContain(OWN);
    cleanup();
    await open({ time: new Date(2027, 0, 1, 9) });
    expect(tied()).toEqual([`${OWN}12월 31일`]);
    expect(has("ux.bell.02.open")).toBe(true);
  });

  it("줄에서 접힌 종이를 누르면 지금처럼 말로는 못 할 소원이 나온다", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ total: 2, recent: "al", counts: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], eve: null }));
    await open({ time: eve(21, 0) });
    await tapPaper(2);
    expect(status()).toContain(copy.wishes[11]);
  });

  it("넘친 글과 빈 글은 걸 수 없고 넘친 만큼을 알린다", async () => {
    await open({ time: eve(21, 0) });
    await begin();
    await type("가".repeat(33));
    expect([hangButton().disabled, lineText().includes("3자 넘었어요")]).toEqual([true, true]);
    await type(" \n ");
    expect(hangButton().disabled).toBe(true);
    await type("가".repeat(30));
    expect(hangButton().disabled).toBe(false);
  });

  it("Enter 로는 걸리지 않는다. 조합하는 동안에는 그대로 두고 아니면 거는 단추로 간다", async () => {
    await open({ time: eve(21, 0) });
    await begin();
    await type(OWN);
    expect(fireEvent.keyDown(area(), { key: "Enter", isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(area(), { key: "Enter", keyCode: 229 })).toBe(true);
    expect(document.activeElement).toBe(area());
    expect(fireEvent.keyDown(area(), { key: "Enter" })).toBe(false);
    expect(document.activeElement).toBe(hangButton());
    expect(server.posts).toEqual([]);
  });

  it.each([
    ["거는 사람이 많을 때", 429, hang.busy],
    ["줄이 꺼졌을 때", 503, write.off],
  ])("%s 도 쓴 글이 남아 그림으로 저장하고 다시 건다", async (_, code, told) => {
    await open({ time: eve(21, 0) });
    await begin();
    await type(OWN);
    server.answer = async () => new Response(null, { status: code });
    await act(async () => hangButton().click());
    expect(status()).toBe(OWN + told);
    await click("ux.bell.02.save");
    expect(night.pictures[0]?.sheets[0]?.letter.text).toBe(OWN);
    // 고르는 칸을 다시 열면 쓰던 글이 그대로 있다.
    await click("ux.bell.02.other");
    expect(area().value).toBe(OWN);
    await act(async () => hangButton().click());
    server.answer = null;
    await click("ux.bell.02.retry");
    expect(server.posts).toEqual([12, 12, 12]);
    expect([status()?.includes(OWN), saved()?.wish, tied().length]).toEqual([true, 12, 1]);
  });

  it("저장소가 막힌 브라우저에서도 걸리고 이번 방문 동안 보인다", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("막힘"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("막힘"); });
    await open({ time: eve(21, 0) });
    await begin();
    await type(OWN);
    await act(async () => hangButton().click());
    expect([server.posts, status()?.includes(OWN), tied()]).toEqual([[12], true, [`${OWN}12월 31일`]]);
  });

  it("힘든 말이 적혀도 걸어 주고 상담 창구를 한 줄로 알린다", async () => {
    await open({ time: eve(21, 0) });
    await begin();
    await type("그냥 죽고 싶다");
    expect(lineText()).not.toContain("109");
    await act(async () => hangButton().click());
    expect(server.posts).toEqual([12]);
    expect(status()).toContain("마음이 많이 힘들면 자살예방 상담전화 109에서 24시간 이야기를 들어 줘요.");
    expect(document.querySelector('a[href="tel:109"]')).not.toBeNull();
    // 살핀 결과를 남기지 않는다.
    expect(Object.keys(saved() ?? {}).sort()).toEqual(["day", "ordinal", "own", "wish"]);
  });
});

describe("1,000원 소원지를 권하는 자리", () => {
  const { offer } = paidWish;
  const write = () => [...document.querySelectorAll("button")].find((e) => e.textContent === offer.write);
  /** 지금 권하는 글이다. 단추도 그때만 있어야 한다. */
  const offered = () => {
    const texts = [offer.fresh, offer.picked, offer.own].filter((text) => lineText().includes(text));
    expect(write() !== undefined).toBe(texts.length > 0);
    return texts;
  };
  const area = () => at("ux.bell.02.write_text") as HTMLTextAreaElement;
  const type = (value: string) => act(async () => void fireEvent.change(area(), { target: { value } }));
  const begin = async () => {
    await click("ux.bell.02.open");
    if (area() === null) await click("ux.bell.02.write");
  };

  it("아직 걸지 않았으면 「소원지 걸기」 아래에 두고 고르거나 읽는 동안에는 치운다", async () => {
    await open({ time: eve(21, 0), offer });
    expect(offered()).toEqual([offer.fresh]);
    expect(at("ux.bell.02.open")?.compareDocumentPosition(write() as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await tapPaper(1);
    expect(offered()).toEqual([]);
    await tapPaper(1);
    expect(offered()).toEqual([offer.fresh]);
    await click("ux.bell.02.open");
    expect(offered()).toEqual([]);
    await pick(3);
    expect(offered()).toEqual([offer.picked]);
  });

  it("직접 써서 걸었으면 그 글로 권하고 0시가 지나 또 걸 수 있을 때도 거는 단추 아래에 있다", async () => {
    await open({ time: eve(23, 58), offer });
    await begin();
    await type("올해는 엄마랑 바다 보러 가기를");
    await click("ux.bell.02.write_hang");
    expect(offered()).toEqual([offer.own]);
    await wait(125_000);
    expect(offered()).toEqual([offer.own]);
    expect(at("ux.bell.02.open")?.compareDocumentPosition(write() as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("어제 건 사람에게는 처음 온 사람처럼, 오늘 건 사람에게는 건 뒤의 글로 권한다", async () => {
    for (const [day, text] of [["2026-12-30", offer.fresh], ["2026-12-31", offer.picked]] as const) {
      hungOn(day);
      await open({ time: eve(21, 0), offer });
      expect(offered()).toEqual([text]);
      cleanup();
    }
  });

  it("친구의 소원으로 왔으면 같이 건 뒤에만 권한다", async () => {
    await open({ time: eve(21, 0), sent: 3, offer });
    expect(offered()).toEqual([]);
    await tapPaper(3);
    expect(offered()).toEqual([]);
    await click("ux.bell.01.wish_join");
    await click("ux.bell.02.join");
    expect(offered()).toEqual([offer.picked]);
  });

  it("걸지 못했거나 줄이 닫혔으면 권하지 않는다. 이미 건 사람에게는 줄이 닫혀도 남는다", async () => {
    await open({ time: eve(21, 0), offer });
    server.answer = async () => new Response(null, { status: 429 });
    await click("ux.bell.02.open");
    await pick(3);
    expect([has("ux.bell.02.retry"), offered()]).toEqual([true, []]);
    cleanup();
    server.down = true;
    await open({ time: eve(21, 0), offer });
    expect([lineText().includes(hang.off), offered()]).toEqual([true, []]);
    cleanup();
    hungOn("2026-12-31");
    await open({ time: eve(21, 0), offer });
    expect(offered()).toEqual([offer.picked]);
  });

  it("힘든 말을 적다가 닫았으면 돈 이야기를 하지 않는다. 다른 글로 고치면 다시 권한다", async () => {
    await open({ time: eve(21, 0), offer });
    for (const [text, shown] of [["그냥 죽고 싶다", []], ["올해는 웃는 날이 많기를", [offer.fresh]]] as const) {
      await begin();
      await type(text);
      for (let n = 0; n < 2; n++) await tapPaper(1);
      expect([has("ux.bell.02.open"), offered()]).toEqual([true, shown]);
    }
  });

  it("힘든 말을 써서 건 사람에게는 날이 바뀌어 상담 안내가 사라진 뒤에도 권하지 않는다", async () => {
    for (const day of ["2026-12-31", "2026-12-30"]) {
      localStorage.setItem(MINE, JSON.stringify({ wish: 12, ordinal: 2, day, own: "그냥 죽고 싶다" }));
      await open({ time: eve(21, 0), offer });
      expect([has("ux.bell.02.open"), offered()]).toEqual([day === "2026-12-30", []]);
      cleanup();
    }
  });

  it("줄을 처음 읽기 전에는 권하지 않는다. 안 되던 줄이 살아나면 단추와 함께 나온다", async () => {
    let reply = () => {};
    vi.stubGlobal("fetch", () => new Promise<Response>((done) => (reply = () => done(new Response(null, { status: 503 })))));
    await open({ time: eve(21, 0), offer });
    expect([has("ux.bell.02.open"), offered()]).toEqual([true, []]);
    await act(async () => reply());
    expect([lineText().includes(hang.off), offered()]).toEqual([true, []]);
    vi.stubGlobal("fetch", answer);
    await wait(60_000);
    expect([lineText().includes(hang.off), offered()]).toEqual([false, [offer.fresh]]);
  });

  it("팔지 않으면 아무것도 권하지 않는다", async () => {
    await open({ time: eve(21, 0) });
    expect(offered()).toEqual([]);
    await click("ux.bell.02.open");
    await pick(3);
    expect(offered()).toEqual([]);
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

  it("내 몫을 다 쳐도 넘기는 단추가 몇 번째인지 알리는 글보다 먼저 있다", async () => {
    await open({ time: eve(21, 0), passed: 7, room: "r1" });
    const says = (word: string) => [...document.querySelectorAll('[role="status"], p')].find((e) => e.textContent?.startsWith(word));
    for (const nth of ["8번째", "9번째", "10번째"]) {
      await act(async () => night.hit(1));
      expect(at("ux.bell.01.pass")?.compareDocumentPosition(says(nth) as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
    expect(at("ux.bell.01.pass")?.compareDocumentPosition(says(play.together.next) as Node)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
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

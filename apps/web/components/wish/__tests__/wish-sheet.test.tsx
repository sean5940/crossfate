// @vitest-environment jsdom
/** 소원지 한 장 화면을 쓴 사람과 받은 사람으로 나눠 상태마다 본다. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { WishSheet } from "@/components/wish/WishSheet";
import type { WishPeek } from "@/server/wish/peek";
import type { WishSheet as Sheet } from "@/server/wish/view";

import { BODY, ID, KEY, copy, fakeServer, guest, mine, noCanvas } from "./support";

const peekOf = ({ whom, mine: own, state, over }: Sheet): WishPeek => ({ whom, mine: own, state, over });

const mount = (peek: WishPeek | "gone" | null, lineOver = false) =>
  render(
    <WishSheet
      wishKey={KEY}
      peek={peek}
      lineOver={lineOver}
      pageUrl={`https://crossfate.app/wish/${KEY}`}
      image="/bell/wish.jpg"
      kakaoKey={null}
      company="상호"
      bellHref="/bell"
      newyearHref="/newyear"
      orderHref="/bell/wish"
      copy={copy}
    />,
  );
async function open(peek: WishPeek | "gone" | null, lineOver = false) {
  mount(peek, lineOver);
  await act(async () => vi.advanceTimersByTimeAsync(1_200));
}
const show = async (sheet: Sheet) => {
  const asked = fakeServer({ "/<열쇠>": sheet, "/pray": { prayed: sheet.prayed + 1 }, "/report": { hidden: true } });
  await open(peekOf(sheet));
  return asked;
};
const seen = () => document.body.textContent ?? "";
const button = (name: string) => screen.queryByRole("button", { name });
const press = (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); await vi.advanceTimersByTimeAsync(1_200); });
/** 종 화면의 같이 비는 줄로 가는 단추다. */
const onBell = () => screen.queryByRole("link", { name: copy.sheet.onBell });

beforeEach(() => {
  noCanvas();
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("쓴 사람", () => {
  it.each([
    [{ state: "folded" }, copy.states.folded],
    [{ state: "opened", opened: true }, copy.states.opened],
    [{ state: "waiting" }, copy.states.waiting],
    [{ state: "declined", reason: 1 }, "접힌 채로 두었어요. 누구인지 알 수 있는 이름이 있어요. 접은 채로"],
  ] as const)("%j 이면 글과 상태와 보내기가 함께 보인다", async (over, text) => {
    await show(mine(over));
    expect(seen()).toContain(BODY);
    expect(seen()).toContain(text);
    expect(button(copy.sheet.send)).not.toBeNull();
    expect(onBell()?.getAttribute("href")).toBe("/bell#pray-line");
    expect(seen()).toContain(copy.sheet.none);
  });

  it("글을 아직 불러오지 못했으면 종 화면으로 보내지 않는다", () => {
    fakeServer({ "/<열쇠>": 500 });
    mount(peekOf(mine()));
    expect([button(copy.sheet.send), onBell()].map((at) => at === null)).toEqual([false, true]);
  });

  it("글 칸은 글이 오기 전부터 있어 종이가 펴진 뒤에 글이 나온다", async () => {
    const sheet = mine({ state: "folded" });
    fakeServer({ "/<열쇠>": sheet });
    mount(peekOf(sheet));
    const before = [...document.querySelectorAll("div")];
    expect(seen()).not.toContain(BODY);
    await act(async () => vi.advanceTimersByTimeAsync(1_200));
    const words = [...document.querySelectorAll("p")].find((p) => p.textContent?.includes(BODY));
    // 글과 함께 새로 생긴 칸이면 서서히 나타나지 못하고 접힌 종이 위에 바로 뜬다.
    expect(before).toContain(words?.parentElement);
  });

  it.each([
    [{ state: "taken_down" }, copy.states.taken_down],
    [{ state: "removed", reason: 2 }, "소원지를 내렸어요. 연락처나 링크가 있어요. 1,000원은 전액 돌려드려요."],
    [{ state: "refunded", receipt: null }, copy.states.refunded],
  ] as const)("%j 이면 보내기가 없고 이 브라우저의 목록에서도 빠진다", async (over, text) => {
    localStorage.setItem("wish:mine", JSON.stringify([{ id: ID, key: KEY }]));
    await show(mine({ ...over, body: null }));
    expect(seen()).toContain(text);
    expect([button(copy.sheet.send), onBell()]).toEqual([null, null]);
    expect(localStorage.getItem("wish:mine")).toBe("[]");
  });

  it("신고로 가린 동안에는 보내라고 하지 않는다. 이미 빈 횟수는 보인다", async () => {
    await show(mine({ state: "hidden" }));
    expect(seen()).toContain(BODY);
    expect(seen()).toContain(copy.states.hidden);
    expect([button(copy.sheet.send), onBell()]).toEqual([null, null]);
    expect(seen()).not.toContain(copy.sheet.none);
    cleanup();
    await show(mine({ state: "hidden", prayed: 2 }));
    expect(seen()).toContain("모두 2번 같이 빌었어요");
  });

  it("운영자가 내린 뒤 환불했으면 내린 까닭을 먼저, 환불 글을 뒤에 적는다", async () => {
    await show(mine({ state: "refunded", reason: 4, body: null, receipt: null }));
    const at = [copy.reasons["4"], copy.states.refunded].map((text) => seen().indexOf(text));
    expect(at[0]).toBeGreaterThan(-1);
    expect(at[1]).toBeGreaterThan(at[0]!);
  });

  it("막 걸었으면 그렇게 적고 쓰던 글을 지우고 열쇠를 이 브라우저에 남긴다", async () => {
    sessionStorage.setItem("wish:draft", JSON.stringify({ text: BODY, key: KEY }));
    await show(mine());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(copy.sheet.hung);
    expect(sessionStorage.getItem("wish:draft")).toBeNull();
    expect(JSON.parse(localStorage.getItem("wish:mine") ?? "")).toEqual([{ id: ID, key: KEY }]);
  });

  it("계약 내용의 환불 기한은 서버가 준 날짜를 한국 날짜로 적는다", async () => {
    await show(mine());
    const rows = document.querySelector("dl")?.textContent ?? "";
    expect(rows).toContain("2027년 1월 20일 12:00");
    expect(rows).toContain("2027년 1월 27일 밤까지 전액");
    expect(rows).toContain("pay-1");
  });

  it.each([
    ["2026-12-31T03:00:00.000Z", true],
    ["2027-01-07T14:59:59.000Z", true],
    ["2027-01-07T15:00:00.000Z", false],
  ])("%s 에 낸 소원지의 계약 내용에 먼저 적용한 판이 있는지는 %s 다", async (paidAt, early) => {
    await show(mine({ receipt: { paymentId: "pay-1", paidAt, refundUntil: "2027-01-27T14:59:59.000Z" } }));
    const rows = document.querySelector("dl")?.textContent ?? "";
    expect(rows.includes("적용한 기준2027년 1월 8일 판 약관, 환불 정책, 개인정보처리방침. 결제할 때 동의함")).toBe(early);
    expect(rows.includes("적용한 기준")).toBe(early);
  });

  it("한 번 더 물은 뒤에만 내린다", async () => {
    const asked = fakeServer({ "/<열쇠>": mine(), "/<열쇠>/down": mine({ state: "taken_down", body: null }) });
    await open(peekOf(mine()));
    await press(copy.sheet.down.open);
    await press(copy.sheet.down.no);
    expect(asked.map(({ path }) => path)).toEqual(["/<열쇠>"]);
    await press(copy.sheet.down.open);
    await press(copy.sheet.down.yes);
    expect(seen()).toContain(copy.states.taken_down);
    expect(seen()).not.toContain(BODY);
    expect(document.activeElement?.textContent).toBe(copy.states.taken_down);
    cleanup();
    await show(mine({ state: "taken_down", body: null }));
    expect(document.activeElement).toBe(document.body);
  });

  it("걷은 뒤에는 글을 보이고 보내기와 저장 안내를 뺀다", async () => {
    await show(mine({ over: true, prayed: 3 }));
    expect(seen()).toContain(BODY);
    expect(seen()).toContain(copy.closed.over);
    expect([button(copy.sheet.send), onBell()]).toEqual([null, null]);
    expect(seen()).not.toContain(copy.sheet.keep);
  });
});

describe("받은 사람", () => {
  it("펴기 전에는 제목과 단추만 있고 글은 없다. 1,000원 소원지도 권하지 않는다", async () => {
    await show(guest());
    const written = screen.getByText(BODY);
    expect(written.closest(".invisible")).not.toBeNull();
    expect(seen().replace(BODY, "")).toBe(`엄마 앞으로 건 소원${copy.sheet.unfold}`);
    await press(copy.sheet.unfold);
    expect(seen()).toContain(BODY);
    expect(written.closest(".invisible")).toBeNull();
    expect(seen()).toContain(copy.pray.first);
    expect(seen()).toContain(copy.sheet.disclaimer);
    expect(seen()).not.toContain("1,000원");
    expect(onBell()).toBeNull();
  });

  it("같이 빌면 횟수가 늘고 무료로 거는 길이 나온다. 다시 와도 또 빌지 않는다", async () => {
    const asked = await show(guest({ prayed: 4 }));
    await press(copy.sheet.unfold);
    await press(copy.pray.button);
    expect(asked.at(-1)).toEqual({ path: "/pray", body: { key: KEY } });
    expect(seen()).toContain("모두 5번 같이 빌었어요");
    expect(screen.getByRole("link", { name: copy.sheet.wishToo }).getAttribute("href")).toBe("/bell#wish-line");
    cleanup();
    await show(guest({ prayed: 5 }));
    await press(copy.sheet.unfold);
    expect(button(copy.pray.button)).toBeNull();
  });

  it("「펴 보기」 를 두 번 두드린 둘째 누름은 비는 것으로 세지 않는다", async () => {
    const asked = await show(guest());
    await press(copy.sheet.unfold);
    const before = asked.length;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: copy.pray.button }), { detail: 2 }); await vi.advanceTimersByTimeAsync(1_200); });
    expect(asked).toHaveLength(before);
    expect(seen()).toContain(copy.pray.first);
  });

  it("「같이 빌기」 를 두 번 두드린 둘째 누름은 종 화면으로 가지 않는다", async () => {
    fakeServer({ "/<열쇠>": guest(), "/pray": { prayed: 1 } });
    await open(peekOf(guest()));
    await press(copy.sheet.unfold);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: copy.pray.button })); await vi.advanceTimersByTimeAsync(50); });
    const link = screen.getByRole("link", { name: copy.sheet.wishToo });
    // fireEvent 는 막힌 누름이면 거짓을 준다.
    expect(fireEvent.click(link)).toBe(false);
    await act(async () => vi.advanceTimersByTimeAsync(600));
    expect(fireEvent.click(link, { detail: 2 })).toBe(false);
    expect(fireEvent.click(link)).toBe(true);
  });

  it("보는 사이에 내려갔으면 다시 눌러 달라고 하지 않고 닫힌 화면을 보인다", async () => {
    fakeServer({ "/<열쇠>": [guest(), guest({ state: "down", body: null })], "/pray": 404 });
    await open(peekOf(guest()));
    await press(copy.sheet.unfold);
    await press(copy.pray.button);
    expect(seen()).toBe(`${copy.closed.down}${copy.closed.bell}`);
    expect(document.activeElement?.textContent).toContain(copy.closed.down);
  });

  it("신고하려던 소원지가 그사이 내려갔으면 내려갔다고 알린다", async () => {
    await show(guest());
    fakeServer({ "/report": 404 });
    await press(copy.sheet.unfold);
    await press(copy.report.open);
    await press(copy.report.bad);
    expect(seen()).toBe(`${copy.closed.down}${copy.closed.bell}`);
    expect(document.activeElement?.textContent).toContain(copy.closed.down);
  });

  it("펴서 건 소원지에만 다른 사람에게 보내기가 있다", async () => {
    await show(guest());
    await press(copy.sheet.unfold);
    expect(button(copy.sheet.sendOther)).toBeNull();
    cleanup();
    await show(guest({ opened: true }));
    await press(copy.sheet.unfold);
    expect(button(copy.sheet.sendOther)).not.toBeNull();
  });

  it("걱정된다는 신고는 서버로 보내지 않고 나쁜 글이라는 신고만 보낸다", async () => {
    const asked = await show(guest());
    await press(copy.sheet.unfold);
    await press(copy.report.open);
    await press(copy.report.worried);
    expect(asked.map(({ path }) => path)).toEqual(["/<열쇠>"]);
    expect(screen.getByRole("link", { name: "109" }).getAttribute("href")).toBe("tel:109");
    expect(document.activeElement?.textContent).toBe(copy.report.care);
    cleanup();
    const again = await show(guest());
    await press(copy.sheet.unfold);
    await press(copy.report.open);
    await press(copy.report.bad);
    expect(again.at(-1)).toEqual({ path: "/report", body: { key: KEY } });
    expect(seen()).toContain(copy.report.hidden);
    expect(document.activeElement?.textContent).toBe(copy.report.hidden);
  });

  it.each([
    ["down", copy.closed.down, "/bell"],
    ["hidden", copy.closed.hidden, "/bell"],
    ["over", copy.closed.over, "/newyear"],
  ] as const)("%s 이면 닫힌 글과 갈 곳만 보인다", async (state, text, href) => {
    await show(guest({ state, body: null, over: state === "over" }));
    expect(seen()).toContain(text);
    expect(screen.getByRole("link").getAttribute("href")).toBe(href);
    expect(button(copy.sheet.unfold)).toBeNull();
  });

  it("없는 소원지는 걷기 전에는 내려갔다고, 걷은 뒤에는 걷었다고 적는다", async () => {
    fakeServer({});
    await open("gone");
    expect(seen()).toContain(copy.closed.down);
    cleanup();
    await open("gone", true);
    expect(seen()).toContain(copy.closed.over);
  });
});

it("불러오지 못했으면 다시 부르는 단추를 준다", async () => {
  fakeServer({ "/<열쇠>": [500, mine()] });
  await open(null);
  expect(seen()).toContain(copy.sheet.loadFailed);
  await press(copy.sheet.reload);
  expect(seen()).toContain(BODY);
});

describe("결제를 확인하는 동안", () => {
  const waiting = mine({ state: "checking", body: null, receipt: null });

  it("다시 결제하지 말라고 적고 걸리면 소원지를 보인다", async () => {
    fakeServer({ "/<열쇠>": [waiting, mine()], "/<열쇠>/confirm": [{ state: "checking" }, { state: "hung" }] });
    await open(peekOf(waiting));
    expect(seen()).toBe(copy.pay.checking);
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(seen()).toContain(copy.sheet.hung);
  });

  it("1분이 지나면 메일 주소를 알리고 결제가 없다고 나온 때만 돈이 나가지 않았다고 적는다", async () => {
    fakeServer({ "/<열쇠>": waiting, "/<열쇠>/confirm": [...Array.from({ length: 24 }, () => ({ state: "checking" })), { state: "not_paid" }] });
    await open(peekOf(waiting));
    await act(async () => vi.advanceTimersByTimeAsync(64_000));
    expect(seen()).toBe(copy.pay.slow);
    await act(async () => vi.advanceTimersByTimeAsync(80_000));
    expect(seen()).toBe(copy.pay.notPaid + copy.pay.again);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/bell/wish");
  });
});

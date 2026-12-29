// @vitest-environment jsdom
/** 종 화면에 끼우는 두 자리를 본다. 「같이 비는 소원지」 줄과 1,000원 소원지를 권하는 자리다. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PrayLine } from "@/components/wish/PrayLine";
import { WishOffer } from "@/components/wish/WishOffer";

import { BODY, ID, KEY, copy, fakeServer, noCanvas } from "./support";

const moved = vi.hoisted(() => ({ to: [] as string[] }));
vi.mock("../open-page", () => ({ openPage: (path: string) => moved.to.push(path) }));
vi.mock("../wish-canvas", async (original) => ({ ...(await original<typeof import("../wish-canvas")>()), paperPicture: () => "data:," }));

const OPENED = { id: "open00000001", whom: 3, prayed: 2, folded: false, body: "펴진 소원 한 줄" };
const FOLDED = { id: ID, whom: 2, prayed: 0, folded: true };
const seen = () => document.body.textContent ?? "";
const press = (name: string | RegExp) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); await vi.advanceTimersByTimeAsync(10); });

async function line(wishes: object[]) {
  const asked = fakeServer({ "/line": { wishes }, "/pray": { prayed: 3 } });
  render(<PrayLine copy={copy} />);
  await act(async () => vi.advanceTimersByTimeAsync(10));
  return asked;
}

beforeEach(() => {
  noCanvas();
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  moved.to = [];
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("같이 비는 소원지", () => {
  it("걸린 것이 없거나 불러오지 못하면 제목도 그리지 않는다", async () => {
    await line([]);
    expect(seen()).toBe("");
    cleanup();
    fakeServer({ "/line": 500 });
    render(<PrayLine copy={copy} />);
    await act(async () => vi.advanceTimersByTimeAsync(10));
    expect(seen()).toBe("");
  });

  it("펴진 종이를 누르면 글과 신고가 보이고 번호로 같이 빈다", async () => {
    const asked = await line([FOLDED, OPENED]);
    await press(/아빠 앞으로 건 소원/);
    expect(seen()).toContain("모두 2번 같이 빌었어요");
    await press(copy.pray.button);
    expect(asked.at(-1)).toEqual({ path: "/pray", body: { id: OPENED.id } });
    expect(seen()).toContain("모두 3번 같이 빌었어요");
    expect(screen.queryByRole("button", { name: copy.report.open })).not.toBeNull();
  });

  it("빈 뒤 종이를 닫았다 다시 열어도 횟수가 그대로다", async () => {
    await line([{ ...FOLDED, prayed: 0 }, OPENED]);
    const paper = /엄마 앞으로 건 소원/;
    await press(paper);
    await press(copy.pray.button);
    expect(seen()).toContain("모두 3번 같이 빌었어요");
    await press(paper);
    expect(seen()).not.toContain("모두 3번 같이 빌었어요");
    await press(paper);
    expect(seen()).toContain("모두 3번 같이 빌었어요");
    expect(seen()).not.toContain(copy.pray.first);
  });

  it("그사이 내려간 종이면 글과 단추를 치우고 내려갔다고만 알린다", async () => {
    await line([OPENED, FOLDED]);
    fakeServer({ "/pray": 404 });
    const paper = /아빠 앞으로 건 소원/;
    await press(paper);
    expect(seen()).toContain(OPENED.body);
    await press(copy.pray.button);
    // 닫았다 다시 열어도 같다. 접어 둔 소원지라고 하지도 않는다.
    for (const again of [false, true]) {
      if (again) for (let n = 0; n < 2; n++) await press(paper);
      expect(seen()).toContain(copy.closed.down);
      expect(seen()).not.toContain(OPENED.body);
      expect(seen()).not.toContain(copy.pray.failed);
      expect(seen()).not.toContain(copy.line.folded);
      for (const name of [copy.pray.button, copy.report.open]) expect(screen.queryByRole("button", { name })).toBeNull();
    }
    expect(document.querySelectorAll("li")).toHaveLength(2);
  });

  it("신고하려던 종이가 그사이 내려갔어도 다시 눌러 달라고 하지 않는다", async () => {
    await line([OPENED]);
    fakeServer({ "/report": 404 });
    await press(/아빠 앞으로 건 소원/);
    await press(copy.report.open);
    await press(copy.report.bad);
    expect(seen()).toContain(copy.closed.down);
    expect(seen()).not.toContain(copy.report.failed);
    expect(document.activeElement?.textContent).toBe(copy.closed.down);
  });

  it("단추가 사라진 자리의 초점은 안내로 옮긴다", async () => {
    await line([OPENED]);
    fakeServer({ "/pray": 404 });
    await press(/아빠 앞으로 건 소원/);
    screen.getByRole("button", { name: copy.pray.button }).focus();
    await press(copy.pray.button);
    expect(document.activeElement?.textContent).toBe(copy.closed.down);
  });

  it("접힌 종이에는 글이 없다고 알리고 신고를 두지 않는다", async () => {
    await line([FOLDED]);
    await press("엄마 앞으로 건 소원");
    expect(seen()).toContain(copy.line.folded);
    expect(screen.queryByRole("button", { name: copy.report.open })).toBeNull();
  });

  it("내가 건 소원지가 맨 앞에 서고 누르면 그 소원지로 간다. 열쇠는 화면에 적지 않는다", async () => {
    localStorage.setItem("wish:mine", JSON.stringify([{ id: ID, key: KEY }]));
    await line([OPENED, FOLDED]);
    const first = document.querySelector("li")!;
    expect(first.textContent).toContain(copy.line.mine);
    expect(document.body.innerHTML).not.toContain(KEY);
    fireEvent.click(first.querySelector("button")!);
    expect(moved.to).toEqual([`/wish/${KEY}`]);
  });

  it("쓴 글을 단추 안과 속성에 두지 않는다", async () => {
    await line([OPENED]);
    for (const button of document.querySelectorAll("button")) expect(button.outerHTML).not.toContain("펴진 소원");
  });

  it.each([
    ["#pray-line", [OPENED], 1],
    ["#pray-line", [], 0],
    ["", [OPENED], 0],
    ["#wish-line", [OPENED], 0],
  ])("주소 끝이 %j 이고 걸린 것이 %j 이면 줄로 %i 번 내려간다", async (hash, wishes, times) => {
    const down = vi.fn();
    Element.prototype.scrollIntoView = down;
    window.history.replaceState(null, "", `/bell${hash}`);
    await line(wishes);
    expect(down).toHaveBeenCalledTimes(times);
    const section = document.querySelector("section");
    if (times === 1) expect(down.mock.contexts).toEqual([section]);
    expect(document.activeElement).toBe(times === 1 ? section : document.body);
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    window.history.replaceState(null, "", "/");
  });
});

describe("권하는 자리", () => {
  it("직접 쓴 글은 주소가 아니라 이 탭의 저장소로 옮긴다", async () => {
    render(<WishOffer copy={copy.offer} own={BODY} />);
    expect(seen()).toContain(copy.offer.own);
    await press(copy.offer.write);
    expect(moved.to).toEqual(["/bell/wish"]);
    expect(JSON.parse(sessionStorage.getItem("wish:draft") ?? "")).toMatchObject({ text: BODY, carried: true, whom: null, open: null });
  });

  it("가져간 글을 고친 뒤 같은 글로 다시 와도 덮어쓰지 않는다. 새로 쓴 글이면 바꾼다", async () => {
    const saved = () => JSON.parse(sessionStorage.getItem("wish:draft") ?? "");
    render(<WishOffer copy={copy.offer} own={BODY} />);
    await press(copy.offer.write);
    const edited = { ...saved(), text: "길게 고친 글", whom: 3, open: true };
    sessionStorage.setItem("wish:draft", JSON.stringify(edited));
    await press(copy.offer.write);
    expect(saved()).toEqual(edited);
    cleanup();
    render(<WishOffer copy={copy.offer} own="새로 쓴 글" />);
    await press(copy.offer.write);
    expect(saved()).toMatchObject({ text: "새로 쓴 글", whom: null, open: null });
  });

  it("고른 소원이면 다른 글로 권하고 아무것도 옮기지 않는다", async () => {
    render(<WishOffer copy={copy.offer} own={undefined} />);
    expect(seen()).toContain(copy.offer.picked);
    await press(copy.offer.write);
    expect(sessionStorage.getItem("wish:draft")).toBeNull();
  });

  it("무료 소원지를 걸기 전이면 바로 위의 단추가 무료라고 함께 알리고 아무것도 옮기지 않는다", async () => {
    render(<WishOffer copy={copy.offer} own={undefined} fresh />);
    expect(seen()).toBe(`${copy.offer.fresh}${copy.offer.freshBody}${copy.offer.write}`);
    await press(copy.offer.write);
    expect([moved.to, sessionStorage.getItem("wish:draft")]).toEqual([["/bell/wish"], null]);
  });

  it("상담 창구가 떠 있는 글에는 권하지 않는다", () => {
    render(<WishOffer copy={copy.offer} own="이제 그만 죽고 싶다" />);
    expect(seen()).toBe("");
  });

  it("이미 건 브라우저에는 내 소원지로 가는 단추만 둔다", async () => {
    localStorage.setItem("wish:mine", JSON.stringify([{ id: ID, key: KEY }]));
    for (const fresh of [false, true]) {
      render(<WishOffer copy={copy.offer} own={fresh ? undefined : BODY} fresh={fresh} />);
      expect(seen()).toBe(copy.offer.mine);
      await press(copy.offer.mine);
      cleanup();
    }
    expect(moved.to).toEqual([`/wish/${KEY}`, `/wish/${KEY}`]);
  });
});

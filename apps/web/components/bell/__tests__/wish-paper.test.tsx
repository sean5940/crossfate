// @vitest-environment jsdom
/** 스위치 둘이 꺼진 `/bell` 이다. 종과 「내 줄」 을 한 화면에 그리고 그림·소리·움직임만 뺀다. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BellPlay } from "@/components/bell/BellPlay";
import { WishPaper } from "@/components/bell/WishPaper";
import { bellCopy, bellLines, bellPaperCopy } from "@/content/bell";
import type { WishSheet } from "@/lib/bell/wish-picture";

type Picture = { sheets: WishSheet[]; place: string; address: string };
const seen = vi.hoisted(() => ({ hit: (() => {}) as (power: number) => void, rows: [] as unknown[][], strikes: 0, bright: 0, pictures: [] as unknown[] }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@/components/bell/bell-engine", () => ({
  createBellEngine: ({ onImpact }: { onImpact(power: number): void }) => {
    seen.hit = onImpact;
    const own: Record<string, unknown> = { tap: () => onImpact(1), echo: (then: () => void) => then() };
    return new Proxy({}, { get: (_, key) => own[String(key)] ?? (() => {}) });
  },
}));
vi.mock("@/components/bell/wish-engine", () => ({
  createWishEngine: () => {
    const own: Record<string, unknown> = {
      setRow: (...args: unknown[]) => seen.rows.push(args),
      strike: () => (seen.strikes += 1),
      brighten: () => (seen.bright += 1),
    };
    return new Proxy({}, { get: (_, key) => own[String(key)] ?? (() => {}) });
  },
}));
vi.mock("@/lib/bell/wish-picture", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/bell/wish-picture")>()),
  drawWishPicture: async (picture: unknown) => {
    seen.pictures.push(picture);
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
const KEY = "bell:paper:2027";
const copy = bellPaperCopy("ko");
const { line, hang, wishes } = copy;
const ask = vi.fn(async () => new Response(null, { status: 500 }));

const at = (key: string) => document.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
const has = (key: string) => at(key) !== null;
const click = (key: string) => act(async () => at(key)?.click());
const pick = (wish: number) => act(async () => document.querySelectorAll<HTMLElement>('[data-ux-key="ux.bell.02.pick"]')[wish - 1]?.click());
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const section = () => document.querySelector("#wish-line")?.closest("section");
const lineText = () => section()?.textContent ?? "";
const papers = () => [...(section()?.querySelectorAll<HTMLElement>("ol button") ?? [])];
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? "null") as unknown;
const hungRow = () => seen.rows.at(-1)?.[1];

async function open(time: Date, sent: number | null = null, passed = 0): Promise<void> {
  vi.setSystemTime(time);
  window.history.replaceState(null, "", `/bell${sent === null ? "" : `?w=${sent}`}`);
  const shareCopy = bellCopy("ko").share;
  render(
    <>
      <BellPlay
        copy={bellCopy("ko").play}
        shareCopy={shareCopy}
        lines={bellLines("ko")}
        goal={33}
        passed={passed}
        limit={3}
        pageUrl={PAGE}
        kakaoKey={null}
        fortuneHref={null}
        lunarNewYears={[]}
        wishDoor={{ open: hang.open, join: hang.join, sentLabel: hang.sent, sent: sent === null ? null : (wishes[sent - 1] ?? null) }}
      />
      <WishPaper copy={copy} shareCopy={shareCopy} locale="ko" pageUrl={PAGE} kakaoKey={null} sent={sent} />
    </>,
  );
  await wait(20);
}

const evening = (d = 28) => new Date(2026, 11, d, 21, 0);

beforeEach(() => {
  // 시작 시각을 시험이 쓰는 날보다 앞에 둔다. 기기의 시각에 맡기면 그날이 지난 뒤 다음 프레임이 최대 31ms 뒤로 밀린다.
  vi.useFakeTimers({ now: new Date(2026, 11, 1) });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("fetch", ask);
  URL.createObjectURL = () => "blob:wish";
  URL.revokeObjectURL = () => {};
  Element.prototype.scrollIntoView = () => {};
  Object.assign(seen, { rows: [], strikes: 0, bright: 0, pictures: [] });
  ask.mockClear();
});

afterEach(() => {
  // 어느 길로 가도 서버를 부르지 않는다.
  expect(ask).not.toHaveBeenCalled();
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("내 줄", () => {
  it("처음에는 빈자리와 고르기 단추뿐이다", async () => {
    await open(evening());
    expect(lineText()).toContain(line.empty);
    expect([papers().length, has("ux.bell.02.here"), at("ux.bell.02.open")?.textContent, has("ux.bell.02.send")]).toEqual([0, true, hang.open, false]);
    expect(saved()).toBeNull();
  });

  it("고르면 바로 걸리고 보내기와 저장이 나온다", async () => {
    await open(evening());
    await click("ux.bell.02.open");
    expect(lineText()).toContain(hang.privacy);
    await pick(3);
    expect(saved()).toEqual([{ wish: 3, day: "2026-12-28" }]);
    expect(lineText()).toContain(hang.hung);
    expect(lineText()).toContain(hang.again);
    expect([has("ux.bell.02.send"), has("ux.bell.02.save"), has("ux.bell.02.open"), has("ux.bell.02.here"), has("ux.bell.02.pick")]).toEqual([true, true, false, false, false]);
    // 방금 건 장의 자리를 넘겨야 매듭이 묶이는 움직임이 나온다.
    expect(seen.rows.at(-1)).toEqual([1, [3], 0, 1]);
  });

  it("여러 날 건 것이 차례로 걸려 있고 눌러 읽는다", async () => {
    localStorage.setItem(KEY, JSON.stringify([{ wish: 1, day: "2026-12-26" }, { wish: 7, day: "2026-12-27" }]));
    await open(evening());
    expect(hungRow()).toEqual([1, 7]);
    expect(lineText()).toContain("내 소원지 2장");
    await act(async () => papers()[0]?.click());
    expect(lineText()).toContain("12월 26일에 걸었어요");
    expect(lineText()).toContain(wishes[0]);
    await click("ux.bell.02.open");
    await pick(2);
    expect(hungRow()).toEqual([1, 7, 2]);
    expect(lineText()).toContain("내 소원지 3장");
  });

  it("켜 둔 탭에서 날이 바뀌면 또 걸 수 있다", async () => {
    await open(new Date(2026, 11, 30, 23, 58));
    await click("ux.bell.02.open");
    await pick(4);
    expect(has("ux.bell.02.open")).toBe(false);
    await wait(3 * 60_000);
    expect([has("ux.bell.02.open"), lineText().includes(hang.again)]).toEqual([true, false]);
    await click("ux.bell.02.open");
    await pick(4);
    expect(saved()).toEqual([{ wish: 4, day: "2026-12-30" }, { wish: 4, day: "2026-12-31" }]);
  });

  it("다른 탭에서 걸면 여기에도 걸려 두 장을 걸지 못한다", async () => {
    await open(evening());
    localStorage.setItem(KEY, JSON.stringify([{ wish: 5, day: "2026-12-28" }]));
    await act(async () => window.dispatchEvent(new Event("storage")));
    expect([hungRow(), has("ux.bell.02.open")]).toEqual([[5], false]);
  });

  it("저장소가 막힌 브라우저에서도 이번 방문 동안은 걸려 있다", async () => {
    const blocked = () => {
      throw new DOMException("막힘", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    await open(evening(), 2);
    expect(hungRow()).toEqual([2]);
    await click("ux.bell.02.other");
    await pick(3);
    await wait(2 * 60_000);
    expect(hungRow()).toEqual([2, 3]);
    expect(lineText()).toContain(hang.beside);
  });
});

/** 화면에 있는 모든 속성의 값이다. */
const attributes = () => [...document.querySelectorAll("*")].flatMap((e) => [...e.attributes].map(({ value }) => value));

describe("직접 쓰기", () => {
  const OWN = "올해는 엄마랑 바다 보러 가기를";

  it("쓴 글이 내 줄에 걸리고 글 자리와 그림에 나온다. 다시 열어도 그대로다", async () => {
    await open(evening(), 2);
    await click("ux.bell.02.other");
    await click("ux.bell.02.write");
    // 이 줄은 나만 보므로 다른 사람에게 어떻게 보이는지는 적지 않는다.
    expect([lineText().includes(copy.write.alone), lineText().includes(copy.write.folded)]).toEqual([true, false]);
    await act(async () => void fireEvent.change(at("ux.bell.02.write_text") as HTMLElement, { target: { value: OWN } }));
    await click("ux.bell.02.write_hang");
    expect(saved()).toEqual([{ wish: 2, day: "2026-12-28", from: "friend" }, { wish: 12, day: "2026-12-28", own: OWN }]);
    expect(section()?.querySelector("[role=status]")?.textContent).toBe(hang.beside + OWN);
    // 화면 낭독기는 쓴 글을 읽지만 글은 단추의 속성에도 단추 안에도 없다.
    const paper = papers()[1];
    const name = document.getElementById(paper?.getAttribute("aria-labelledby") ?? "")?.textContent;
    expect([hungRow(), name, lineText().includes(copy.write.share)]).toEqual([[2, 12], `내 소원지: ${OWN}`, true]);
    expect([paper?.outerHTML.includes("엄마"), attributes().filter((value) => value.includes("엄마"))]).toEqual([false, []]);
    await click("ux.bell.02.save");
    expect((seen.pictures[0] as Picture).sheets.map(({ letter }) => [letter.text, letter.own])).toEqual([[wishes[1], undefined], [OWN, true]]);
    cleanup();
    await open(evening());
    expect(section()?.querySelector("[role=status]")?.textContent).toContain(OWN);
  });
});

describe("친구와 나란히", () => {
  it("친구 종이가 먼저 걸려 있고 내가 고르면 옆에 걸린다. 다시 열어도 그대로다", async () => {
    await open(evening(), 2);
    expect(lineText()).toContain(hang.sent);
    expect([hungRow(), has("ux.bell.02.join"), has("ux.bell.02.here")]).toEqual([[2], true, true]);
    await click("ux.bell.02.other");
    await pick(3);
    expect([hungRow(), lineText().includes(hang.beside), lineText().includes(wishes[2] ?? "-")]).toEqual([[2, 3], true, true]);
    cleanup();
    await open(evening(), 2);
    expect([hungRow(), papers().length, lineText().includes(hang.beside)]).toEqual([[2, 3], 2, true]);
  });

  it("종 쪽 「같이 걸기」 로 내려와 같은 소원을 건다", async () => {
    await open(evening(), 2);
    await click("ux.bell.01.wish_join");
    await click("ux.bell.02.join");
    expect(saved()).toEqual([{ wish: 2, day: "2026-12-28", from: "friend" }, { wish: 2, day: "2026-12-28" }]);
  });

  it("저장하는 그림에는 두 장이 나란히 있고 주소는 우리 도메인이다", async () => {
    await open(evening(), 2);
    await click("ux.bell.02.other");
    await pick(3);
    await click("ux.bell.02.save");
    const { sheets, place, address } = seen.pictures[0] as Picture;
    expect(sheets.map(({ wish }) => wish)).toEqual([2, 3]);
    expect([place, address]).toEqual(["2027년 새해 소원지", "crossfate.app/bell"]);
  });
});

describe("줄과 함께 있는 종", () => {
  it("치면 줄이 흔들리고 주소로 넘기는 단추가 나온다. 여럿이 치는 단추는 없다", async () => {
    await open(evening());
    await act(async () => seen.hit(1));
    expect([seen.strikes, has("ux.bell.01.pass"), has("ux.bell.01.together")]).toEqual([1, true, false]);
  });

  it("소원지를 건 뒤에도 종을 넘기는 단추는 남는다", async () => {
    await open(evening());
    await click("ux.bell.02.open");
    await pick(3);
    await act(async () => seen.hit(1));
    expect(has("ux.bell.01.pass")).toBe(true);
  });

  it("서른세 번 다 친 종에서 소원지 고르기로 이어진다", async () => {
    await open(evening(), null, 33);
    await click("ux.bell.01.wish");
    expect(has("ux.bell.02.pick")).toBe(true);
    await pick(1);
    expect(has("ux.bell.01.wish")).toBe(false);
  });

  it("새해 0시에 줄이 밝아지고 새해 첫날의 장을 걸 수 있다", async () => {
    await open(new Date(2026, 11, 31, 23, 59, 30));
    await click("ux.bell.02.open");
    await pick(3);
    await wait(60_000);
    expect([seen.bright, has("ux.bell.02.open")]).toEqual([1, true]);
    // 0시가 지나도 방금 건 소원과 보내기·저장은 눈앞에 남는다.
    expect(section()?.querySelector("[role=status]")?.textContent).toContain(wishes[2]);
    expect([has("ux.bell.02.send"), has("ux.bell.02.save")]).toEqual([true, true]);
    await click("ux.bell.02.open");
    await pick(5);
    expect(saved()).toEqual([{ wish: 3, day: "2026-12-31" }, { wish: 5, day: "2027-01-01" }]);
  });

  it("다 친 종에서 걸면 종 쪽 단추가 내려간 뒤에 줄로 움직인다", async () => {
    await open(evening(), null, 33);
    await click("ux.bell.01.wish");
    await wait(20);
    const left: boolean[] = [];
    Element.prototype.scrollIntoView = () => void left.push(has("ux.bell.01.wish"));
    await pick(1);
    await wait(20);
    expect(left).toEqual([false]);
  });
});

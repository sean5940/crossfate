// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 상자 넷이 `surface` 를 받았을 때와 받지 않았을 때 내보내는 주소와 이벤트를 본다 (ADR-0076 2.4·2.6).
 * 나가는 주소는 제품 함수로 만들지 않고 글자 그대로 적어 둔다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GroupInviteLink } from "@/components/fortune-calendar/GroupInviteLink";
import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiShareBox } from "@/components/omikuji/OmikujiShareBox";
import { MatchShareBox, ShareBar } from "@/components/ShareBar";
import { SendLinkBox } from "@/components/invite/SendLinkBox";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import type { ShareSurface } from "@/lib/share/share-marker";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { ShareViewTracker } from "../ShareViewTracker";

const tracked = vi.hoisted(() => [] as Array<[string, unknown]>);
vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: unknown) => void tracked.push([name, params]),
}));

/** 관찰을 시작한 요소와 콜백을 모아 두고 시험이 보인 비율을 직접 알린다. */
const observers: Array<{ callback: IntersectionObserverCallback; targets: Element[] }> = [];
class FakeIntersectionObserver {
  private readonly entry: { callback: IntersectionObserverCallback; targets: Element[] };
  constructor(callback: IntersectionObserverCallback) {
    this.entry = { callback, targets: [] };
    observers.push(this.entry);
  }
  observe(target: Element) {
    this.entry.targets.push(target);
  }
  disconnect() {
    this.entry.targets = [];
  }
}

function show(ratio: number): void {
  act(() => {
    for (const { callback, targets } of observers) {
      const entries = targets.map(
        (target) => ({ target, isIntersecting: ratio > 0, intersectionRatio: ratio }) as unknown as IntersectionObserverEntry,
      );
      if (entries.length > 0) callback(entries, {} as IntersectionObserver);
    }
  });
}

type Via = "kakao" | "copy" | "native";

interface BoxCase {
  surface: ShareSurface;
  element: (marked: boolean) => ReactElement;
  /** 수단마다 누를 버튼의 Key 끝마디와 표지가 없을 때·있을 때 나가는 주소다. */
  buttons: Partial<Record<Via, { key: string; plain: string; marked: string }>>;
}

const OMIKUJI_URL = "https://crossfate.app/santong/s/s-abc?utm_source=omikuji_share";
const RESULT_URL = "https://crossfate.app/result/r-abc";
const MATCH_URL = "https://crossfate.app/match/m-abc";
const INVITE_PATH = "/ko/group/g-abc/join";
const INVITE_URL = `https://crossfate.app${INVITE_PATH}`;
const utm = (method: Via, campaign: string) => `utm_source=${method}&utm_medium=share&utm_campaign=${campaign}`;

const both = (url: string, method: Via, campaign: string) => {
  const plain = `${url}?${utm(method, campaign)}`;
  return { plain, marked: `${plain}&share=${campaign}` };
};

const BOXES: readonly BoxCase[] = [
  {
    surface: "omikuji",
    element: (marked) => (
      <OmikujiShareBox url={OMIKUJI_URL} grade="jungun" copy={OMIKUJI_RESULT_COPY_KO} surface={marked ? "omikuji" : undefined} />
    ),
    buttons: {
      copy: { key: "copy_link", plain: OMIKUJI_URL, marked: `${OMIKUJI_URL}&share=omikuji` },
      native: { key: "share_button", plain: OMIKUJI_URL, marked: `${OMIKUJI_URL}&share=omikuji` },
    },
  },
  {
    surface: "result",
    element: (marked) => <ShareBar path="/result/r-abc" surface={marked ? "result" : undefined} />,
    buttons: {
      copy: { key: "copy_button", ...both(RESULT_URL, "copy", "result") },
      native: { key: "share_button", ...both(RESULT_URL, "native", "result") },
    },
  },
  {
    surface: "match",
    element: (marked) => <MatchShareBox state="locked" url="/match/m-abc" title="궁합 보내기" surface={marked ? "match" : undefined} />,
    buttons: {
      // 표지를 붙인 카카오 주소에는 utm 이 없다(ADR-0076 2.4).
      kakao: { key: "share_kakao", plain: `${MATCH_URL}?${utm("kakao", "match")}`, marked: `${MATCH_URL}?share=match` },
      copy: { key: "share_copy", ...both(MATCH_URL, "copy", "match") },
      native: { key: "share_native", ...both(MATCH_URL, "native", "match") },
    },
  },
  {
    surface: "group",
    element: (marked) => <GroupInviteLink invitePath={INVITE_PATH} label="초대 링크" surface={marked ? "group" : undefined} />,
    buttons: {
      copy: { key: "copy_button", ...both(INVITE_URL, "copy", "group") },
      native: { key: "share_button", ...both(INVITE_URL, "native", "group") },
    },
  },
];

const CLICK_METHOD: Readonly<Record<Via, string>> = { kakao: "kakao", copy: "link", native: "system" };

const boxOf = (surface: ShareSurface): BoxCase => BOXES.find((box) => box.surface === surface)!;

function draw(element: ReactElement): HTMLElement {
  return render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      {element}
    </I18nProvider>,
  ).container;
}

async function press(container: HTMLElement, key: string): Promise<void> {
  const button = container.querySelector(`button[data-ux-key$=".${key}"]`);
  if (button === null) throw new Error(`${key} 버튼이 없다`);
  await act(async () => {
    fireEvent.click(button);
  });
}

const paramsOf = (name: string) => tracked.filter(([event]) => event === name).map(([, params]) => params);

let capture: ReturnType<typeof captureOutgoingShares>;

/** 공유 대역을 놓은 뒤 하나를 다른 동작으로 바꾼다. 원래 상태는 `capture.restore()` 가 되돌린다. */
const replace = (name: "share" | "clipboard", value: unknown) =>
  Object.defineProperty(navigator, name, { configurable: true, writable: true, value });

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  capture = captureOutgoingShares(window);
});

afterEach(() => {
  cleanup();
  capture.restore();
  vi.unstubAllGlobals();
  observers.length = 0;
  tracked.length = 0;
});

describe.each(BOXES)("$surface 공유 상자", ({ surface, element, buttons }) => {
  it("surface 를 받으면 절반이 처음 보일 때 share_view 를 한 번 보낸다", () => {
    draw(element(true));
    show(0.4);
    expect(paramsOf("share_view")).toEqual([]);

    show(0.6);
    show(0);
    show(0.6);
    expect(paramsOf("share_view")).toEqual([{ surface }]);
  });

  it("바깥에서 한 번 더 감싸도 share_view 는 한 번이다", () => {
    draw(
      <ShareViewTracker surface={surface}>
        <div>{element(true)}</div>
      </ShareViewTracker>,
    );
    show(0.6);
    show(0);
    show(0.6);
    expect(paramsOf("share_view")).toEqual([{ surface }]);
  });

  it("수단을 누를 때마다 표지 붙은 주소가 나가고 share_click 이 1건이다", async () => {
    const container = draw(element(true));
    for (const via of Object.keys(buttons) as Via[]) {
      const { key, marked } = buttons[via]!;
      const sentBefore = capture.sent().length;
      const clicksBefore = paramsOf("share_click").length;
      await press(container, key);
      expect(capture.sent().slice(sentBefore), via).toEqual([{ method: via, urls: [marked] }]);
      expect(paramsOf("share_click").slice(clicksBefore), via).toEqual([{ surface, method: CLICK_METHOD[via] }]);
    }
  });

  it("surface 가 없으면 표지 없는 주소가 나가고 새 이벤트가 없다", async () => {
    const container = draw(element(false));
    show(0.6);
    for (const via of Object.keys(buttons) as Via[]) {
      const { key, plain } = buttons[via]!;
      const sentBefore = capture.sent().length;
      await press(container, key);
      expect(capture.sent().slice(sentBefore), via).toEqual([{ method: via, urls: [plain] }]);
    }
    expect(paramsOf("share_view")).toEqual([]);
    expect(paramsOf("share_click")).toEqual([]);
    expect(container.innerHTML).not.toContain("share=");
  });

  it("surface 를 넘겨도 DOM 은 보이는 주소의 표지 글자만 다르다", () => {
    const marked = draw(element(true)).innerHTML;
    cleanup();
    const plain = draw(element(false)).innerHTML;
    expect(marked.replace(new RegExp(`(\\?|&amp;)share=${surface}`), "")).toBe(plain);
  });

  it("공유 시트를 닫아도 system 1건이다", async () => {
    replace("share", () => Promise.reject(new DOMException("닫음", "AbortError")));
    const container = draw(element(true));
    await press(container, buttons.native!.key);
    expect(paramsOf("share_click")).toEqual([{ surface, method: "system" }]);
    expect(capture.sent()).toEqual([]);
  });

  it("클립보드가 막혀도 누른 link 1건을 보낸다", async () => {
    replace("clipboard", { writeText: () => Promise.reject(new Error("막힘")) });
    const container = draw(element(true));
    await press(container, buttons.copy!.key);
    expect(paramsOf("share_click")).toEqual([{ surface, method: "link" }]);
  });
});

it.each(["omikuji", "result", "group"] as const)("%s 상자에서 공유 시트가 없어 복사로 대신하면 link 1건만 보낸다", async (surface) => {
  const { element, buttons } = boxOf(surface);
  replace("share", undefined);
  const container = draw(element(true));
  await press(container, buttons.native!.key);
  expect(capture.sent()).toEqual([{ method: "copy", urls: [buttons.copy!.marked] }]);
  expect(paramsOf("share_click")).toEqual([{ surface, method: "link" }]);
});

it("뽑기 상자는 공유 시트를 부를 때 세고 실패해 복사로 대신해도 다시 세지 않는다", async () => {
  replace("share", () => Promise.reject(new Error("실패")));
  const { element, buttons } = boxOf("omikuji");
  const container = draw(element(true));
  await press(container, buttons.native!.key);
  expect(capture.sent()).toEqual([{ method: "copy", urls: [buttons.copy!.marked] }]);
  expect(paramsOf("share_click")).toEqual([{ surface: "omikuji", method: "system" }]);
});

it("뽑기 상자의 직접 복사 칸에도 표지 붙은 주소가 담긴다", async () => {
  replace("clipboard", undefined);
  const { element, buttons } = boxOf("omikuji");
  const container = draw(element(true));
  await press(container, buttons.copy!.key);
  expect(container.querySelector("textarea")?.value).toBe(buttons.copy!.marked);
});

it("궁합 상자는 match_share_click 을 먼저 보내고 이어서 share_click 을 보낸다", async () => {
  const { element, buttons } = boxOf("match");
  const container = draw(element(true));
  await press(container, buttons.kakao!.key);
  expect(tracked).toEqual([
    ["match_share_click", { state: "locked", method: "kakao" }],
    ["share_click", { surface: "match", method: "kakao" }],
  ]);
});

it("그룹 초대 링크는 보이는 글에만 표지가 붙고 href 는 받은 경로 그대로다", () => {
  const link = draw(boxOf("group").element(true)).querySelector("a");
  expect(link?.textContent).toBe(`${INVITE_PATH}?share=group`);
  expect(link?.getAttribute("href")).toBe(INVITE_PATH);
});

it("링크 보내기 상자는 surface 를 받을 때만 보이는 주소에 표지를 붙인다", () => {
  const url = "https://crossfate.app/invite/i-abc";
  const shown = (surface?: ShareSurface) =>
    draw(
      <SendLinkBox title="초대 링크" url={url} surface={surface}>
        {null}
      </SendLinkBox>,
    ).querySelector('[data-ux-key$=".invite_url"]')?.textContent;
  expect(shown()).toBe(url);
  cleanup();
  expect(shown("match")).toBe(`${url}?share=match`);
});

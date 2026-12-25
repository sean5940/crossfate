// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ShareBar } from "@/components/ShareBar";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { SendResultButton } from "../SendResultButton";

const tracked = vi.hoisted(() => [] as Array<[string, unknown]>);
vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: unknown) => void tracked.push([name, params]),
}));

let capture: ReturnType<typeof captureOutgoingShares>;

beforeEach(() => {
  capture = captureOutgoingShares(window);
});
afterEach(() => {
  cleanup();
  capture.restore();
  vi.useRealTimers();
  tracked.length = 0;
});

function draw() {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <SendResultButton resultId="r-abc" label="보내기" />
      <ShareBar path="/result/r-abc" surface="result" />
    </I18nProvider>,
  );
}

const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

describe("유형 조각의 「보내기」", () => {
  it("아래 공유 상자와 같은 주소를 보내고 누름 이벤트만 낸다", async () => {
    draw();
    await press("보내기");
    await press("공유");

    const [mine, box] = capture.sent();
    expect(mine).toEqual({
      method: "native",
      urls: ["https://crossfate.app/result/r-abc?utm_source=native&utm_medium=share&utm_campaign=result&share=result"],
    });
    expect(box).toEqual(mine);
    const click = ["share_click", { surface: "result", method: "system" }];
    expect(tracked).toEqual([click, click]);
  });

  it("공유 창이 없으면 주소를 복사하고 잠깐 「복사했어요」 로 바뀐다", async () => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, "share", { configurable: true, writable: true, value: undefined });
    draw();
    await press("보내기");

    expect(capture.sent()).toEqual([
      { method: "copy", urls: ["https://crossfate.app/result/r-abc?utm_source=copy&utm_medium=share&utm_campaign=result&share=result"] },
    ]);
    expect(tracked).toEqual([["share_click", { surface: "result", method: "link" }]]);
    expect(screen.getByRole("button", { name: "복사했어요" })).toBeTruthy();

    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "보내기" })).toBeTruthy();
  });
});

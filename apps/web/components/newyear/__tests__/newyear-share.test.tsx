// @vitest-environment jsdom
/** 결과 보내기가 기기에 맞는 길을 고르고 막히면 다음 길로 가는지 본다. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NewyearShareActions } from "@/components/newyear/NewyearShareActions";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { trackEvent } from "@/lib/analytics/client";
import { KAKAO_TEST_JS_KEY } from "@/test-support/kakao";

vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("@/lib/analytics/client", async (original) => ({
  ...(await original<typeof import("@/lib/analytics/client")>()),
  trackEvent: vi.fn(),
}));

const { share } = newyearCopy("ko");
const URL_TO_SHARE = "https://newyear.example/newyear/r/811-goat";

afterEach(() => {
  cleanup();
  vi.mocked(trackEvent).mockClear();
  for (const name of ["share", "clipboard"]) Reflect.deleteProperty(window.navigator, name);
  Reflect.deleteProperty(window, "Kakao");
});

const device = (name: "share" | "clipboard", value: unknown) =>
  Object.defineProperty(window.navigator, name, { configurable: true, value });

function clipboard(answer: () => Promise<void> = async () => undefined) {
  const writeText = vi.fn<(text: string) => Promise<void>>(answer);
  device("clipboard", { writeText });
  return writeText;
}

function kakao(sendDefault: (args: unknown) => void) {
  let ready = false;
  Object.assign(window, {
    Kakao: { init: () => (ready = true), isInitialized: () => ready, Share: { sendDefault } },
  });
}

const actions = (kakaoKey: string | null) => (
  <NewyearShareActions
    locale="ko"
    kind="tojeong"
    shareUrl={URL_TO_SHARE}
    title="제목"
    imageUrl="https://newyear.example/og.png"
    kakaoKey={kakaoKey}
  />
);

async function open(kakaoKey: string | null = null) {
  const { container } = render(actions(kakaoKey));
  await act(async () => undefined);
  const button = (name: string) => container.querySelector<HTMLElement>(`[data-ux-key="ux.newyear_screens.02.${name}"]`)!;
  const press = (name: string) =>
    act(async () => {
      fireEvent.click(button(name));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  const status = () => container.querySelector('[role="status"]')?.textContent;
  const buttons = () => [...container.querySelectorAll("button")].map((element) => element.textContent);
  return { buttons, main: () => button("share_kakao"), press, status };
}

const shared = () =>
  vi.mocked(trackEvent).mock.calls.filter(([name]) => name === "newyear_share").map(([, params]) => params);

describe("주 버튼의 길", () => {
  it("서버가 그린 첫 모습은 기기 기능과 상관없이 주소 복사다", () => {
    device("share", vi.fn());
    const html = renderToString(actions(KAKAO_TEST_JS_KEY));
    expect(html).toContain('data-share-method="copy"');
    expect(html).toContain(share.copyPrimary);
  });

  it("카카오가 준비되면 카카오톡으로 한 번 보낸다", async () => {
    const send = vi.fn();
    kakao(send);
    const screen = await open(KAKAO_TEST_JS_KEY);
    expect(screen.main().dataset.shareMethod).toBe("kakao");
    expect(screen.main().textContent).toBe(share.kakao);
    await screen.press("share_kakao");
    expect(send).toHaveBeenCalledTimes(1);
    expect(shared()).toEqual([{ kind: "tojeong", method: "kakao", lang: "ko" }]);
    expect(screen.status()).toBe(share.ready);
  });

  it("카카오가 던지면 공유 창으로 가고 그것도 막히면 주소를 복사한다", async () => {
    kakao(() => {
      throw new Error("등록되지 않은 도메인");
    });
    const open_ = vi.fn().mockRejectedValue(new DOMException("막힘", "NotAllowedError"));
    device("share", open_);
    const writeText = clipboard();
    const screen = await open(KAKAO_TEST_JS_KEY);
    await screen.press("share_kakao");
    expect(open_).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledExactlyOnceWith(URL_TO_SHARE);
    expect(shared()).toEqual([{ kind: "tojeong", method: "copy", lang: "ko" }]);
  });

  it.each([
    ["공유 창을 닫으면", "AbortError"],
    ["공유 창이 열린 동안 또 누르면", "InvalidStateError"],
  ])("%s 아무 일도 하지 않는다", async (_name, errorName) => {
    device("share", vi.fn().mockRejectedValue(new DOMException("닫음", errorName)));
    const writeText = clipboard();
    const screen = await open();
    expect(screen.main().dataset.shareMethod).toBe("web_share");
    await screen.press("share_kakao");
    expect(writeText).not.toHaveBeenCalled();
    expect(shared()).toEqual([]);
    expect(screen.status()).toBe("");
  });
});

describe("주소 복사", () => {
  it("보내는 길이 주소 복사뿐이면 버튼이 하나다", async () => {
    expect((await open()).buttons()).toEqual([share.copyPrimary]);
  });

  it("카카오톡은 누를 때 받고 받지 못하면 주소를 복사하고 버튼을 하나로 줄인다", async () => {
    const writeText = clipboard();
    const script = () => document.head.querySelector('script[src*="kakao"]');
    const screen = await open(KAKAO_TEST_JS_KEY);
    expect(screen.buttons()).toEqual([share.kakao, share.copy]);
    expect(script()).toBeNull();
    await screen.press("share_kakao");
    expect(screen.main()).toHaveProperty("disabled", true);
    await act(async () => {
      script()!.dispatchEvent(new Event("error"));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(writeText).toHaveBeenCalledExactlyOnceWith(URL_TO_SHARE);
    expect([screen.buttons(), screen.status()]).toEqual([[share.copyPrimary], share.copied]);
    expect(shared()).toEqual([{ kind: "tojeong", method: "copy", lang: "ko" }]);
  });

  it.each(["share_kakao", "share_copy"])("공유 창이 막힌 기기에서 %s 이 주소를 한 번 복사하고 알린다", async (name) => {
    device("share", vi.fn().mockRejectedValue(new DOMException("막힘", "NotAllowedError")));
    const writeText = clipboard();
    const screen = await open();
    await screen.press(name);
    expect(writeText).toHaveBeenCalledExactlyOnceWith(URL_TO_SHARE);
    expect(screen.status()).toBe(share.copied);
  });

  it("복사하지 못하면 이벤트 없이 주소를 보인다", async () => {
    clipboard(async () => {
      throw new DOMException("막힘", "NotAllowedError");
    });
    const screen = await open();
    await screen.press("share_kakao");
    expect(screen.status()).toBe(`${share.copyFailed}${URL_TO_SHARE}`);
    expect(shared()).toEqual([]);
  });

  it("클립보드가 없는 기기에서도 주소를 보인다", async () => {
    const screen = await open();
    await screen.press("share_kakao");
    expect(screen.status()).toContain(URL_TO_SHARE);
  });
});

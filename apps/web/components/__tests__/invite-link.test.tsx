// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InviteLink } from "@/components/InviteLink";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/config";
import { friendBoardCopy, sendCopyOf } from "@/i18n/friend-board";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { fakeKakao, KAKAO_TEST_JS_KEY } from "@/test-support/kakao";

const script = () => document.querySelector('script[src*="kakao"]');

afterEach(() => {
  cleanup();
  script()?.remove();
  Reflect.deleteProperty(window, "Kakao");
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
});

const URL_OF = (method: string, path = "/invite/r-abc") =>
  `https://crossfate.app${path}?utm_source=${method}&utm_medium=share&utm_campaign=match`;

function draw(locale: SupportedLocale, { share, writeText = vi.fn(async () => undefined), kakaoKey = null }: { share?: unknown; writeText?: unknown; kakaoKey?: string | null }) {
  Object.defineProperty(navigator, "share", { configurable: true, value: share });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  const { ui } = getMessages(locale);
  const copy = friendBoardCopy(locale);
  render(
    <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
      <InviteLink readingId="r-abc" copy={sendCopyOf(copy)} image="/og/ko/home.jpg?v=1" kakaoKey={kakaoKey} />
    </I18nProvider>,
  );
  const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
  const status = () => screen.getByRole("status").textContent;
  return { ui, copy, press, status, writeText };
}

const SHARE_TEXT = "나랑 여행 가면 누가 제일 잘 맞을까요? 생년월일만 넣으면 궁합이 나와요.";

describe("초대 링크 보내기", () => {
  it("공유 창에는 받는 사람이 읽을 글과 표지 붙은 주소가 나간다", async () => {
    const share = vi.fn(async () => undefined);
    const { copy, press, writeText } = draw("ko", { share });
    await press(copy.send);
    expect(share).toHaveBeenCalledExactlyOnceWith({ text: SHARE_TEXT, url: URL_OF("native") });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("공유 창을 닫으면 복사로 넘어가지 않는다", async () => {
    const share = vi.fn(async () => Promise.reject(new DOMException("닫음", "AbortError")));
    const { copy, press, writeText, status } = draw("ko", { share });
    await press(copy.send);
    expect(writeText).not.toHaveBeenCalled();
    expect(status()).toBe("");
  });

  it("공유 창이 없으면 글과 주소를 함께 복사하고 대화방에 붙여 넣으라고 한다", async () => {
    const { copy, press, writeText, status } = draw("ko", {});
    await press(copy.send);
    expect(writeText).toHaveBeenCalledExactlyOnceWith(`${SHARE_TEXT}\n${URL_OF("copy")}`);
    expect(status()).toBe(copy.textCopied);
  });

  it("복사까지 막히면 글과 주소를 골라 복사할 수 있게 그대로 보인다", async () => {
    const { copy, press, status } = draw("ko", { writeText: () => Promise.reject(new Error("막힘")) });
    await press(copy.send);
    expect(status()).toBe(`${copy.copyFailed}${SHARE_TEXT}\n${URL_OF("copy")}`);
  });

  it("링크 복사에는 글 없이 주소만 담는다", async () => {
    const { copy, press, writeText, status } = draw("ko", { share: vi.fn() });
    await press("링크 복사");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(URL_OF("copy"));
    expect(status()).toBe(copy.linkCopied);
  });

  it("카카오 키가 있으면 눌렀을 때 카카오톡으로 글과 카드 그림을 보낸다", async () => {
    const share = vi.fn(async () => undefined);
    const { copy, press } = draw("ko", { share, kakaoKey: KAKAO_TEST_JS_KEY });
    expect(script()).toBeNull();
    await press(copy.send);
    const sendDefault = vi.fn();
    Object.assign(window, { Kakao: fakeKakao(sendDefault) });
    await act(async () => void script()!.dispatchEvent(new Event("load")));
    expect(sendDefault).toHaveBeenCalledExactlyOnceWith({
      objectType: "feed",
      content: {
        title: SHARE_TEXT,
        imageUrl: "https://crossfate.app/og/ko/home.jpg?v=1",
        link: { mobileWebUrl: URL_OF("kakao"), webUrl: URL_OF("kakao") },
      },
    });
    expect(share).not.toHaveBeenCalled();
  });

  it("카카오를 받지 못하면 공유 창으로 넘어간다", async () => {
    const share = vi.fn(async () => undefined);
    const { copy, press } = draw("ko", { share, kakaoKey: KAKAO_TEST_JS_KEY });
    await press(copy.send);
    await act(async () => void script()!.dispatchEvent(new Event("error")));
    expect(share).toHaveBeenCalledExactlyOnceWith({ text: SHARE_TEXT, url: URL_OF("native") });
  });

  it.each(SUPPORTED_LOCALES)("%s: 그 언어의 글과 주소를 보내고 단추 이름이 무엇을 복사하는지 말한다", async (locale) => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => undefined);
    const { ui, copy, press } = draw(locale, { share });
    await press(copy.send);
    const { text, url } = share.mock.calls[0]![0];
    expect(text).toBe(ui.inviteLink.shareText);
    expect(url).toBe(URL_OF("native", locale === "ko" ? undefined : `/${locale}/invite/r-abc`));
    if (locale !== "ko") expect(text).not.toMatch(/[가-힣]/);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    if (locale === "ja") expect(screen.getByRole("button", { name: "リンクをコピー" }).textContent).toBe("コピー");
  });
});

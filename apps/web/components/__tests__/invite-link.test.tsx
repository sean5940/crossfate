// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InviteLink } from "@/components/InviteLink";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function draw(locale: SupportedLocale) {
  const share = vi.fn<(data: ShareData) => Promise<void>>().mockResolvedValue(undefined);
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "share", { configurable: true, value: share });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  const { ui } = getMessages(locale);
  render(
    <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
      <InviteLink readingId="r-abc" />
    </I18nProvider>,
  );
  const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
  return { ui, share, writeText, press };
}

describe("초대 링크 보내기", () => {
  it("공유 창에는 받는 사람이 읽을 글과 표지 붙은 주소가 나간다", async () => {
    const { ui, share, press } = draw("ko");
    await press(ui.share.share);
    expect(share.mock.calls).toEqual([
      [
        {
          title: "교차운세 궁합",
          text: "나랑 궁합 볼래요? 생년월일만 넣으면 바로 나와요.",
          url: "https://crossfate.app/invite/r-abc?utm_source=native&utm_medium=share&utm_campaign=match",
        },
      ],
    ]);
  });

  it("복사에는 글 없이 주소만 담는다", async () => {
    const { ui, writeText, press } = draw("ko");
    await press(ui.inviteLink.copy);
    expect(writeText.mock.calls).toEqual([["https://crossfate.app/invite/r-abc?utm_source=copy&utm_medium=share&utm_campaign=match"]]);
  });

  it.each(SUPPORTED_LOCALES)("%s: 보내는 사람에게 하는 상자 설명을 내보내지 않는다", async (locale) => {
    const { ui, share, press } = draw(locale);
    await press(ui.share.share);
    const { text } = share.mock.calls[0]![0];
    expect(text).toBe(ui.inviteLink.shareText);
    expect(text).not.toBe(ui.inviteLink.body);
    if (locale !== "ko") expect(text).not.toMatch(/[가-힣]/);
  });
});

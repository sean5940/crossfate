// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 궁합 보내기 상자가 보내는 주소와 브라우저에 따라 그리는 버튼을 본다.
 * 대체하는 것은 브라우저 공유 수단(클립보드·`navigator.share`·카카오 SDK)이고 시험마다 한두 개만 놓는다.
 * 이벤트 이름·매개변수·누름과 공유 호출의 차례는 인수 시험 TC-epic-20261104-042 가 GA4 대역으로 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { MatchShareBox, matchShareUrl } from "@/components/ShareBar";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { tagShareUrl } from "@/lib/traffic/share-tag";

const MATCH_PATH = "/match/m-abc";

/** `target[name]` 을 시험 동안만 바꾼다. 원래 자기 속성이 없었으면 되돌릴 때 지운다. */
const restores: (() => void)[] = [];
function override(target: object, name: string, value: unknown): void {
  const previous = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { configurable: true, writable: true, value });
  restores.push(() => {
    if (previous === undefined) delete (target as Record<string, unknown>)[name];
    else Object.defineProperty(target, name, previous);
  });
}

afterEach(() => {
  cleanup();
  for (const restore of restores.splice(0).reverse()) restore();
});

function renderBox(kakaoKey: string | null = null): void {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <MatchShareBox state="locked" url={MATCH_PATH} title="상대에게 이 궁합 보내기" kakaoKey={kakaoKey} />
    </I18nProvider>,
  );
}

it("한국어 궁합 주소는 origin 바로 뒤에 접두어 없는 궁합 경로를 붙이고 영어는 /en 을 붙인다", () => {
  expect(matchShareUrl("https://crossfate.app", "ko", "m-abc")).toBe("https://crossfate.app/match/m-abc");
  expect(matchShareUrl("https://crossfate.app", "en", "m-abc")).toBe("https://crossfate.app/en/match/m-abc");
});

it("링크 복사를 누르면 지금 주소의 origin 을 붙인 궁합 주소를 클립보드에 쓴다", async () => {
  const writeText = vi.fn(async (text: string) => {
    void text;
  });
  override(navigator, "clipboard", { writeText });
  renderBox();

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "링크 복사" }));
  });

  expect(writeText.mock.calls).toEqual([[tagShareUrl("https://crossfate.app/match/m-abc", "copy")]]);
});

it("카카오 키가 없으면 SDK 가 있어도 카카오톡 버튼이 없다", async () => {
  override(window, "Kakao", { isInitialized: () => true, init: vi.fn(), Share: { sendDefault: vi.fn() } });
  renderBox();
  await act(async () => {});
  expect(screen.queryByRole("button", { name: "카카오톡으로 보내기" })).toBeNull();
});

it("키가 있고 SDK 가 준비되면 카카오톡 버튼을 누를 때 표지 없는 궁합 주소로 feed 공유를 부른다", async () => {
  const sendDefault = vi.fn();
  const init = vi.fn();
  override(window, "Kakao", { isInitialized: () => false, init, Share: { sendDefault } });
  renderBox("k-test");

  const button = await screen.findByRole("button", { name: "카카오톡으로 보내기" });
  fireEvent.click(button);

  expect(init.mock.calls).toEqual([["k-test"]]);
  expect(sendDefault).toHaveBeenCalledTimes(1);
  const url = "https://crossfate.app/match/m-abc";
  expect(sendDefault.mock.calls[0]?.[0]).toEqual({
    objectType: "feed",
    content: {
      title: "상대에게 이 궁합 보내기",
      imageUrl: `${url}/opengraph-image`,
      link: { mobileWebUrl: url, webUrl: url },
    },
  });
});

it("기기 공유가 없는 브라우저에는 다른 앱으로 보내기 버튼이 없다", () => {
  override(navigator, "share", undefined);
  renderBox();
  expect(screen.queryByRole("button", { name: "다른 앱으로 보내기" })).toBeNull();
});

it("기기 공유가 있는 브라우저에서 다른 앱으로 보내기를 누르면 궁합 주소로 기기 공유를 부른다", async () => {
  const share = vi.fn(async (data: ShareData) => {
    void data;
  });
  override(navigator, "share", share);
  renderBox();

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "다른 앱으로 보내기" }));
  });

  expect(share.mock.calls.map(([data]) => data.url)).toEqual([tagShareUrl("https://crossfate.app/match/m-abc", "native")]);
});

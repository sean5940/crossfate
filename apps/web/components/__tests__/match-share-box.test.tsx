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

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { recipientCopy } from "@/components/recipient/copy";
import { MatchShareBox, matchShareUrl } from "@/components/ShareBar";
import { I18nProvider } from "@/i18n/client";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/config";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { tagShareUrl } from "@/lib/traffic/share-tag";

const sale = vi.hoisted(() => ({ freeOpen: true }));
vi.mock("@/server/paid-sale/free-open", () => ({ isFreeOpen: () => sale.freeOpen }));

const MATCH_PATH = "/match/m-abc";
const FREE_NOTICE_SELECTOR = '[data-ux-key="ux.epic_20261220_i2.03.free_notice"]';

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
  sale.freeOpen = true;
  for (const restore of restores.splice(0).reverse()) restore();
});

function renderBox(): void {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <MatchShareBox state="locked" url={MATCH_PATH} title="상대에게 이 궁합 보내기" />
    </I18nProvider>,
  );
}

/** 연 궁합 화면처럼 안내 글을 넘겨 그린다. */
function renderUnlocked(locale: SupportedLocale): HTMLElement {
  const { ui } = getMessages(locale);
  return render(
    <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
      <MatchShareBox state="unlocked" url={MATCH_PATH} title={ui.share.match.title} note={ui.share.match.note} />
    </I18nProvider>,
  ).container;
}

it("무료 열기면 연 궁합의 결제 안내 자리에 무료 안내 한 줄만 그린다", () => {
  const box = renderUnlocked("ko");
  expect(box.querySelector(FREE_NOTICE_SELECTOR)?.outerHTML).toBe(
    `<p data-ux-key="ux.epic_20261220_i2.03.free_notice" class="${KR_LABEL} mt-1">생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.</p>`,
  );
  expect(box.querySelectorAll("p")).toHaveLength(1);
  expect(box.textContent).not.toContain("결제");
});

it("무료 열기가 꺼지면 옛 결제 안내를 그대로 그리고 무료 안내 Key 는 없다", () => {
  sale.freeOpen = false;
  const box = renderUnlocked("ko");
  expect(box.querySelector("p")?.textContent).toBe(getMessages("ko").ui.share.match.note);
  expect(box.querySelector(FREE_NOTICE_SELECTOR)).toBeNull();
});

it.each(SUPPORTED_LOCALES)("무료 열기면 %s 화면에도 옛 결제 안내가 남지 않는다", (locale) => {
  const { match } = getMessages(locale).ui.share;
  const box = renderUnlocked(locale);
  expect(match.freeNote.trim()).not.toBe("");
  expect(box.querySelector(FREE_NOTICE_SELECTOR)?.textContent).toBe(match.freeNote);
  expect(box.textContent).not.toContain(match.note);
});

it.each(SUPPORTED_LOCALES)("%s: 돌려보내라는 안내는 무료 안내 자리에만 들어가고 파는 판의 결제 안내를 바꾸지 않는다", (locale) => {
  const { ui } = getMessages(locale);
  const { sendBackNote } = recipientCopy(locale);
  const draw = () =>
    render(
      <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
        <MatchShareBox state="unlocked" url={MATCH_PATH} title="제목" note={ui.share.match.note} freeNote={sendBackNote} />
      </I18nProvider>,
    ).container;

  const free = draw();
  expect(free.querySelector(FREE_NOTICE_SELECTOR)?.textContent).toBe(sendBackNote);
  expect(free.querySelectorAll("p")).toHaveLength(1);
  // 무료 안내 자리의 글이라 값이나 결제를 말하지 않는다.
  expect(sendBackNote).not.toMatch(/[₩$\d]|결제|\bpay|\bbuy/i);

  sale.freeOpen = false;
  const sold = draw();
  expect(sold.querySelector("p")?.textContent).toBe(ui.share.match.note);
  expect(sold.textContent).not.toContain(sendBackNote);
});

it("잠긴 궁합처럼 안내 글을 넘기지 않으면 무료 안내도 그리지 않는다", () => {
  renderBox();
  expect(document.querySelector(FREE_NOTICE_SELECTOR)).toBeNull();
});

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

it("카카오 SDK 가 없는 브라우저에는 카카오톡 버튼이 없다", () => {
  renderBox();
  expect(screen.queryByRole("button", { name: "카카오톡으로 보내기" })).toBeNull();
});

it("카카오 SDK 가 있는 브라우저에서 카카오톡 버튼을 누르면 궁합 주소로 스크랩 공유를 부른다", () => {
  const sendScrap = vi.fn();
  override(window, "Kakao", { Share: { sendScrap } });
  renderBox();

  fireEvent.click(screen.getByRole("button", { name: "카카오톡으로 보내기" }));

  expect(sendScrap.mock.calls).toEqual([[{ requestUrl: tagShareUrl("https://crossfate.app/match/m-abc", "kakao") }]]);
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

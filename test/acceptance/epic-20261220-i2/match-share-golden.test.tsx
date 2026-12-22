// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */
/**
 * 무료 열기에서 궁합 공유 상자의 골든 시험(TC-019)이다.
 * 골든은 이 증분 시작 때 상자 렌더에서 결제 안내 `<p>` 한 줄만 무료 안내로 손으로 바꾼 것이다. `vitest -u` 로 다시 뽑지 않는다.
 * 읽기 쉽게 태그 사이에서 줄을 나눠 견준다. 카카오톡·다른 앱 버튼까지 그리도록 두 공유 수단의 대역을 둔다.
 */
import { existsSync } from "node:fs";

import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { MatchShareBox } from "@/components/ShareBar";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { isFreeOpen } from "@/server/paid-sale/free-open";

// 저장소 루트에서는 react 가 풀리지 않아 앱 자리의 React 를 넘겨주는 앞 에픽 도우미를 쓴다.
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { FREE_NOTICE, PRICE, termsIn } from "./support/expected";

// jsdom 의 import.meta.url 은 http 주소라 저장소 루트 기준 경로를 쓴다.
const GOLDEN = `${process.cwd()}/test/acceptance/epic-20261220-i2/__golden__/match-share-box.free.html`;

/** `target[name]` 을 시험 동안만 바꾼다. */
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

it("TC-epic-20261220-i2-019 궁합 공유 상자 골든이 무료 안내 한 줄만 바뀌었다", async () => {
  expect(isFreeOpen(), "전제가 깨졌다: 무료 열기가 꺼져 있다").toBe(true);
  expect(existsSync(GOLDEN), "골든 파일이 없다").toBe(true);
  override(window, "Kakao", { Share: { sendScrap: () => undefined } });
  override(navigator, "share", async () => undefined);

  const { ui } = getMessages("ko");
  const { container } = render(
    <I18nProvider locale="ko" messages={pickClientMessages(ui)}>
      <MatchShareBox state="unlocked" url="/match/m-abc" title={ui.share.match.title} note={ui.share.match.note} />
    </I18nProvider>,
  );

  // 파일 스냅샷 불일치는 AssertionError 가 아니라 Error 로 던져져서 글 단언을 먼저 둔다.
  const text = container.textContent ?? "";
  expect(termsIn(text, ["결제", "구매"])).toEqual([]);
  expect(PRICE.test(text), "가격 꼴").toBe(false);
  expect(text.split(FREE_NOTICE).length - 1, "무료 안내 횟수").toBe(1);
  await expect(`${container.innerHTML.replaceAll("><", ">\n<")}\n`).toMatchFileSnapshot(GOLDEN);
});

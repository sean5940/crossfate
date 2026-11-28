// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 불러오는 중 표시 머리 칸이 화면 로캘의 서비스 이름 줄 하나를 불러오는 중 Key 로 그리는지 본다.
 * 로캘은 `[locale]` 레이아웃이 감싼 `I18nProvider` 에서 먼저 읽으므로 시험도 같은 제공자로 감싼다.
 * 제공자 밖 갈래는 `next/navigation` 의 `useParams` 를 대체해 본다.
 */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

import { getResultServiceName } from "@/components/result-layout/messages";
import { ResultLoadingFrameHeader } from "@/components/result-layout/ResultLoadingFrameHeader";
import { LOADING_SERVICE_NAME_LINE_UX_KEY } from "@/components/result-layout/ux-key-2";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

const nav = vi.hoisted(() => ({ params: null as { locale?: unknown } | null }));
vi.mock("next/navigation", () => ({ useParams: () => nav.params }));

function lines(locale: "ko" | "en"): { key: string | null; text: string | null; tag: string }[] {
  const html = renderToStaticMarkup(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      <ResultLoadingFrameHeader />
    </I18nProvider>,
  );
  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, "text/html");
  return Array.from(doc.getElementById("root")?.children ?? []).map((element) => ({
    key: element.getAttribute("data-ux-key"),
    text: element.textContent,
    tag: element.tagName,
  }));
}

it.each(["ko", "en"] as const)("화면 로캘이 %s 이면 그 판의 서비스 이름 줄 p 하나만 불러오는 중 Key 로 나온다", (locale) => {
  expect(lines(locale)).toEqual([{ key: LOADING_SERVICE_NAME_LINE_UX_KEY, text: getResultServiceName(locale), tag: "P" }]);
});

it("두 판의 이름이 서로 다르다(로캘을 실제로 읽는다)", () => {
  expect(lines("ko")[0]?.text).not.toBe(lines("en")[0]?.text);
});

it.each([
  [{ locale: "en" }, "en"],
  [null, "ko"],
] as const)("제공자 밖이면 던지지 않고 주소 로캘(%o)의 이름을 쓴다", (params, locale) => {
  nav.params = params;
  const html = renderToStaticMarkup(<ResultLoadingFrameHeader />);
  const line = new DOMParser().parseFromString(html, "text/html").querySelector(`[data-ux-key="${LOADING_SERVICE_NAME_LINE_UX_KEY}"]`);
  expect(line?.textContent).toBe(getResultServiceName(locale));
});

// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 불러오는 중 표시 머리 칸이 주소 로캘의 서비스 이름 줄 하나를 불러오는 중 Key 로 그리는지 본다.
 * 로캘은 `useParams()` 에서 읽으므로 `next/navigation` 을 대체한다.
 */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

import { getResultServiceName } from "@/components/result-layout/messages";
import { ResultLoadingFrameHeader } from "@/components/result-layout/ResultLoadingFrameHeader";
import { LOADING_SERVICE_NAME_LINE_UX_KEY } from "@/components/result-layout/ux-key-2";

const nav = vi.hoisted(() => ({ params: null as { locale?: unknown } | null }));
vi.mock("next/navigation", () => ({ useParams: () => nav.params }));

function lines(): { key: string | null; text: string | null; tag: string }[] {
  const doc = new DOMParser().parseFromString(`<div id="root">${renderToStaticMarkup(<ResultLoadingFrameHeader />)}</div>`, "text/html");
  return Array.from(doc.getElementById("root")?.children ?? []).map((element) => ({
    key: element.getAttribute("data-ux-key"),
    text: element.textContent,
    tag: element.tagName,
  }));
}

it.each([
  ["ko", "ko"],
  ["en", "en"],
] as const)("주소 로캘이 %s 이면 그 판의 서비스 이름 줄 p 하나만 불러오는 중 Key 로 나온다", (param, locale) => {
  nav.params = { locale: param };
  expect(lines()).toEqual([{ key: LOADING_SERVICE_NAME_LINE_UX_KEY, text: getResultServiceName(locale), tag: "P" }]);
});

it("useParams 가 null 이면 던지지 않고 한국어 이름이다", () => {
  nav.params = null;
  expect(lines()).toEqual([{ key: LOADING_SERVICE_NAME_LINE_UX_KEY, text: "교차운세", tag: "P" }]);
});

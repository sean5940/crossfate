// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * type-intro-pages-32 인수 테스트(jsdom 환경)가 기대는 시험 환경이 이 저장소에서 서는지만 봐요.
 * TC 단언은 넣지 않아요. TC 단언은 task1-events·task1-prior-events 시험 파일에 있어요.
 * 보는 것: gtag 대역이 이벤트를 잡고, 유형 페이지를 서버 렌더 문자열로 만들어 jsdom 으로 읽고,
 * 동의 문맥 렌더 도우미와 이동 기록기가 import 되어 돌아요.
 * 이 파일은 node 쪽 env 시험이 자식 vitest 로 돌리는 대상이기도 해서 자식을 다시 띄우지 않아요.
 */

import { cleanup } from "@testing-library/react";
import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { TYPE_NAMES, TYPE_SLUGS } from "../../../integration_test/acceptance/type-intro-pages-32/support/constants";
import { React, ReactDOMServer } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installLocationRecorder, resetLocationRecorder } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { renderWithConsent } from "../epic-20261102/support/consent-render";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  cleanup();
  resetLocationRecorder();
  resetAnalyticsForTest();
});

describe("env: gtag 대역", () => {
  it("env: 동의한 상태로 gtag 대역을 놓고 home_view 를 보내면 event 호출이 한 건 잡힌다", () => {
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST1234", callbackDelayMs: 0 });
    try {
      trackEvent("home_view", { layout: "dashboard" });

      expect(probe.calls.filter((call) => call.command === "event" && call.name === "home_view")).toHaveLength(1);
    } finally {
      probe.restore();
    }
  });
});

describe("env: 유형 페이지 서버 렌더", () => {
  it("env: 한국어 유형 페이지를 renderToStaticMarkup 으로 만들고 JSDOM 으로 읽으면 h1 이 그 유형 이름이다", async () => {
    const { I18nProvider } = await import("@/i18n/client");
    const { getMessages, pickClientMessages } = await import("@/i18n/messages");
    const page = (await import("@/app/[locale]/type/[slug]/page")) as {
      default: (props: { params: Promise<{ locale: string; slug: string }> }) => Promise<ReactElement>;
    };
    const element = await page.default({ params: Promise.resolve({ locale: "ko", slug: TYPE_SLUGS.ko[0] ?? "" }) });

    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(I18nProvider, { locale: "ko", messages: pickClientMessages(getMessages("ko").ui) }, element),
    );

    const dom = new JSDOM(html);
    expect(dom.window.document.querySelector("h1")?.textContent).toBe(TYPE_NAMES.ko[0]);
    dom.window.close();
  });
});

describe("env: 동의 문맥 렌더와 이동 기록", () => {
  it("env: 동의 문맥으로 그린 링크를 확인하고 location.assign 을 부르면 이동 기록기가 그 주소를 남긴다", () => {
    const recorder = installLocationRecorder();
    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    globalThis.location.assign("/birth");

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
    expect(recorder.assign).toEqual(["/birth"]);
  });
});

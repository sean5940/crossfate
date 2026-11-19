/**
 * node 시험이 페이지 진입점을 부르고 그 요소를 HTML 로 읽는 도우미다(앞 증분 계획 1절 「결과 화면 렌더」·「기본 export 진입점」).
 * HTML 은 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key]` 로 찾는다(`renderHtml`).
 * 진입점이 던지면 값으로 받아 단언 실패로 멈춘다. 종류(`found`·`not_found`)를 단언하는 일은 부른 쪽이 한다.
 * 기본 export 처럼 deps 를 받지 않는 진입점은 시험 세계를 `holder` 에 넣고 `Date` 만 가짜로 옮겨 부른다.
 */

import { expect, vi } from "vitest";

import type { ReactElement } from "react";

import { React, ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { renderHtml, type RenderedHtml } from "../../omikuji-draw-i3/support/html";

import { expectOk, outcomeOf, pd, type Outcome } from "./helpers";
import { holder } from "./modules";
import type { OmikujiTestWorld } from "./world";

export { renderHtml, type RenderedHtml };

export interface ResultParams {
  day: string;
  n: string;
}

/** 결과 화면 진입점(`resolveOmikujiResultPage`)을 불러 판정 결과를 낸다. 던지면 단언 실패로 멈춘다. */
export async function resolveResult(world: OmikujiTestWorld, token: string | null, params: ResultParams, label: string) {
  const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
  const out = await outcomeOf(() => page.resolveOmikujiResultPage(params, pd(world, token)));
  expect(out.kind, `${label} 결과 화면 진입점 호출 결과`).toBe("value");
  return out.kind === "value" ? out.value : null;
}

/** 결과 화면 진입점이 `found` 를 낸다고 단언하고 그 요소를 HTML 로 읽는다. */
export async function renderFound(world: OmikujiTestWorld, token: string | null, params: ResultParams, label: string): Promise<RenderedHtml> {
  const resolved = await resolveResult(world, token, params, label);
  expect(resolved?.kind, `${label} 판정 종류`).toBe("found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `${label} 요소`);
  return renderHtml(element);
}

/** 결과 화면 진입점이 `not_found` 를 낸다고 단언하고 그 요소를 HTML 로 읽는다. */
export async function renderNotFound(world: OmikujiTestWorld, token: string | null, params: ResultParams, label: string): Promise<RenderedHtml> {
  const resolved = await resolveResult(world, token, params, label);
  expect(resolved?.kind, `${label} 판정 종류`).toBe("not_found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `${label} 요소`);
  return renderHtml(element);
}

/** 결과 라우트 기본 export 를 그 토큰·언어로 부른다. 시계를 받지 않으므로 `Date` 만 `now` 로 옮긴다. */
export async function callResultDefault(world: OmikujiTestWorld, token: string | null, params: ResultParams & { locale: string }, now: string): Promise<Outcome<unknown>> {
  holder.world = world;
  holder.token = token;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(now));
  try {
    const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
    return await outcomeOf(() => page.default({ params: Promise.resolve(params) }));
  } finally {
    vi.useRealTimers();
  }
}

/** 이미 문자열인 HTML 을 `[data-ux-key]` 로 찾을 수 있는 꼴로 읽는다. */
export function renderHtmlFromText(html: string): RenderedHtml {
  return renderHtml(React.createElement("div", { dangerouslySetInnerHTML: { __html: html } }));
}

/** 뽑기 화면 기본 export(`/omikuji`)를 그 토큰으로 그려 HTML 로 읽는다. 시각은 `now` 에 맞춘다. 던지면 단언 실패로 멈춘다. */
export async function renderDrawPage(world: OmikujiTestWorld, token: string, now: string, label: string): Promise<RenderedHtml> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(now));
  holder.world = world;
  holder.token = token;
  try {
    const html = await expectOk(async () => {
      const page = (await import("@/app/[locale]/omikuji/page")) as { default: (props: { params: Promise<unknown> }) => Promise<ReactElement> };
      const element = await page.default({ params: Promise.resolve({ locale: "ko" }) });
      const { I18nProvider } = await import("@/i18n/client");
      const { getMessages, pickClientMessages } = await import("@/i18n/messages");
      const wrapped = React.createElement(I18nProvider, { locale: "ko" as never, messages: pickClientMessages(getMessages("ko").ui) }, element);
      const stream = await ReactDOMServer.renderToReadableStream(wrapped);
      await stream.allReady;
      return new Response(stream).text();
    }, label);
    return renderHtmlFromText(html);
  } finally {
    vi.useRealTimers();
  }
}

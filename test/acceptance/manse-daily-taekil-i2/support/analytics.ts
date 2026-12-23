/**
 * 동의를 받은 문맥을 만들고 이 에픽의 이벤트를 센다.
 * 동의는 다른 쪽에서 미리 받는다. 그래야 보려는 화면의 첫 이벤트를 빠뜨리거나 두 번 세지 않는다.
 */
import type { Browser } from "playwright";
import { expect } from "vitest";

import { answerConsent, eventsNamed, GA_HOSTS, ownParams, sleep, visit } from "../../epic-20261220/support/kit";
import { openContext, type Opened, type OpenOptions } from "./screen";

export type Choice = "accept" | "reject";

export const EVENT_NAMES = [
  "date_tool_open",
  "date_tool_result",
  "taekil_reason_view",
  "taekil_reason_open",
  "date_tool_entry_view",
  "date_tool_entry_click",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** 안내 글 목록에서 동의를 고른 문맥이다. 이 쪽에는 이 에픽의 입구도 화면도 없다. */
export async function openWithConsent(
  browser: Browser,
  baseUrl: string,
  choice: Choice,
  opts: OpenOptions = {},
): Promise<Opened> {
  const opened = await openContext(browser, baseUrl, opts);
  await visit(opened.page, `${baseUrl}/guides`);
  expect(await answerConsent(opened.page, choice), `동의 배너에서 ${choice} 를 고른다`).toBe(true);
  await sleep(1000);
  // 기록 장치가 살아 있는지 먼저 본다. 장치가 죽으면 「이벤트 0건」 단언이 거짓으로 통과한다.
  if (choice === "accept") expect(opened.gtag.length, "동의한 뒤 모인 gtag 호출").toBeGreaterThan(0);
  return opened;
}

/** 지금까지 나간 이벤트의 매개변수다. gtag 가 스스로 붙이는 키는 뺀다. */
export function sent(opened: Opened, name: EventName | "home_card_click"): Record<string, unknown>[] {
  return eventsNamed(opened.gtag, name).map(ownParams);
}

/** `count` 건이 모이기를 기다린 뒤 1초 더 지켜본 값이다. 늦게 나가는 중복도 센다. */
export async function settledSent(opened: Opened, name: EventName, count = 1): Promise<Record<string, unknown>[]> {
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline && sent(opened, name).length < count) await sleep(100);
  await sleep(1000);
  return sent(opened, name);
}

/** 거절한 문맥에서 이 에픽의 이벤트와 GA 요청이 하나도 없는지 단언한다. */
export async function expectNothingSent(opened: Opened, label: string): Promise<void> {
  await sleep(1000);
  const events = EVENT_NAMES.flatMap((name) => sent(opened, name).map(() => name));
  expect(events, `${label}: 거절했는데 나간 이벤트`).toEqual([]);
  const collected = opened.requests.map((request) => request.url).filter((url) => GA_HOSTS.test(url));
  expect(collected, `${label}: 거절했는데 나간 GA 요청`).toEqual([]);
}

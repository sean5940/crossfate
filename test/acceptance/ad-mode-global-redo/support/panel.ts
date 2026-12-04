/**
 * ad-mode-global-redo 위젯 인수 시험의 렌더·기다리기·정리 도우미다 (테스트 계획 1절 「패널 렌더」·「상태 기다리기」).
 *
 * 공통 머리에는 렌더와 정리만 둔다. 상수·도우미 성질 대조는 각 TC 가 자기 안에서 한다(TASK-0d N절 머리 단언 규칙).
 * 시험 파일은 `afterEach` 에서 `resetRedoWorld()` 를 부른다. 광고 동의 쿠키는 파일 안 시험끼리 나누므로 여기서 지운다.
 */

import { render } from "@testing-library/react";
import { expect, vi } from "vitest";

import { getAdUnlockMessages } from "@/components/ad-unlock/messages";
import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import { RewardUnlockPanel } from "@/components/ad-unlock/RewardUnlockPanel";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { AD_REWARDED_UNIT_PATH_ENV } from "@/server/ad-unlock/mode";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { adModeEnv, resetAdConsentForTest, seedAdConsentForTest } from "@/test-support/ad-unlock";

import { T0 } from "../../ad-open-global/support/constants";
import { fakeAdServer, type AdServerMode, type FakeAdServer } from "../../ad-open-global/support/fake-server";
import { allByKey, flush, one, React, resetAdWorld } from "../../ad-open-global/support/helpers";
import { seedSubject } from "../../ad-open-global/support/subjects";
import { AD_CONSENT_NAME, type Screen } from "./constants";

export type Locale = "ko" | "en";

export interface PanelOptions {
  product?: PremiumProduct;
  locale?: Locale;
  driver?: RewardedAdDriver;
  consent?: "granted" | "denied" | null;
  /** 가짜 서버 모드다. 렌더 전에 넣는다. */
  serverMode?: AdServerMode;
}

export interface PanelView {
  container: HTMLElement;
  server: FakeAdServer;
  store: ReturnType<typeof createMemoryAdUnlockStore>;
  subjectId: string;
  unmount(): void;
}

/** 상품별 결제 화면 주소다. */
export function detailHrefOf(locale: Locale, product: PremiumProduct, id: string): string {
  const head = locale === "ko" ? "" : `/${locale}`;
  return `${head}/${product === "luck-deep" ? "result" : "match"}/${id}/checkout`;
}

/** 시험 광고 단위 경로다(`adModeEnv('ad')` 의 단위 경로 값). */
export function unitPathOf(): string {
  return adModeEnv("ad")[AD_REWARDED_UNIT_PATH_ENV] ?? "";
}

/**
 * 광고 동의 쿠키를 심은 뒤 `fakeAdServer`(메모리 저장소, 시계 T0)를 놓고 `RewardUnlockPanel` 을 렌더한다.
 * 광고 동의를 넘기지 않으면 `'granted'` 다. ADR-0062 2.2 뒤에는 null 이 no_consent 라서 광고 준비를 기대하는 단계의 기본값을 바꿨다
 * (ad-open-global-i2-redo 테스트 계획 5절). `'denied'`·`null` 을 밝혀 넘기면 그 값을 그대로 심는다.
 * en 이면 서버 처리기가 en 요청을 받게 `ENABLED_LOCALES` 를 이 시험 안에서만 켠다(앞 에픽 TC-009 (4) 와 같은 방식).
 */
export function panel(screen: Screen, options: PanelOptions = {}): PanelView {
  const product = options.product ?? "luck-deep";
  const locale = options.locale ?? "ko";
  seedAdConsentForTest(options.consent === undefined ? "granted" : options.consent);
  if (locale === "en") vi.stubEnv("ENABLED_LOCALES", "ko,en");
  const subjectId = seedSubject({ product, locale });
  const store = createMemoryAdUnlockStore();
  const server = fakeAdServer({ store, clock: { now: () => new Date(T0) } });
  if (options.serverMode !== undefined) server.mode = options.serverMode;
  const props = {
    screen,
    product,
    subjectId,
    locale,
    unitPath: unitPathOf(),
    messages: getAdUnlockMessages(locale),
    detailHref: detailHrefOf(locale, product, subjectId),
    ...(options.driver === undefined ? {} : { driver: options.driver }),
  };
  const view = render(React.createElement(RewardUnlockPanel, props));
  return { container: view.container, server, store, subjectId, unmount: view.unmount };
}

/** 조건이 참이 될 때까지 비동기 갱신을 몇 바퀴 돌린다. 고정 시간으로 기다리지 않는다. 끝내 거짓이어도 던지지 않는다. */
export async function waitUntil(condition: () => boolean, rounds = 40): Promise<void> {
  for (let i = 0; i < rounds; i += 1) {
    if (condition()) return;
    await flush(2);
  }
}

/** `key` 요소가 나타날 때까지 기다린 뒤 정확히 하나라고 단언한다. 끝내 없으면 assertion 으로 멈춘다. */
export async function waitForKey(root: ParentNode, key: string, label: string): Promise<Element> {
  await waitUntil(() => allByKey(root, key).length > 0);
  return one(root, key, label);
}

/** `key` 요소 수다. */
export function count(root: ParentNode, key: string): number {
  return allByKey(root, key).length;
}

/** `button` 요소인지 단언한다. */
export function expectButton(el: Element, label: string): void {
  expect(el.tagName, `${label} 요소`).toBe("BUTTON");
}

/** GPT script 요소 수다. */
export function gptScripts(src: string): number {
  return document.querySelectorAll(`script[src="${src}"]`).length;
}

/** 광고 동의 쿠키를 지운다. */
export function clearAdConsentCookie(): void {
  document.cookie = `${AD_CONSENT_NAME}=; Path=/; Max-Age=0`;
}

/** 앞 에픽 대역을 모두 걷고 광고 동의 상태·쿠키와 바꾼 환경 값을 되돌린다. 페이지 보기 사이와 `afterEach` 에서 부른다. */
export function resetRedoWorld(): void {
  resetAdWorld();
  resetAdConsentForTest();
  clearAdConsentCookie();
  vi.unstubAllEnvs();
}

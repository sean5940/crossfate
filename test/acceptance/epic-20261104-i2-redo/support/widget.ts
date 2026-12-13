/**
 * epic-20261104-i2-redo widget TC(001·002·003·004·006·009)가 함께 쓰는 렌더·대기·문맥 도움이다.
 *
 * - Key 상수: 테스트 계획 1절 「Key 상수」 그대로다. 앞 에픽 Key 는 글자 그대로 둔다.
 * - 화면: 잠긴 궁합·연 궁합은 `lockedMatchPageElement`, 결과는 `resultPageElement` 를 결과를 만든 브라우저 문맥으로 그린다.
 * - 카카오 문맥: `captureOutgoingShares(window, { kakao })` 와 `withKakaoKeyForTest(null)` 을 묶는다. 머리 단언은 TC 몸체가 `kakaoJsKey()` 로 한다.
 * - 「있다」 는 `waitFor` 안의 `expect` 로 기다린다. 못 찾으면 `AssertionError` 로 끝나게 하려는 것이다(`findBy…` 는 다른 오류를 던진다).
 * - 시험 파일이 머리에 `vi.mock` 줄을 직접 둔다(호이스팅 때문에 이 모듈이 대신 걸 수 없다). 목록은 앞 에픽 `task5-match-share.test.tsx` 와 같다.
 * 이 모듈은 apps/web 서버 모듈을 정적 import 하지 않는다. 시험 파일의 모듈 대체보다 먼저 읽히면 안 되기 때문이다.
 */

import { act, render, waitFor } from "@testing-library/react";
import { expect } from "vitest";

import { describeError, settle } from "../../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { useCreatorBrowser, useSalesOpenKo } from "../../../../integration_test/acceptance/epic-20261104/support/context";
import { createLockedMatch, seedOpenedMatch } from "../../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

/** 궁합 카카오 버튼 Key 다. */
export const KAKAO_MATCH = "ux.epic_20261104.07.share_kakao";
/** 결과 카카오 버튼 Key 다. */
export const KAKAO_RESULT = "ux.epic_20261104_i2_redo.02.share_kakao";
/** 초대 저장 실패 알림 Key 다. */
export const SUBMIT_ERROR = "ux.epic_20261104_i2_redo.03.submit_error";

export const MATCH_BOX = "ux.epic_20261104.07.share_box";
export const MATCH_COPY = "ux.epic_20261104.07.share_copy";
export const MATCH_NATIVE = "ux.epic_20261104.07.share_native";
export const MATCH_SHARE_URL = "ux.epic_20261115_2.02.share_url";
export const RESULT_BOX = "ux.epic_20261115_2.01.share_box";
export const RESULT_SHARE = "ux.epic_20261115_2.01.share_button";
export const RESULT_COPY = "ux.epic_20261115_2.01.copy_button";
export const INVITE_FORM = "ux.epic_20261104.06.invite_form";
export const BIRTH_FIELD = "ux.epic_20261104.06.birth_field";
export const SUBMIT_BUTTON = "ux.epic_20261104.06.submit_button";

/** 생년월일 노출 검사 문자열이다(테스트 계획 1절). */
export const BIRTH_LEAK_STRINGS = ["1990-05-17", "19900517", "1985-11-03", "19851103", "08:30", "별빛테스트"] as const;

/** 대상 값을 JSON 글로 바꿔 그 안에 든 노출 검사 문자열을 낸다. */
export function birthLeaks(value: unknown): string[] {
  const text = JSON.stringify(value) ?? "";
  return BIRTH_LEAK_STRINGS.filter((needle) => text.includes(needle));
}

const OPENED_AT = new Date("2026-11-10T00:00:00.000Z");

export function byKey(root: ParentNode, key: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

export function allByKey(root: ParentNode, key: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-ux-key="${key}"]`));
}

/** 요소가 있다고 단언하고 돌려준다. */
export function must<T>(value: T | null | undefined, what: string): T {
  expect(value ?? null, what).not.toBeNull();
  return value as T;
}

/** 버튼의 접근 이름이다. `aria-label` 이 있으면 그것이고 없으면 글자의 공백을 접은 것이다. */
export function accessibleName(element: Element): string {
  return element.getAttribute("aria-label") ?? (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** 상자 안의 버튼(`button` 과 `role="button"`)을 문서 순서로 낸다. */
export function buttonsOf(box: Element): HTMLElement[] {
  return Array.from(box.querySelectorAll<HTMLElement>('button, [role="button"]'));
}

/** `root` 안의 `key` 요소가 `count` 개가 될 때까지 기다린다. 끝내 다르면 assertion 으로 실패한다. */
export async function waitForKeyCount(root: ParentNode, key: string, count: number, what: string, timeout = 3000): Promise<HTMLElement[]> {
  await waitFor(() => expect(allByKey(root, key), what).toHaveLength(count), { timeout });
  return allByKey(root, key);
}

/** 누름 처리기가 부른 비동기 일이 끝나도록 한 번 비운다. */
export async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** 화면이 그려진 뒤 효과가 돌 시간을 준다. */
export async function settleEffects(ms = 50): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/** 잠긴 궁합 픽스처다. 만든 뒤 `outcome.ok` 와 생긴 궁합 수를 먼저 단언한다(`createLockedMatch` 안). */
export async function lockedMatchFixture(): Promise<{ resultId: string; inviteId: string; matchId: string }> {
  useSalesOpenKo();
  const { resultId, inviteId, matchId } = await createLockedMatch();
  return { resultId, inviteId, matchId };
}

/** 그 궁합을 결제하고 연 궁합으로 만든다. */
export async function openMatch(matchId: string): Promise<void> {
  await seedOpenedMatch(matchId, OPENED_AT);
}

/** 궁합 화면 요소를 만든다. 결과를 만든 사람의 브라우저 문맥이다. */
export async function matchElement(matchId: string, resultId: string): Promise<import("react").JSX.Element> {
  useSalesOpenKo();
  const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");
  return lockedMatchPageElement("ko", matchId, { creatorResultIds: [resultId] });
}

/** 결과 화면 요소를 만든다. 결과를 만든 브라우저 문맥(`creatorCookieHeader([결과 id])`)이다. */
export async function resultElement(resultId: string): Promise<import("react").JSX.Element> {
  useSalesOpenKo();
  useCreatorBrowser(resultId);
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return resultPageElement("ko", resultId);
}

/** 요소를 jsdom 에 그린다. 그리다 던지면 assertion 으로 실패한다. */
export async function mount(what: string, element: () => Promise<import("react").JSX.Element>): Promise<HTMLElement> {
  const mounted = await settle(async () => render(await element()).container);
  expect(mounted.ok, `${what} 화면을 그리다 던지지 않아야 한다 ${mounted.ok ? "" : describeError(mounted.error)}`).toBe(true);
  if (!mounted.ok) throw mounted.error;
  await settleEffects();
  return mounted.value;
}

/** 요소를 서버 문자열로 만든다. 그리다 던지면 assertion 으로 실패한다. */
export async function serverHtml(what: string, element: () => Promise<import("react").JSX.Element>): Promise<string> {
  // 루트 시험 경로에서는 `react-dom/server` 가 풀리지 않아 apps/web 기준으로 불러 둔 것을 쓴다.
  const rendered = await settle(async () => ReactDOMServer.renderToString(await element()));
  expect(rendered.ok, `${what} 서버 문자열을 만들다 던지지 않아야 한다 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

/** 주소의 `search`·`hash` 다. 주소로 읽히지 않으면 그 사실을 글로 낸다. */
export function queryAndHash(url: string): { search: string; hash: string } {
  try {
    const parsed = new URL(url);
    return { search: parsed.search, hash: parsed.hash };
  } catch {
    return { search: `주소 아님: ${url}`, hash: "" };
  }
}

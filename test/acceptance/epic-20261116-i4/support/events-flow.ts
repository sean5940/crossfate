/**
 * TC-epic-20261116-i4-006(이벤트 여섯, jsdom) 도움이다. 유형 페이지 → 입력 화면 → 결과 화면(반응 저장) → 결제 화면(결제 버튼) 흐름을
 * 한 GA4 대역에 이어서 돌리고 대역이 잡은 호출을 읽는다.
 *
 * - 시험 파일은 머리의 `vi.mock` 줄(`events.test.tsx` 와 같은 모음)을 먼저 걸어야 한다. 이 모듈의 서버 모듈 import 는 모두 동적이다.
 * - 이 모듈은 단언하지 않는다. 다만 화면에서 요소를 못 찾는 경우처럼 흐름이 이어질 수 없을 때는 `expect` 로 멈춘다.
 * - 기준 파일은 jsdom 에서 `@/test-support/subtype-regression` 을 읽을 수 없어(`import.meta.url` 이 http 주소가 된다) JSON 으로 직접 읽는다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect } from "vitest";

import type { SubtypeRegressionBase } from "@/test-support/subtype-regression";

import { fixtureResultId, loadAxes, REPO_ROOT } from "../../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { seedFixtureResults, type FixtureResult } from "../../../../integration_test/acceptance/epic-20261116-i3/support/fixture-results";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../../integration_test/acceptance/epic-20261102/support/keys";
import { T_NEW } from "../../../../integration_test/acceptance/epic-20261104/support/clock";
import { resetEpicContext, useCreatorBrowser, useSalesOpenKo } from "../../../../integration_test/acceptance/epic-20261104/support/context";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../../epic-20261104/support/observer";
import { KEY, allByKey, byKey, freshDb, installOpenerDouble, settle, visit } from "../../epic-20261115-i2/support/widget-context";
import { createReactionBridge } from "../../result-expectation-gap/support/reaction-bridge";
import { closeProbes, flush, openBirth, pathOf, placeProbe } from "../../epic-20261116-i3/support/tc008-birth";
import { customParamsOf, eventsOf, type Probe, type ProbeConsent } from "./ga4-head";

/** 이 TC 가 보는 이벤트 여섯이다. 호출 순서가 곧 흐름 순서다. */
export const SIX_EVENTS = ["type_page_view", "calc_start", "result_view", "trait_feedback", "checkout_view", "purchase_button_click"] as const;
export type SixEvent = (typeof SIX_EVENTS)[number];

const BASE_PATH = "apps/web/test-support/__fixtures__/subtype-regression-base.json";

/** 기준 파일(B 에서 뽑은 값)의 여섯 이벤트 허용 매개변수 키다. */
export function readBaseAnalyticsParams(): SubtypeRegressionBase["analyticsEventParams"] {
  const base = JSON.parse(readFileSync(resolve(REPO_ROOT, BASE_PATH), "utf8")) as Pick<SubtypeRegressionBase, "analyticsEventParams">;
  return base.analyticsEventParams;
}

type Observation = Awaited<ReturnType<typeof import("@/test-support/subtype-screen").observeSubtypeScreen>>;
export type ReactionItem = Observation["reactionItems"][number];

/** 흐름 한 번에 쓰는 결과 r 와 그 반응 항목 i 다. */
export interface PickedResult {
  r: FixtureResult;
  typeKey: string;
  i: ReactionItem;
  /** F 전체 결과 수. */
  fixtureCount: number;
  /** F 에서 나눌 수 있는 대유형 결과 수. */
  dividedCount: number;
  /** F 에서 나눌 수 없는 대유형 결과 수. */
  undividedCount: number;
  /** `variant` 가 null 이 아닌 항목을 찾느라 화면을 읽은 나눌 수 있는 대유형 결과 수. */
  triedCount: number;
}

const bridges: { uninstall(): void }[] = [];

/**
 * 시험 D1 은 파일에서 한 번만 비우고 픽스처 결과를 넣는다. 반응 저장소 모듈이 처음 만든 D1 연결을 붙잡고 있어 시험마다 D1 을 새로 만들면 그 연결이 낡는다.
 */
let seeded: Promise<readonly FixtureResult[]> | null = null;

export function seededResults(): Promise<readonly FixtureResult[]> {
  seeded ??= freshDb().then(async (db) => (await seedFixtureResults(db)).results);
  return seeded;
}

/**
 * F 의 나눌 수 있는 대유형 결과 가운데 화면의 반응 항목에 세부형 문장 항목(`variant` 가 null 이 아님)이 있는 첫 결과를 찾는다.
 * 하나도 없으면 null 이다. 찾은 결과의 그 항목 저장된 반응은 지워 시험마다 같은 상태에서 시작한다.
 */
export async function pickDividedResult(): Promise<PickedResult | null> {
  const results = await seededResults();
  const { computeAxes, isDividedType } = await loadAxes();
  const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
  const divided = results.filter((result) => isDividedType(computeAxes(result.input).typeKey));
  let triedCount = 0;
  for (const r of divided) {
    useCreatorBrowser(r.resultId);
    const observation = await observeSubtypeScreen({ resultId: r.resultId, locale: "ko", creator: true });
    triedCount += 1;
    const i = observation.reactionItems.find((item) => item.variant !== null);
    if (i === undefined) continue;
    const { getReactionStore } = await import("@/server/reactions/reaction-store");
    await getReactionStore().clearReaction(r.resultId, i.itemKey);
    return {
      r,
      typeKey: computeAxes(r.input).typeKey,
      i,
      fixtureCount: results.length,
      dividedCount: divided.length,
      undividedCount: results.length - divided.length,
      triedCount,
    };
  }
  return null;
}

/** ko 유형 페이지(`/ko/type/<slug>`)를 렌더하고 효과가 돌 때까지 기다린 뒤 맨 위 결과 만들기 버튼의 `href` 를 낸다. */
async function openTypePage(typeKey: string): Promise<string> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const { typePageSlug } = await import("@/server/type-pages/type-page-content");
  const { typePageUxKey } = await import("@/server/type-pages/ux-key");
  const page = (await import("@/app/[locale]/type/[slug]/page")) as {
    default: (props: { params: Promise<{ locale: string; slug: string }> }) => Promise<ReactElement>;
  };
  const slug = typePageSlug(typeKey as Parameters<typeof typePageSlug>[0]);
  const element = await page.default({ params: Promise.resolve({ locale: "ko", slug }) });
  render(React.createElement("main", { tabIndex: -1 }, React.createElement(I18nProvider, { locale: "ko", messages: pickClientMessages(getMessages("ko").ui) }, element)));
  await flush();
  const key = typePageUxKey("cta_top");
  const found = allByKey(document, key);
  expect(found, `유형 페이지(${typeKey}) 맨 위 결과 만들기 버튼 Key ${key} 요소 수`).toHaveLength(1);
  return found[0]?.getAttribute("href") ?? "";
}

/** 결과를 만든 브라우저 문맥에서 r 의 ko 결과 화면을 그리고 반응 요청을 처리기에 닿게 한다. */
async function renderResultScreen(resultId: string): Promise<void> {
  useSalesOpenKo();
  useCreatorBrowser(resultId);
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const cookie = await readRequestCookieHeader();
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge.install();
  bridges.push(bridge);

  installIntersectionObserverStub();
  visit(`/ko/result/${resultId}`);
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  render(await resultPageElement("ko", resultId));
  await settle();
}

/** `reaction_text` 글이 itemText 인 항목의 맞다를 누르고 그 항목의 저장됨이 보일 때까지 기다린다. */
async function pressYes(itemText: string, label: string): Promise<void> {
  const textElement = allByKey(document, KEY.reactionText).find((element) => (element.textContent ?? "").trim() === itemText);
  expect(textElement, `${label} reaction_text 글이 「${itemText}」 인 항목`).toBeDefined();
  let host: Element | null = textElement ?? null;
  while (host !== null && byKey(host, KEY.reactionYes) === null) host = host.parentElement;
  const yes = host === null ? null : byKey(host, KEY.reactionYes);
  expect(yes, `${label} 그 항목의 reaction_yes`).not.toBeNull();
  fireEvent.click(yes as Element);
  await waitFor(() => expect(host === null ? null : byKey(host, KEY.reactionSaved), `${label} 그 항목의 reaction_saved`).not.toBeNull(), { timeout: 5000 });
  await settle();
}

/** 결과 화면의 guide_button 이 하나이고 결제 주소로 이어지는지 보고 그 경로를 낸다. */
function guideButtonPath(resultId: string, label: string): string {
  const guides = allByKey(document, KEY.guideButton);
  expect(guides, `${label} 결과 화면의 guide_button 수`).toHaveLength(1);
  const href = guides[0]?.getAttribute("href") ?? "";
  const path = new URL(href, "https://crossfate.app").pathname;
  expect(path.endsWith(`/result/${resultId}/checkout`), `${label} guide_button href ${href}`).toBe(true);
  return path;
}

/** 그 주소의 결제 화면을 그리고 동의 칸을 확인한 뒤 결제 버튼을 한 번 누른다. 결제창 대역의 호출 수를 낸다. */
async function payOnCheckout(resultId: string, path: string, label: string): Promise<number> {
  const opener = await installOpenerDouble();
  visit(path);
  const { checkoutPageElement } = await import("@/test-support/epic-20261104");
  const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
  await settle();

  const consent = byKey(container, OTU_CONSENT_CHECKBOX);
  const pay = byKey(container, OTU_PAY_BUTTON);
  expect(consent, `${label} 결제 확인 칸`).not.toBeNull();
  expect(pay, `${label} 결제 버튼`).not.toBeNull();
  // 이미 체크돼 있으면 누르지 않는다(누르면 풀린다).
  if (consent instanceof HTMLInputElement && !consent.checked) fireEvent.click(consent);
  expect(consent instanceof HTMLInputElement && consent.checked, `${label} 결제 확인 칸이 체크됨`).toBe(true);
  if (pay !== null) fireEvent.click(pay);
  await waitFor(() => expect(opener.calls(), `${label} 결제창 대역 호출 수`).toBe(1), { timeout: 5000 });
  await settle();
  return opener.calls();
}

export interface FlowResult {
  probe: Probe;
  /** 맨 위 결과 만들기 버튼 `href` 의 경로다. */
  ctaTopPath: string;
  /** 결제창 대역이 불린 횟수다. */
  openerCalls: number;
}

/**
 * 한 문맥에서 (가) 유형 페이지 → (나) 입력 화면 → (다) 결과 화면 반응 저장 → (라) 결제 화면 결제 버튼을 이어서 돌린다.
 * 대역은 `placeProbe(consent)` 로 한 번 놓아 네 단계가 같은 대역에 쌓인다.
 */
export async function runFlow(consent: ProbeConsent, picked: PickedResult): Promise<FlowResult> {
  const { r, i, typeKey } = picked;
  const label = `consent ${consent ?? "unset"}`;
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  await getReactionStore().clearReaction(r.resultId, i.itemKey);

  const probe = placeProbe(consent);
  const ctaTopHref = await openTypePage(typeKey);
  const ctaTopPath = pathOf(ctaTopHref);
  cleanup();

  await openBirth();
  cleanup();

  await renderResultScreen(r.resultId);
  const checkoutPath = guideButtonPath(r.resultId, label);
  await pressYes(i.text, label);
  cleanup();

  const openerCalls = await payOnCheckout(r.resultId, checkoutPath, label);
  return { probe, ctaTopPath, openerCalls };
}

/** 대역이 잡은 이벤트 가운데 여섯 이벤트만 호출 순서대로 낸다. */
export const sixEventsOf = (probe: Probe) => eventsOf(probe).filter((call) => (SIX_EVENTS as readonly string[]).includes(call.name ?? ""));

/** 실패 메시지용 글이다. 여섯 이벤트의 호출 순서와 사용자 정의 매개변수를 적는다. */
export function describeEvents(probe: Probe): string {
  const all = eventsOf(probe);
  const six = sixEventsOf(probe);
  return `전체 이벤트 ${all.length}건 [${all.map((call) => call.name).join(", ")}], 여섯 이벤트 ${six.length}건 ${JSON.stringify(six.map((call) => ({ name: call.name, params: customParamsOf(call) })))}`;
}

/** 이벤트 매개변수 값 가운데 그 입력의 출생 입력 값(생년월일 두 꼴·성별·출생 시각·출생지)이나 결과 아이디와 같은 것을 모은다. */
export function leakedValues(result: FixtureResult, probe: Probe): string[] {
  const { input } = result;
  const place = [input.lat, input.lon].filter((value): value is number => typeof value === "number").map(String);
  const forbidden = [input.date, input.date.replaceAll("-", ""), input.gender, input.time, ...place, result.resultId, fixtureResultId(result.inputId)].filter(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return eventsOf(probe).flatMap((call) =>
    Object.entries(customParamsOf(call))
      .filter(([, value]) => forbidden.includes(String(value)))
      .map(([key, value]) => `${call.name}.${key}=${String(value)}`),
  );
}

/** 시험 사이에 흐름이 남긴 대체 상태를 걷는다. `afterEach` 에서 부른다. */
export function closeFlow(): void {
  for (const bridge of bridges.splice(0)) bridge.uninstall();
  resetIntersectionObserverStub();
  resetEpicContext();
  closeProbes();
  visit("/");
}

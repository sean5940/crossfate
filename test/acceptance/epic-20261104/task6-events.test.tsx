// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TASK-6(통합 흐름) 몫 TC-043·044·045 이다. 새 이벤트 다섯과 앞 에픽 이벤트 정의가 정해진 때에 정해진 값으로만 나가고 GA4 가 막혀도 화면 동작이 같은지 본다.
 *
 * - 머리 단언 `head()`: 결과 화면 묶음 소제목·결제 안내 카드 문구가 운영 상수와 같은지, GA4 대역이 이벤트 한 건을 잡는지 본다.
 *   각 시험 첫 줄에서 부른다(파일 머리나 `beforeAll` 에 두지 않는다). 한 묶음이 어긋나도 다른 TC 가 함께 빨개지지 않게 하려는 규칙이다.
 * - 화면은 운영 진입점(`resultPageElement`·`lockedMatchPageElement`·`invitePageElement`·`checkoutPageElement`)을 jsdom 에 그대로 그린다.
 * - TC-044 는 TASK-5 몫 TC-040·041·042 흐름을 P1 픽스처로 다시 돈다. 결과 구획 펼침, 받은 사람 초대 제출, 잠긴 궁합 보내기 상자 보임과 링크 복사다.
 *   요소를 못 찾아도 던지지 않고 이벤트가 없는 채로 두어 이벤트 수 단언에서 실패하게 한다.
 * - TC-045 의 거짓 통과 막이: 측정 ID 가 null 이면 이 TC 는 아무것도 보지 않는다. 그래서 차단 판에서 `AnalyticsLoader` 가 만든 gtag.js script 에 오류를 보내 요청 실패 1건 이상을 먼저 단언한다.
 * - 이 파일의 시험은 TASK-6 과 앞선 구현 task 가 끝나기 전에는 모두 실패하는 것이 정상이다.
 * - 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AnalyticsLoader } from "@/components/analytics/AnalyticsLoader";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_PARAM_VALUES } from "@/lib/analytics/events";

import { settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { assertGuideCardCopy, assertResultCopy } from "../../../integration_test/acceptance/epic-20261104/support/copy-heads";

import {
  MEASUREMENT_ID,
  P2_INVITE_VALUES,
  React,
  SECTION_TOGGLE_KEY,
  CONSENT_CHECKBOX_KEY,
  PAY_BUTTON_KEY,
  T_NEW,
  allByKey,
  assertGa4HeadAlive,
  byKey,
  createEventLog,
  createLockedMatch,
  customParams,
  epicKey,
  eventCalls,
  installClipboardStub,
  installGa4Blocked,
  installIntersectionObserverStub,
  installLocationRecorder,
  installNetworkRecorder,
  isInFoldedRegion,
  press,
  resetFixtureWorld,
  resetIntersectionObserverStub,
  resetLocationRecorder,
  resetNetworkRecorder,
  resetShareStubs,
  type Ga4Probe,
} from "./support/shared";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 120_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const probes: Ga4Probe[] = [];

/** P2′: P2 에서 생년월일만 `1985-11-04` 로 바꾼 초대 폼 값이다(epic-20261104-i2-redo 테스트 계획 1절). 같은 입력은 기존 궁합으로 가므로(ADR-0060 2.2 의 3.3) TC-045 두 번째 제출에 쓴다. */
const P2_PRIME_INVITE_VALUES: Record<string, string> = { ...P2_INVITE_VALUES, date: "1985-11-04" };
/** P1′: P1 에서 생년월일만 `1990-05-18` 로 바꾼 초대 폼 값이다(epic-20261104-i2-redo 테스트 계획 5절 TC-044 줄). 잠긴 궁합을 만든 P2 와 다른 입력이라 TC-044 흐름의 받은 사람 제출이 새 궁합으로 간다(ADR-0060 2.2 의 3.3). */
const P1_PRIME_INVITE_VALUES: Record<string, string> = { date: "1990-05-18", time: "08:30", gender: "male", nickname: "별빛테스트" };

/** 가짜 시계가 `setTimeout` 을 바꾸기 전의 것이다. 가짜 시계가 선 동안 실제 시간만큼 기다릴 때 쓴다. */
const realSetTimeout = globalThis.setTimeout;
const sleepReal = (ms: number): Promise<void> => new Promise((resolve) => realSetTimeout(resolve, ms));

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetLocationRecorder();
  resetIntersectionObserverStub();
  resetShareStubs();
  resetNetworkRecorder();
  resetEpicContext();
  document.head.querySelectorAll("script").forEach((script) => script.remove());
  document.body.innerHTML = "";
  visit("/");
});

/** jsdom 주소를 같은 출처의 경로로 옮긴다. 화면을 그리기 전에 불러서 `page_location` 에 실제 경로가 실릴 기회를 만든다. */
function visit(path: string): void {
  window.history.replaceState(null, "", path);
}

/** 머리 단언이다. 시험 첫 줄에서 부른다. */
async function head(): Promise<void> {
  await assertResultCopy();
  await assertGuideCardCopy();
  assertGa4HeadAlive();
}

function entry() {
  return import("@/test-support/epic-20261104");
}

type Log = ReturnType<typeof createEventLog>;
type Consent = "granted" | "denied";

/** 동의 상태가 `consent` 인 GA4 대역을 놓는다. `log` 가 있으면 이벤트 이름을 `gtag.event:<이름>` 으로 쌓는다. */
function installProbe(consent: Consent, log?: Log): Ga4Probe {
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent, measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  probes.push(probe);
  if (log !== undefined) {
    const host = window as unknown as { gtag: (...args: unknown[]) => void };
    const inner = host.gtag;
    host.gtag = (...args) => {
      if (args[0] === "event") log.add(`gtag.event:${String(args[1])}`);
      inner(...args);
    };
  }
  return probe;
}

function callsNamed(probe: Ga4Probe, name: string) {
  return eventCalls(probe).filter((call) => call.name === name);
}

/** 이벤트가 보이도록 효과가 돌 시간을 준다. 이벤트가 없는 것을 단언하기 전에도 쓴다. */
async function settleEffects(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

/** 브라우저처럼 그린 폼에 이벤트로 값을 넣는다. 제어되는 라디오·체크 상자는 눌러서 바꾼다. */
function fillForm(form: HTMLFormElement, values: Readonly<Record<string, string>>): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    for (const field of fields) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else if (field.type === "checkbox") {
        if (field.checked !== (value === "on")) fireEvent.click(field);
      } else {
        fireEvent.change(field, { target: { value } });
      }
    }
  }
}

/** 창에서 잡히지 않은 오류와 거부된 약속을 센다. */
function watchUncaught(): { events: string[]; stop(): void } {
  const events: string[] = [];
  const onError = (event: Event) => events.push(`error: ${String((event as ErrorEvent).message)}`);
  const onRejection = (event: Event) => events.push(`unhandledrejection: ${String((event as PromiseRejectionEvent).reason)}`);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return {
    events,
    stop: () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    },
  };
}

async function matchCount(): Promise<number> {
  const { fixtureDb } = await entry();
  const row = await fixtureDb().prepare("select count(*) as n from matches").first<{ n: number }>();
  return row?.n ?? 0;
}

/**
 * 결제 대행 대역이다. 테스트 계획 TC-043 전제대로 결제창 여는 쪽(`getPaymentWindowOpener`)을 대역으로 둔다.
 * 서버 준비 요청은 결제창 값을 돌려주는 성공으로 답해 결제창 열기까지 가게 하고 로그에 `gateway.prepare` 로 쌓는다.
 * 결제창 열기는 로그에 `gateway.open` 으로 쌓고 손님이 닫은 것으로 답해 실제 결제창(포트원 SDK)을 부르지 않는다.
 */
async function installGatewayDouble(log: Log): Promise<{ prepared: () => number; opened: () => number }> {
  const purchase = await import("@/lib/purchase");
  const paymentWindow = await import("@/components/global-launch/payment-window");
  let prepared = 0;
  let opened = 0;
  vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ orderName, amount }) => {
          prepared += 1;
          log.add("gateway.prepare");
          return {
            ok: true,
            mode: "window",
            checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test", orderName, totalAmount: amount, customData: "" },
          };
        },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );
  vi.spyOn(paymentWindow, "getPaymentWindowOpener").mockImplementation(() => ({
    open: async () => {
      opened += 1;
      log.add("gateway.open");
      return { kind: "cancelled" };
    },
  }));
  return { prepared: () => prepared, opened: () => opened };
}

/** 결과 화면을 그리고 안내 카드 버튼의 주소를 낸다. 못 찾으면 빈 문자열이다. */
async function renderResultAndGuideHref(resultId: string): Promise<string> {
  installIntersectionObserverStub();
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  render(await resultPageElement("ko", resultId));
  await settleEffects();
  return byKey(document, epicKey("03.guide_button"))?.getAttribute("href") ?? "";
}

/** 결제 화면 주소(`/result/<id>/checkout`)에서 결과 아이디를 읽는다. 못 읽으면 null 이다. */
function resultIdOfCheckoutHref(href: string): string | null {
  return /\/result\/([^/?#]+)\/checkout(?:[?#]|$)/.exec(href)?.[1] ?? null;
}

describe("결제 화면 보기 이벤트", () => {
  it("TC-epic-20261104-043 결과 화면과 궁합 화면을 그리는 동안 checkout_view 는 없고 결과 화면에서 result_view 가 1건 나간다", async () => {
    await head();
    const { resultId, matchId } = await createLockedMatch();
    useSalesOpenKo();
    useOtherBrowser(resultId, "none");
    const probe = installProbe("granted");
    const { lockedMatchPageElement } = await entry();

    const guideHref = await renderResultAndGuideHref(resultId);
    const resultViews = callsNamed(probe, "result_view");
    cleanup();
    render(await lockedMatchPageElement("ko", matchId));
    await settleEffects();

    expect(guideHref, "결과 화면 03.guide_button 의 href").not.toBe("");
    expect(byKey(document, epicKey("07.guide_button")), "궁합 화면 07.guide_button").not.toBeNull();
    expect(resultViews, "결과 화면 렌더의 result_view").toHaveLength(1);
    expect(Object.keys(customParams(resultViews[0] as NonNullable<(typeof resultViews)[number]>)).sort(), "result_view 사용자 정의 매개변수 키").toEqual(["type_changed", "type_key"]);
    expect(callsNamed(probe, "checkout_view"), "결과·궁합 화면 렌더 동안 checkout_view").toHaveLength(0);
  });

  it("TC-epic-20261104-043 안내 카드 주소로 결제 화면을 그리면 checkout_view 가 luck-deep 으로 1건 나가고 이벤트 정의 상수는 그대로다", async () => {
    await head();
    const { resultId } = await createLockedMatch();
    useSalesOpenKo();
    useOtherBrowser(resultId, "none");
    installProbe("granted");
    const guideHref = await renderResultAndGuideHref(resultId);
    const subjectId = resultIdOfCheckoutHref(guideHref);
    expect(subjectId, `안내 카드 href ${guideHref} 가 결제 화면 주소 꼴이다`).not.toBeNull();
    cleanup();
    const checkoutProbe = installProbe("granted");
    const { checkoutPageElement } = await entry();

    render(await checkoutPageElement({ product: "luck-deep", subjectId: subjectId ?? "", locale: "ko", now: T_NEW() }));
    await settleEffects();

    const views = callsNamed(checkoutProbe, "checkout_view");
    expect(views, "결제 화면 렌더의 checkout_view").toHaveLength(1);
    expect(customParams(views[0] as NonNullable<(typeof views)[number]>), "checkout_view 매개변수").toEqual({ product: "luck-deep" });
    expect(ANALYTICS_EVENT_PARAMS.result_view, "result_view 정의").toEqual(["type_key", "type_changed"]);
    expect(ANALYTICS_EVENT_PARAMS.checkout_view, "checkout_view 정의").toEqual(["product"]);
    expect(ANALYTICS_EVENT_PARAMS.purchase_button_click, "purchase_button_click 정의").toEqual(["product"]);
    expect(ANALYTICS_PARAM_VALUES.product, "product 허용 값").toEqual(["luck-deep", "match-deep"]);
  });

  it("TC-epic-20261104-043 동의 칸을 채우고 결제 버튼을 누르면 purchase_button_click 이 luck-deep 으로 1건 나가고 결제 대행 호출보다 먼저다", async () => {
    await head();
    const { resultId } = await createLockedMatch();
    useSalesOpenKo();
    const log = createEventLog();
    const probe = installProbe("granted", log);
    const gateway = await installGatewayDouble(log);
    const { checkoutPageElement } = await entry();

    const { container } = render(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko", now: T_NEW() }));
    const consent = byKey(container, CONSENT_CHECKBOX_KEY);
    const pay = byKey(container, PAY_BUTTON_KEY);
    expect(consent, "동의 칸").not.toBeNull();
    expect(pay, "결제 버튼").not.toBeNull();
    if (consent !== null) press(consent);
    if (pay !== null) press(pay);
    await waitFor(() => expect(gateway.opened(), "결제 대행 결제창 열기 수").toBe(1), { timeout: 5000 });

    const clicks = callsNamed(probe, "purchase_button_click");
    expect(gateway.prepared(), "결제 대행 준비 요청 수").toBe(1);
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(customParams(clicks[0] as NonNullable<(typeof clicks)[number]>), "purchase_button_click 매개변수").toEqual({ product: "luck-deep" });
    expect(log.isBefore("gtag.event:purchase_button_click", "gateway.open"), "purchase_button_click 이 결제 대행 결제창 열기보다 앞").toBe(true);
  });
});

/** 새 이벤트 다섯의 이름이다. */
const NEW_EVENTS = ["result_section_open", "invite_view", "invite_submit", "match_share_box_view", "match_share_click"] as const;
const ALLOWED_CUSTOM_KEYS = ["section", "role", "state", "method"];

interface FlowRun {
  probe: Ga4Probe;
  ids: string[];
  gtagRequests: string[];
}

/**
 * P1 결과와 잠긴 궁합으로 새 이벤트가 나가는 네 동작을 차례로 한다.
 * 결과 화면에서 접힌 구획 하나 펼침, 받은 사람 초대 화면에서 P1′ 값 제출, 잠긴 궁합 화면의 보내기 상자 보임과 링크 복사다.
 * 첫 화면 앞에서 `AnalyticsLoader` 를 `consent` 대로 그려 gtag.js script 가 동의에 따라 달라지는지 함께 본다.
 * jsdom 은 script 를 내려받지 않고 네트워크 대역도 script 요청을 기록하지 못해서 head 의 gtag.js script 요소를 요청 한 건으로 센다.
 */
async function runNewEventFlows(consent: Consent): Promise<FlowRun> {
  const { resultId, inviteId, matchId } = await createLockedMatch();
  useSalesOpenKo();
  useOtherBrowser(resultId, "none");
  const probe = installProbe(consent);
  const network = installNetworkRecorder("record");
  installLocationRecorder();
  const observer = installIntersectionObserverStub();
  installClipboardStub();
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const { invitePageElement, lockedMatchPageElement, fixtureDb } = await entry();

  visit(`/ko/result/${resultId}`);
  render(React.createElement(AnalyticsLoader, { measurementId: MEASUREMENT_ID, siteOrigin: "https://crossfate.app", consent }));
  await settleEffects();
  cleanup();

  render(await resultPageElement("ko", resultId));
  const closed = allByKey(document, SECTION_TOGGLE_KEY).find((toggle) => toggle.getAttribute("aria-expanded") === "false");
  if (closed !== undefined) press(closed);
  await settleEffects();
  cleanup();

  visit(`/ko/invite/${inviteId}`);
  const { container } = render(await invitePageElement("ko", inviteId));
  await settleEffects();
  const form = (byKey(container, epicKey("06.invite_form")) ?? container.querySelector("form")) as HTMLFormElement | null;
  if (form !== null) {
    fillForm(form, P1_PRIME_INVITE_VALUES);
    fireEvent.submit(form);
    await waitFor(() => expect(eventCalls(probe).length, "초대 제출 뒤 이벤트 수").toBeGreaterThan(0), { timeout: 3000 }).catch(() => undefined);
    await settleEffects();
  }
  cleanup();

  visit(`/ko/match/${matchId}`);
  render(await lockedMatchPageElement("ko", matchId));
  const box = byKey(document, epicKey("07.share_box"));
  if (box !== null) act(() => observer.fire(box, { isIntersecting: true, intersectionRatio: 0.6 }));
  const copy = byKey(document, epicKey("07.share_copy"));
  if (copy !== null) press(copy);
  await settleEffects();

  const created = await fixtureDb().prepare("select group_concat(id) as ids from matches").first<{ ids: string | null }>();
  const ids = [resultId, inviteId, matchId, ...(created?.ids ?? "").split(",").filter((id) => id !== "")];
  const scriptUrls = Array.from(document.head.querySelectorAll<HTMLScriptElement>('script[src*="gtag/js"]')).map((script) => script.src);
  const networkUrls = network.requests.filter((request) => request.url.includes("gtag/js")).map((request) => request.url);
  return { probe, ids, gtagRequests: [...scriptUrls, ...networkUrls] };
}

/** 한 시험 안에서 흐름을 두 번 돌릴 때 첫 흐름의 대역과 저장소 상태를 걷는다. */
async function resetBetweenRuns(): Promise<void> {
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetLocationRecorder();
  resetIntersectionObserverStub();
  resetShareStubs();
  resetNetworkRecorder();
  document.head.querySelectorAll("script").forEach((script) => script.remove());
  visit("/");
  await resetFixtureWorld();
}

describe("새 이벤트 다섯", () => {
  it("TC-epic-20261104-044 동의한 판에서 새 이벤트 다섯이 각 1건 이상 나가고 사용자 정의 매개변수 키가 section·role·state·method 안이다", async () => {
    await head();

    const { probe } = await runNewEventFlows("granted");

    const missing = NEW_EVENTS.filter((name) => callsNamed(probe, name).length === 0);
    expect(missing, "한 건도 나가지 않은 새 이벤트").toEqual([]);
    const outside = NEW_EVENTS.flatMap((name) =>
      callsNamed(probe, name).flatMap((call) => Object.keys(customParams(call)).filter((key) => !ALLOWED_CUSTOM_KEYS.includes(key)).map((key) => `${name}.${key}`)),
    );
    expect(outside, "허용한 넷 밖의 사용자 정의 매개변수").toEqual([]);

    const { sanitizeEventParams } = await import("@/lib/analytics/events");
    const guest = await settle(() => sanitizeEventParams("invite_view", { role: "guest", result_id: "x" } as never));
    const fax = await settle(() => sanitizeEventParams("match_share_click", { state: "locked", method: "fax" } as never));
    expect(guest.ok, "invite_view 견본 호출이 던지지 않는다").toBe(true);
    expect(fax.ok, "match_share_click 견본 호출이 던지지 않는다").toBe(true);
    expect(guest.ok ? guest.value : "던짐", "허용 밖 키를 버린 invite_view 견본").toEqual({ role: "guest" });
    expect(fax.ok ? fax.value : "던짐", "허용 밖 값이라 보내지 않는 match_share_click 견본").toBeNull();
  });

  it("TC-epic-20261104-044 이벤트 호출 전체에 출생 입력·닉네임·결과·궁합·초대 아이디가 한 번도 나오지 않는다", async () => {
    await head();

    const { probe, ids } = await runNewEventFlows("granted");

    expect(
      NEW_EVENTS.filter((name) => callsNamed(probe, name).length === 0),
      "양성 대조: 한 건도 나가지 않은 새 이벤트",
    ).toEqual([]);
    const text = JSON.stringify(probe.calls);
    const forbidden = ["1990-05-17", "19900517", "1990-05-18", "19900518", "1985-11-03", "19851103", "08:30", "서울", "Seoul", "별빛테스트", ...ids];
    expect(forbidden.filter((token) => text.includes(token)), "호출 문자열에 나온 출생 입력·닉네임·아이디").toEqual([]);
  });

  it("TC-epic-20261104-044 같은 흐름을 동의 거부 판으로 돌리면 이벤트 호출과 gtag.js 요청이 0건이다", async () => {
    await head();
    const granted = await runNewEventFlows("granted");
    expect(
      NEW_EVENTS.filter((name) => callsNamed(granted.probe, name).length === 0),
      "양성 대조: 동의한 판에서 한 건도 나가지 않은 새 이벤트",
    ).toEqual([]);
    expect(granted.gtagRequests.length, "양성 대조: 동의한 판의 gtag.js 요청 수").toBeGreaterThanOrEqual(1);
    await resetBetweenRuns();

    const denied = await runNewEventFlows("denied");

    expect(eventCalls(denied.probe).map((call) => call.name), "거부 판의 이벤트 호출").toEqual([]);
    expect(denied.gtagRequests, "거부 판의 gtag.js 요청").toEqual([]);
    expect(document.head.querySelectorAll('script[src*="gtag/js"]').length, "거부 판의 gtag.js script 요소 수").toBe(0);
  });

});

describe("GA4 가 막힌 판", () => {
  it("TC-epic-20261104-045 GA4 를 막아도 구획 펼침·초대 제출·링크 복사·결제 화면 이동이 된다", async () => {
    await head();
    const uncaught = watchUncaught();
    const { resultId, inviteId, matchId } = await createLockedMatch();
    useSalesOpenKo();
    useOtherBrowser(resultId, "none");
    installNetworkRecorder("fail");
    installIntersectionObserverStub();
    probes.push(installGa4Blocked("throws"));
    const location = installLocationRecorder();
    const clipboard = installClipboardStub();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    const { invitePageElement, lockedMatchPageElement, checkoutPageElement } = await entry();

    // 양성 대조: 차단 판에서 gtag.js 요청이 실제로 나가 실패해야 이 TC 가 GA4 를 막은 채 본 것이다.
    // 네트워크 대역(`installNetworkRecorder`)은 fetch·xhr·beacon·EventSource 만 기록하고 script 요소의 요청은 못 본다. 그래서 요청은 script 요소로 세고 실패는 오류 이벤트로 보낸다.
    render(React.createElement(AnalyticsLoader, { measurementId: MEASUREMENT_ID, siteOrigin: "https://crossfate.app", consent: "granted" }));
    await settleEffects();
    const gtagScripts = Array.from(document.head.querySelectorAll('script[src*="gtag/js"]'));
    for (const script of gtagScripts) fireEvent.error(script);
    expect(gtagScripts.length, "차단 판에서 실패한 gtag.js 요청 수").toBeGreaterThanOrEqual(1);
    cleanup();

    render(await resultPageElement("ko", resultId));
    const toggle = allByKey(document, SECTION_TOGGLE_KEY).find((candidate) => candidate.getAttribute("aria-expanded") === "false");
    expect(toggle, "접혀 있는 구획 토글").not.toBeUndefined();
    if (toggle !== undefined) press(toggle);
    const bodyId = toggle?.getAttribute("aria-controls") ?? null;
    const body = bodyId === null ? null : document.getElementById(bodyId);
    expect(body, "펼친 구획 본문").not.toBeNull();
    expect(body === null ? true : isInFoldedRegion(body), "펼친 구획 본문이 접힌 영역 안인가").toBe(false);
    cleanup();

    const matchesBefore = await matchCount();
    const { container } = render(await invitePageElement("ko", inviteId));
    const form = (byKey(container, epicKey("06.invite_form")) ?? container.querySelector("form")) as HTMLFormElement | null;
    expect(form, "초대 폼").not.toBeNull();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    if (form !== null) {
      fillForm(form, P2_PRIME_INVITE_VALUES);
      fireEvent.submit(form);
    }
    // 서버 처리기는 실제 입출력으로 끝난다. 가짜 시계는 그동안 멈춰 두고 궁합이 생긴 뒤 이동 타이머가 걸리기를 실제 시간으로 기다린다.
    // 타이머가 걸린 뒤에는 50ms 씩 앞으로 보내며 이동이 불렸으면 멈춘다. 보내는 가짜 시간은 모두 300ms 를 넘기지 않는다.
    const deadline = Date.now() + 5000;
    while ((await matchCount()) < matchesBefore + 1 && Date.now() < deadline) await sleepReal(10);
    const timersBefore = vi.getTimerCount();
    const armedBy = Date.now() + 2000;
    while (vi.getTimerCount() <= timersBefore && Date.now() < armedBy) await sleepReal(10);
    let advanced = 0;
    while (advanced < 300 && location.assign.length === 0) {
      await vi.advanceTimersByTimeAsync(50);
      advanced += 50;
    }
    vi.useRealTimers();
    expect(await matchCount(), "초대 제출로 새로 생긴 궁합 수").toBe(matchesBefore + 1);
    expect(location.assign.length, "300ms 안에 불린 location.assign 수").toBe(1);
    expect(location.assign[0], "이동한 주소").toMatch(/\/match\/[^/?#]+/);
    cleanup();

    render(await lockedMatchPageElement("ko", matchId));
    const copy = byKey(document, epicKey("07.share_copy"));
    expect(copy, "07.share_copy").not.toBeNull();
    if (copy !== null) press(copy);
    await waitFor(() => expect(clipboard.writes, "클립보드에 쓴 글").toHaveLength(1), { timeout: 3000 });
    expect(clipboard.writes[0], "복사한 궁합 주소").toContain(`/match/${matchId}`);
    cleanup();

    const guideHref = await renderResultAndGuideHref(resultId);
    const guide = byKey(document, epicKey("03.guide_button"));
    expect(guide, "03.guide_button").not.toBeNull();
    const notPrevented = guide === null ? false : fireEvent.click(guide);
    expect(notPrevented, "안내 카드 누름의 기본 이동을 막지 않는다").toBe(true);
    const subjectId = resultIdOfCheckoutHref(guideHref);
    expect(subjectId, `안내 카드 href ${guideHref} 가 결제 화면 주소 꼴이다`).not.toBeNull();
    cleanup();
    render(await checkoutPageElement({ product: "luck-deep", subjectId: subjectId ?? "", locale: "ko", now: T_NEW() }));
    expect(byKey(document, epicKey("04.checkout_block")), "결제 화면 04.checkout_block").not.toBeNull();

    await settleEffects();
    uncaught.stop();
    expect(uncaught.events, "창에서 잡히지 않은 오류와 거부된 약속").toEqual([]);
  });
});

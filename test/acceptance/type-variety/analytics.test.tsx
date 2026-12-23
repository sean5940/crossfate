// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** 자기 칸이 더해진 결과 화면의 분석 이벤트가 그대로인지 본다(TC-014·015·016·017). */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { epicKey } from "../../../integration_test/acceptance/e2-e3-54-23/support/keys";
import {
  assertCreatorBrowserHead,
  resetEpicContext,
  useCreatorBrowser,
  useSalesOpenKo,
} from "../../../integration_test/acceptance/epic-20261104/support/context";
import { SECTION_TOGGLE_KEY } from "../../../integration_test/acceptance/epic-20261104/support/keys";
import { installIntersectionObserverStub, resetIntersectionObserverStub } from "../epic-20261104/support/observer";
import { press } from "../epic-20261104/support/press";
import {
  MEASUREMENT_ID,
  allByKey,
  byKey,
  customParams,
  eventCalls,
  freshDb,
  installProbe,
  probeCountOfOneEvent,
  restoreProbes,
  settle,
  visit,
  type Probe,
} from "../epic-20261115-i2/support/widget-context";
import { createReactionBridge } from "../result-expectation-gap/support/reaction-bridge";
import { leakedValues, loadReadingAccuracy, loadTypeVariety, pageSamples } from "./support/variety";

vi.mock("node:url", async (importOriginal) =>
  (await import("@/test-support/type-variety-base")).observationNodeUrlModule(await importOriginal<typeof import("node:url")>()),
);
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(
    await importOriginal<typeof import("@/i18n/config")>(),
  ),
);
vi.mock(
  "@/server/result-view/request-cookie",
  async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule,
);
vi.mock("@/server/paid-sale/paid-sale-gate", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(
    await importOriginal<object>(),
  ),
);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule,
}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock(
  "@/node_modules/next/cache.js",
  async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule,
);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

/** 2월에 태어나 입춘 문장까지 나오는 표본이다. */
const PAGE = pageSamples().find(({ id }) => id === "page-01")!;

let restoreNetwork: () => void = () => undefined;
let bridge: ReturnType<typeof createReactionBridge> | null = null;
let unconsented: Probe | null = null;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

beforeEach(async () => {
  expect(probeCountOfOneEvent(), "GA4 대역이 이벤트를 잡는다").toBe(1);
  await freshDb();
});

afterEach(() => {
  cleanup();
  unconsented?.restore();
  unconsented = null;
  restoreProbes();
  bridge?.uninstall();
  bridge = null;
  resetIntersectionObserverStub();
  resetEpicContext();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  visit("/");
});

afterAll(() => {
  restoreNetwork();
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 동의하지 않은 방문자의 GA4 대역이다. `denied` 는 거부한 방문자이고 `undecided` 는 아직 고르지 않은 방문자다. */
function installUnconsentedProbe(state: "denied" | "undecided"): Probe {
  resetAnalyticsForTest();
  unconsented = installGtagProbe({
    ...(state === "denied" ? { consent: "denied" as const } : {}),
    measurementId: MEASUREMENT_ID,
    callbackDelayMs: 0,
  });
  return unconsented;
}

/** `page-01` 의 입력으로 결과를 저장하고 만든 사람의 화면을 준비한다. 자기 칸은 이 화면이 유형 묶음에 넘긴다. */
async function prepareResult() {
  const { store } = await import("@/lib/db");
  const { id } = await store().saveReading(PAGE.input);
  useSalesOpenKo();
  useCreatorBrowser(id);
  await assertCreatorBrowserHead(id);

  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const cookie = await readRequestCookieHeader();
  bridge = createReactionBridge({ store: getReactionStore(), cookie: () => cookie });
  bridge.install();
  visit(`/ko/result/${id}`);
  installIntersectionObserverStub();

  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return { bridge, page: () => resultPageElement("ko", id) };
}

async function pageBefore() {
  const dump = await (await loadTypeVariety()).loadTypeVarietyBaseDump();
  return dump.resultPages.find(({ id }) => id === PAGE.id)!;
}

const callsOf = (probe: Probe, name: string) => eventCalls(probe).filter((call) => call.name === name);
const feedbackOf = (probe: Probe) => callsOf(probe, "trait_feedback").map(customParams);

function timingButton(root: ParentNode, name: "timing_yes" | "timing_no"): Element {
  const button = byKey(root, epicKey(`02.${name}`));
  if (button === null) throw new Error(`시기 항목 단추가 없다: ${name}`);
  return button;
}

describe("결과 화면 분석 이벤트", () => {
  it("TC-type-variety-014 개인 결과 화면이 그려지면 result_view 가 한 번 난다", async () => {
    const { page } = await prepareResult();
    const before = installUnconsentedProbe("undecided");
    render(await page());
    await settle();
    expect(callsOf(before, "result_view"), "동의 전 이벤트").toEqual([]);
    cleanup();
    before.restore();
    unconsented = null;

    const probe = installProbe();
    const { rerender } = render(await page());
    await waitFor(() => expect(callsOf(probe, "result_view").length, "연 뒤의 이벤트 수").toBeGreaterThan(0));
    rerender(await page());
    await settle();
    const views = callsOf(probe, "result_view");
    expect(views, "다시 그린 뒤의 이벤트").toHaveLength(1);
    const inDump = (await pageBefore()).events.find(({ name }) => name === "result_view");
    expect(Object.keys(customParams(views[0]!)).sort(), "매개변수 이름").toEqual(inDump?.paramNames);
  });

  it("TC-type-variety-015 같은 세션에서 아니다 뒤 맞다로 바꾸면 마지막 trait_feedback 의 value 가 yes 다", async () => {
    const { bridge: reactions, page } = await prepareResult();
    const probe = installProbe();
    const { container } = render(await page());
    await settle();

    const valuesOf = () => feedbackOf(probe).map(({ value }) => value);
    press(timingButton(container, "timing_no"));
    await waitFor(() => expect(valuesOf(), "첫 답").toEqual(["no"]));
    await settle();
    press(timingButton(container, "timing_yes"));
    await waitFor(() => expect(valuesOf(), "바꾼 답").toEqual(["no", "yes"]));
    await settle();

    reactions.offline();
    press(timingButton(container, "timing_no"));
    await waitFor(() => expect(byKey(container, epicKey("02.timing_error")), "저장 실패 표시").not.toBeNull());
    await settle();
    expect(valuesOf(), "저장에 실패한 뒤의 이벤트").toEqual(["no", "yes"]);
  });

  it("TC-type-variety-016 결과 항목 반응 저장이 성공하면 trait_feedback 이 한 번 나고 매개변수에 개인 값과 칸 값이 없다", async () => {
    const { page } = await prepareResult();
    // 아직 고르지 않은 방문자의 이벤트는 쌓였다가 허용 뒤에 나간다(기존 계약). 그래서 거부한 상태에서 시작한다.
    const probe = installUnconsentedProbe("denied");
    const { container } = render(await page());
    await settle();

    press(timingButton(container, "timing_yes"));
    await waitFor(() => expect(byKey(container, epicKey("02.timing_saved")), "저장됨 표시").not.toBeNull());
    await settle();
    expect(eventCalls(probe), "동의 전 이벤트").toEqual([]);

    probe.grantConsent();
    await settle();
    press(timingButton(container, "timing_no"));
    await waitFor(() => expect(feedbackOf(probe).length, "동의 뒤 이벤트 수").toBeGreaterThan(0));
    await settle();
    expect(feedbackOf(probe), "동의 뒤 이벤트").toEqual([{ axis: "E2", value: "no" }]);

    const { input } = PAGE;
    const cell = (await loadTypeVariety()).birthCellOutput(input);
    const personal = [input.gender, input.time, input.lat, input.lon, "서울"].map(String);
    const leaks = callsOf(probe, "trait_feedback").flatMap(({ params }) => [
      ...leakedValues(params ?? {}, input, cell),
      ...Object.entries(params ?? {}).filter(([, value]) => personal.includes(String(value))).map(([name]) => `${name}: 개인 값`),
    ]);
    expect(leaks, "매개변수에 드러난 개인 값과 칸 값").toEqual([]);
  });

  it("TC-type-variety-017 접힌 구획을 펼치면 구획마다 처음 한 번 result_section_open 이 난다", async () => {
    const { page } = await prepareResult();
    const probe = installProbe();
    const { container } = render(await page());
    await settle();

    const closed = allByKey(container, SECTION_TOGGLE_KEY).filter((toggle) => toggle.getAttribute("aria-expanded") === "false");
    expect(closed.length, "접힌 구획 수").toBeGreaterThanOrEqual(2);
    const [first, second] = closed as [Element, Element];
    for (const expanded of ["true", "false", "true"]) {
      fireEvent.click(first);
      await settle();
      expect(first.getAttribute("aria-expanded"), "첫 구획의 펼침 상태").toBe(expanded);
    }
    fireEvent.click(second);
    await settle();

    const sections = callsOf(probe, "result_section_open").map((call) => String(customParams(call).section));
    expect(sections, "펼침 이벤트 수").toHaveLength(2);
    expect(new Set(sections).size, "서로 다른 section 값 수").toBe(2);
    const known = (await pageBefore()).sections;
    expect(sections.filter((section) => !known.includes(section)), "바꾸기 전 화면에 없는 구획 이름").toEqual([]);
  });
});

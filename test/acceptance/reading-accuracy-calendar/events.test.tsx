// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** 결과 화면의 분석 이벤트가 그대로인지 본다(TC-014·015·016·017). */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { epicKey } from "../../../integration_test/acceptance/e2-e3-54-23/support/keys";
import { SECTION_TOGGLE_KEY } from "../../../integration_test/acceptance/epic-20261104/support/keys";
import { press } from "../epic-20261104/support/press";
import {
  allByKey,
  byKey,
  customParams,
  eventCalls,
  freshDb,
  installProbe,
  probeCountOfOneEvent,
  settle,
} from "../epic-20261115-i2/support/widget-context";
import { loadReadingAccuracy } from "./support/calendar";
import {
  callsOf,
  feedbackOf,
  installUnconsentedProbe,
  prepareResult,
  removeUnconsentedProbe,
  resetResultScreen,
} from "./support/result-screen";

vi.mock("node:url", async (importOriginal) =>
  (await import("./support/jsdom-file-url")).nodeUrlModuleForJsdom(await importOriginal<typeof import("node:url")>()),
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

/** 바꾸기 전 판에서 `cal-0000` 결과를 열었을 때 접혀 있던 구획이다. 화면에 놓인 순서대로 적는다. */
const FOLDED_SECTIONS: readonly string[] = [
  "love",
  "work",
  "money",
  "life_flow",
  "decade",
  "luck_flow",
  "caution",
  "luck_items",
  "method",
];

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

beforeEach(async () => {
  await freshDb();
});

afterEach(() => resetResultScreen());

afterAll(() => {
  restoreNetwork();
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

function timingButton(root: ParentNode, name: "timing_yes" | "timing_no"): Element {
  const button = byKey(root, epicKey(`02.${name}`));
  if (button === null) throw new Error(`시기 항목 단추가 없다: ${name}`);
  return button;
}

/** 대역이 이벤트를 잡지 못하면 「나가지 않았다」 가 뜻을 잃는다. */
const expectProbeAlive = () => expect(probeCountOfOneEvent(), "GA4 대역이 이벤트를 잡는다").toBe(1);

describe("결과 화면 분석 이벤트", () => {
  it("TC-reading-accuracy-calendar-014 결과 항목 반응 저장이 성공하면 동의 뒤에만 trait_feedback 이 한 번 난다", async () => {
    expectProbeAlive();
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
    // 매개변수가 이 둘뿐이라 생년월일·성별·시각·출생지도 없다.
    expect(feedbackOf(probe), "동의 뒤 이벤트").toEqual([{ axis: "E2", value: "no" }]);
  });

  it("TC-reading-accuracy-calendar-015 같은 세션에서 아니다 뒤 맞다로 바꾸면 마지막 trait_feedback 의 value 가 yes 다", async () => {
    expectProbeAlive();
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

  it("TC-reading-accuracy-calendar-016 개인 결과 화면이 그려지면 result_view 가 한 번 난다", async () => {
    expectProbeAlive();
    const { page } = await prepareResult();
    const before = installUnconsentedProbe("undecided");
    render(await page());
    await settle();
    expect(callsOf(before, "result_view"), "동의 전 이벤트").toEqual([]);
    cleanup();
    removeUnconsentedProbe();

    const probe = installProbe();
    const { rerender } = render(await page());
    await waitFor(() => expect(callsOf(probe, "result_view").length, "연 뒤의 이벤트 수").toBeGreaterThan(0));
    rerender(await page());
    await settle();
    expect(callsOf(probe, "result_view"), "다시 그린 뒤의 이벤트").toHaveLength(1);
  });

  it("TC-reading-accuracy-calendar-017 접힌 구획을 펼치면 구획마다 처음 한 번 result_section_open 이 난다", async () => {
    expectProbeAlive();
    const { page } = await prepareResult();
    const probe = installProbe();
    const { container } = render(await page());
    await settle();

    const closed = allByKey(container, SECTION_TOGGLE_KEY).filter((toggle) => toggle.getAttribute("aria-expanded") === "false");
    expect(closed.length, "접힌 구획 수").toBeGreaterThanOrEqual(2);
    const [first, second, ...rest] = closed as [Element, Element, ...Element[]];
    for (const expanded of ["true", "false", "true"]) {
      fireEvent.click(first);
      await settle();
      expect(first.getAttribute("aria-expanded"), "첫 구획의 펼침 상태").toBe(expanded);
    }
    fireEvent.click(second);
    await settle();

    const sections = () => callsOf(probe, "result_section_open").map((call) => customParams(call).section);
    expect(sections(), "펼침 이벤트 수").toHaveLength(2);
    expect(new Set(sections()).size, "서로 다른 section 값 수").toBe(2);

    // 구획 DOM 에 이름이 없어 남은 구획도 펼쳐 이벤트 값으로 이름 목록을 얻는다.
    for (const toggle of rest) fireEvent.click(toggle);
    await settle();
    expect(sections(), "접힌 구획 이름 목록").toEqual(FOLDED_SECTIONS);
    const { RESULT_SECTION_KEYS } = await import("@/server/result-view/section-groups");
    expect(FOLDED_SECTIONS.filter((name) => !(RESULT_SECTION_KEYS as readonly string[]).includes(name)), "구획 키 목록에 없는 이름").toEqual([]);
  });
});

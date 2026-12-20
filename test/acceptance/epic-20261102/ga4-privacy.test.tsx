// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * GA4 로 나가는 값에 허용 셋 밖의 값과 생년월일·결과 아이디가 없는지 보는 인수 테스트다. TC-epic-20261102-026 을 본다.
 *
 * 결과 아이디(RID)와 궁합 아이디(MID)는 파일 저장소로 만든다. D1 대역(`sqliteD1`)은 jsdom 의 https 주소에서
 * 이관 파일 경로를 못 풀어서 쓰지 않는다(support/shared.ts 머리 주석). `lib/db` 의 `store()` 가 첫 호출의 저장소를
 * 캐시하고 파일 저장소는 불러올 때의 `process.cwd()` 아래 `.data` 를 쓴다. 그래서 `vi.hoisted` 에서 임시 폴더로 `chdir` 한다.
 * 결제 화면은 구매 기록을 읽는 메서드만 인메모리 대역(open-to-unlock `libDbModule`)으로 바꾼 저장소 위에서 그린다.
 * 머리 단언(`assertHeadGa4`)은 각 시험 첫 줄에서 돈다. RID·MID 가 jsdom 주소와 referrer 에 실제로 든다는 대조가 그다음이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMatchForTest } from "@/components/global-launch/__tests__/locale-screens";
import { AnalyticsLoader } from "@/components/analytics/AnalyticsLoader";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { getHomeMessages } from "@/components/home/messages";
import { submitBirthForm } from "@/components/start-intent/birth-flow";
import { isLocaleEnabled } from "@/i18n/config";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, sanitizePageUrl } from "@/lib/analytics/events";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import {
  BIRTH_FIXTURE,
  BIRTH_FORBIDDEN_STRINGS,
  MEASUREMENT_ID,
  OTU_CONSENT_CHECKBOX,
  OTU_PAY_BUTTON,
  PAID_RESULT,
  React,
  SITE_ORIGIN,
  byKey,
  clearAllCookies,
  epicKey,
  found,
  freshDocument,
  installLocationRecorder,
  mountFlow,
  newStartCalls,
  newStore,
  recordingOpener,
  resetAnalyticsDoubles,
  resetLocationRecorder,
  restoreEnv,
  stubEnglishEnv,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const sandbox = vi.hoisted(() => {
  const fs = process.getBuiltinModule("node:fs");
  const os = process.getBuiltinModule("node:os");
  const path = process.getBuiltinModule("node:path");
  const origin = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-epic-20261102-026-"));
  process.chdir(dir);
  return { origin, dir };
});

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => {
  const original = await importOriginal<{ store: () => object }>();
  const inMemory = (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule.store();
  return {
    ...original,
    store: () => ({
      ...original.store(),
      findPurchase: inMemory.findPurchase,
      recordPurchase: inMemory.recordPurchase,
      markPurchaseRefunded: inMemory.markPurchaseRefunded,
      purgeExpired: inMemory.purgeExpired,
    }),
  };
});
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

/** 이벤트마다 사용자 정의 매개변수로 허용되는 키다. 테스트 계획 TC-026 의 기대값이다. */
const ALLOWED_KEYS = {
  home_view: ["layout"],
  home_card_click: ["card"],
  checkout_view: ["product"],
  purchase_button_click: ["product"],
} as const;
const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

type Probe = ReturnType<typeof installGtagProbe>;
type Ga4Call = { command: string; name?: string; params?: Record<string, unknown> };

const openProbes: Probe[] = [];

beforeEach(() => {
  stubEnglishEnv();
  installBrowserStubs();
});
afterEach(() => {
  for (const probe of openProbes.splice(0)) probe.restore();
  freshDocument();
  resetAnalyticsDoubles();
  resetLocationRecorder();
  removeBrowserStubs();
  clearAllCookies();
  restoreEnv();
  Reflect.deleteProperty(document, "referrer");
  document.title = "";
  window.history.replaceState({}, "", "/");
});
afterAll(async () => {
  process.chdir(sandbox.origin);
  const fs = await import("node:fs");
  fs.rmSync(sandbox.dir, { recursive: true, force: true });
});

/** 머리 단언이다. 대역이 home_view 를 받는지 본다. 이 파일은 문구 상수를 기대값으로 쓰지 않아 문구 대조는 하지 않는다. */
async function assertHeadGa4(): Promise<void> {
  expect(isLocaleEnabled("en"), "머리: 영어가 켜졌다").toBe(true);
  resetAnalyticsForTest();
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  try {
    trackEvent("home_view", { layout: "dashboard" });
    expect(probe.calls.filter((call) => call.command === "event" && call.name === "home_view"), "머리: home_view 이벤트 수").toHaveLength(1);
  } finally {
    probe.restore();
    resetAnalyticsForTest();
  }
}

function dataLayerCalls(): Ga4Call[] {
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  if (!Array.isArray(layer)) return [];
  return layer.map((item) => {
    const [command, name, params] = Array.from(item as ArrayLike<unknown>);
    return { command: String(command), name: typeof name === "string" ? name : undefined, params: params as Record<string, unknown> | undefined };
  });
}

function scriptSrcs(): string[] {
  return Array.from(document.querySelectorAll("script"))
    .map((script) => script.getAttribute("src") ?? "")
    .filter((src) => src !== "");
}

function userKeys(call: Ga4Call): string[] {
  return Object.keys(call.params ?? {}).filter((key) => !GA4_DEFAULT_KEYS.includes(key));
}

describe("TC-epic-20261102-026 GA4 로 나가는 값", () => {
  it("TC-epic-20261102-026 메인·카드·결제 흐름을 돌아도 매개변수는 허용 키뿐이고 수집 요청에 생년월일과 아이디가 없다", async () => {
    await assertHeadGa4();
    const made = await settle(async () => {
      const own = await submitBirthForm({ locale: "ko", start: "match", birth: BIRTH_FIXTURE });
      const pair = await createMatchForTest({ inviterBirthDate: BIRTH_FIXTURE.birthDate, partnerBirthDate: "1992-11-03", locale: "ko" });
      return { rid: own.resultId, mid: pair.matchId };
    });
    expect(made.ok, `RID·MID 만들기${made.ok ? "" : ` 가 던졌다: ${describeError(made.error)}`}`).toBe(true);
    const { rid, mid } = (made as { ok: true; value: { rid: string; mid: string } }).value;

    window.history.replaceState({}, "", `/result/${rid}?start=match`);
    Object.defineProperty(document, "referrer", { configurable: true, get: () => `${SITE_ORIGIN}/match/${mid}` });
    document.title = BIRTH_FIXTURE.birthDate;
    expect(rid, "RID").not.toBe("");
    expect(mid, "MID").not.toBe("");
    expect(window.location.href, "jsdom 주소에 든 RID").toContain(rid);
    expect(document.referrer, "referrer 에 든 MID").toContain(mid);

    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    openProbes.push(probe);
    const recorder = installLocationRecorder();
    render(React.createElement(AnalyticsLoader, { measurementId: MEASUREMENT_ID, siteOrigin: SITE_ORIGIN, consent: "granted" }));
    const dashboard = render(React.createElement(HomeDashboard, { locale: "ko", messages: getHomeMessages("ko"), readingCount: 1235 })).container;
    for (const card of ["01.card_personal", "01.card_group", "01.card_match"] as const) {
      fireEvent.click(found(byKey(dashboard, epicKey(card)), `${card} 카드`));
    }
    const opener = recordingOpener([PAID_RESULT]);
    const checkout = await mountElement(
      () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
      "결제 화면",
    );
    fireEvent.click(found(byKey(checkout, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    fireEvent.click(found(byKey(checkout, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
    const oid = opener.calls[0]?.paymentId ?? "";
    expect(oid, "OID").not.toBe("");

    const calls: Ga4Call[] = probe.calls.length > 0 ? probe.calls : dataLayerCalls();
    const configs = calls.filter((call) => call.command === "config");
    const events = calls.filter((call) => call.command === "event");
    expect(configs.length, "config 호출 수").toBeGreaterThan(0);
    for (const config of configs) {
      expect(config.params?.send_page_view, "config 의 send_page_view").toBe(false);
      expect(config.params?.page_location, "config 의 page_location").toBe(`${SITE_ORIGIN}/result/_`);
    }
    expect(events.map((event) => event.name), "나간 이벤트 이름 차례").toEqual([
      "home_view",
      "home_card_click",
      "home_card_click",
      "home_card_click",
      "checkout_view",
      "purchase_button_click",
    ]);
    for (const event of events) {
      const name = event.name as keyof typeof ALLOWED_KEYS;
      expect(userKeys(event), `${name} 의 사용자 정의 매개변수 키`).toEqual([...ALLOWED_KEYS[name]]);
      expect(ANALYTICS_EVENT_PARAMS[name], `${name} 의 허용 키 상수`).toEqual([...ALLOWED_KEYS[name]]);
    }
    expect(recorder.assign, "카드 이동 횟수").toHaveLength(3);

    const wire = JSON.stringify([calls, dataLayerCalls(), scriptSrcs()]);
    const leaked = [...BIRTH_FORBIDDEN_STRINGS, rid, mid, oid].filter((value) => wire.includes(value));
    expect(leaked, "수집 요청 문자열에 든 금지 값").toEqual([]);
  });

  it("TC-epic-20261102-026 주소 정리 함수는 결과·궁합 아이디와 쿼리·해시를 지우고 다른 사이트는 원점만 남긴다", async () => {
    await assertHeadGa4();

    const cleaned = [
      "https://crossfate.app/result/abc?x=1#y",
      "https://crossfate.app/en/match/m1",
      "https://other.example/p?q=1",
      "",
    ].map((href) => sanitizePageUrl(href, SITE_ORIGIN));

    expect(cleaned, "정리한 주소").toEqual(["https://crossfate.app/result/_", "https://crossfate.app/en/match/_", "https://other.example/", ""]);
  });
});

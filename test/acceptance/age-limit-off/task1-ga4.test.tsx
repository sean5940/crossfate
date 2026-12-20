// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * TC-age-limit-off-005 만 10세 결과 흐름과 만 30세 결과 흐름의 GA4 요청 꼴이 같고 나이 값이 없다(TASK-1).
 *
 * 머리 단언은 GA4 대역 동작(`home_view` 1건)과 TASK-0a 가 채운 `ageOnKst` 픽스처 나이만 본다.
 * 흐름마다 대역을 다시 놓고 (1) 개인 결과 제출 (2) 제출 뒤 이동 경로에서 `ResultViewTracker` (3) 그 결과의 luck-deep 결제 화면에서
 * 동의 칸을 채우고 결제 버튼을 한 번 누른다. 대역 호출 전체와 `window.dataLayer` 항목을 모아 두 흐름을 견준다.
 * 아이 흐름이 결과를 내는지 먼저 단언한다(TASK-1 전에는 여기서 assertion 으로 멈춘다).
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { submitBirthForm } from "@/components/start-intent/birth-flow";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe, type GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { ageOnKst } from "@/server/age-gate/age";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { PAID_RESULT, mountFlow, newStartCalls, newStore, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { AGES_AT_T0, BIRTHS, OTHER_FIELDS, T0, newWorld } from "../../../integration_test/acceptance/age-limit-off/support/world";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/epic-20261102/support/context-parts")).groupReleasedModuleOf(await importOriginal<object>()),
);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/age-limit-off/support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("../../../integration_test/acceptance/age-limit-off/support/world-db")).worldDbModule }));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/age-limit-off/support/world-db")).worldPurchaseStoreModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const MEASUREMENT_ID = "G-TEST1234";
const SITE = "https://crossfate.app";
const PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
const CONSENT_CHECKBOX = "ux.open_to_unlock.04.consent_checkbox";
const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type", "send_to"];
/** 테스트 안 금지 키 목록이다. */
const FORBIDDEN_KEYS = ["birth_date", "birth_year", "age", "age_band", "under_age", "min_age"];

interface Flow {
  name: "child" | "adult";
  birthDate: string;
  forms: string[];
  year: string;
  age: number;
}

const FLOWS: readonly Flow[] = [
  { name: "child", birthDate: BIRTHS.B10, forms: ["2016-05-17", "20160517", "2016.05.17", "2016/05/17", "2016-5-17"], year: "2016", age: AGES_AT_T0.B10 },
  { name: "adult", birthDate: BIRTHS.B30, forms: ["1996-05-17", "19960517", "1996.05.17", "1996/05/17", "1996-5-17"], year: "1996", age: AGES_AT_T0.B30 },
];

interface FlowRecord {
  location: string;
  calls: GtagCall[];
  dataLayer: string[];
  openerCalls: number;
}

type Probe = ReturnType<typeof installGtagProbe>;
const openProbes: Probe[] = [];

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-tc005-secret");
  installBrowserStubs();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0());
  newWorld();
});
afterEach(() => {
  for (const probe of openProbes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  removeBrowserStubs();
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  window.history.replaceState(null, "", "/");
});

function assertProbeWorks(): void {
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

function dataLayerStrings(): string[] {
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
  return layer.map((entry) => {
    try {
      return JSON.stringify(Array.from(entry as ArrayLike<unknown>));
    } catch {
      return String(entry);
    }
  });
}

async function runFlow(flow: Flow): Promise<FlowRecord | null> {
  cleanup();
  resetAnalyticsForTest();
  (window as unknown as { dataLayer?: unknown[] }).dataLayer = [];
  const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
  openProbes.push(probe);

  // (1) 제출.
  const submitted = await settle(() =>
    submitBirthForm({
      locale: "ko",
      birth: { birthDate: flow.birthDate, birthTime: OTHER_FIELDS.time, gender: OTHER_FIELDS.gender, birthPlace: OTHER_FIELDS.placeName, nickname: OTHER_FIELDS.nickname },
    }),
  );
  expect(submitted.ok ? "ok" : describeError(submitted.error), `${flow.name} 흐름 제출이 결과를 낸다`).toBe("ok");
  if (!submitted.ok) return null;
  const { resultId, location } = submitted.value;

  // (2) 제출 뒤 이동 경로에서 결과 보기 추적.
  window.history.replaceState(null, "", location);
  expect(window.location.href, `${flow.name} 이동 주소`).toBe(`${SITE}${location}`);
  const reading = await getResultReadingSource().reading(resultId, "ko", T0());
  expect(reading, `${flow.name} 결과 읽기`).not.toBeNull();
  render(React.createElement(ResultViewTracker, { typeKey: reading?.typeKey ?? "" }));

  // (3) 그 결과의 luck-deep 결제 화면에서 결제 버튼을 한 번 누른다.
  window.history.replaceState(null, "", `/result/${resultId}/checkout`);
  const opener = recordingOpener([PAID_RESULT]);
  const root = await mountElement(
    () => mountFlow({ product: "luck-deep", subjectId: resultId, locale: "ko", renderCountry: "KR", store: newStore(), opener, startCalls: newStartCalls() }),
    `${flow.name} 결제 화면`,
  );
  const consent = root.querySelector(`[data-ux-key="${CONSENT_CHECKBOX}"]`);
  expect(consent, `${flow.name} 동의 칸`).not.toBeNull();
  if (consent !== null) fireEvent.click(consent);
  const pay = root.querySelector(`[data-ux-key="${PAY_BUTTON}"]`);
  expect(pay, `${flow.name} 결제 버튼`).not.toBeNull();
  if (pay !== null) fireEvent.click(pay);
  await waitFor(() => expect(opener.calls.length).toBeGreaterThan(0), { timeout: 3000 }).catch(() => undefined);
  await new Promise((resolve) => setTimeout(resolve, 100));

  return { location, calls: [...probe.calls], dataLayer: dataLayerStrings(), openerCalls: opener.calls.length };
}

function events(record: FlowRecord, name?: string): GtagCall[] {
  return record.calls.filter((call) => call.command === "event" && (name === undefined || call.name === name));
}

function customKeys(call: GtagCall): string[] {
  return Object.keys(call.params ?? {})
    .filter((key) => !GA4_DEFAULT_KEYS.includes(key))
    .sort();
}

/** 이벤트 이름마다 사용자 정의 매개변수 키 집합이다. */
function shape(record: FlowRecord): Record<string, string[][]> {
  const out: Record<string, string[][]> = {};
  for (const call of events(record)) (out[call.name ?? ""] ??= []).push(customKeys(call));
  return out;
}

function leaks(record: FlowRecord, flow: Flow): string[] {
  const found: string[] = [];
  const texts: string[] = [...record.dataLayer];
  for (const call of record.calls) {
    for (const [key, value] of Object.entries(call.params ?? {})) {
      if (FORBIDDEN_KEYS.includes(key)) found.push(`금지 키 ${call.name ?? call.command}.${key}`);
      if (typeof value === "function") continue;
      if (value === flow.age || value === String(flow.age)) found.push(`나이 값 ${call.name ?? call.command}.${key}`);
      texts.push(typeof value === "string" ? value : (JSON.stringify(value) ?? ""));
    }
  }
  for (const text of texts) {
    for (const needle of [...flow.forms, flow.year]) if (text.includes(needle)) found.push(`「${needle}」 이 든 값: ${text.slice(0, 80)}`);
  }
  for (const needle of [...flow.forms, flow.year]) if (record.location.includes(needle)) found.push(`이동 경로에 「${needle}」`);
  return found;
}

describe("TC-age-limit-off-005 GA4 요청 꼴", () => {
  it("TC-age-limit-off-005 만 10세 흐름과 만 30세 흐름의 GA4 이벤트 이름·매개변수 키가 같고 생년월일·연도·나이 값이 없다", async () => {
    assertProbeWorks();
    for (const flow of FLOWS) expect(ageOnKst(flow.birthDate, T0()), `ageOnKst(${flow.name})`).toBe(flow.age);

    const records: Record<string, FlowRecord> = {};
    for (const flow of FLOWS) {
      const record = await runFlow(flow);
      if (record === null) throw new Error(`${flow.name} 흐름이 기록 없이 끝났다`);
      records[flow.name] = record;
    }
    const child = records.child as FlowRecord;
    const adult = records.adult as FlowRecord;

    for (const [name, record] of [["child", child], ["adult", adult]] as const) {
      const clicks = events(record, "purchase_button_click");
      expect(
        { resultView: events(record, "result_view").length, purchaseClick: clicks.length, product: clicks[0]?.params?.product, opener: record.openerCalls },
        `${name} 흐름 이벤트`,
      ).toEqual({ resultView: 1, purchaseClick: 1, product: "luck-deep", opener: 1 });
    }
    expect(Object.keys(shape(child)).sort(), "두 흐름의 이벤트 이름 집합").toEqual(Object.keys(shape(adult)).sort());
    expect(shape(child), "이벤트별 사용자 정의 매개변수 키 집합").toEqual(shape(adult));
    for (const flow of FLOWS) expect(leaks(records[flow.name] as FlowRecord, flow), `${flow.name} 흐름의 나이 신호`).toEqual([]);
  });
});

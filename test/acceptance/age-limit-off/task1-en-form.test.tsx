// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * TC-age-limit-off-002 영어판에서 만 13세 미만은 13 을 밝힌 안내로 거절되고 만 13세는 결과가 된다(TASK-1).
 *
 * 머리 단언은 TASK-0a 가 채운 `AGE_LIMIT_OFF_UX_KEYS`·`ageOnKst` 와 영어 문맥만 견준다. 스위치 값은 두지 않는다.
 * 폼 렌더: 테스트 계획은 개인 결과 폼 컴포넌트에 `minAge: minAgeFor('en', getAgeGateConfig())` 를 넘겨 그리라고 한다.
 * 여기서는 그 값을 넘기는 운영 개인 결과 입력 페이지(서버 컴포넌트)를 그대로 그린다. 같은 값이 폼에 가고
 * TASK-1 전 폼 props 시그니처에 기대지 않는다(task N절 남은 위험). 서버 액션은 실제 `createReading` 이다.
 * 결과가 되면 서버 액션이 `redirect` 를 던지므로 오류 경계로 받아 화면이 깨져도 시험은 행 수로 본다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BirthPage from "@/app/[locale]/birth/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { ageOnKst } from "@/server/age-gate/age";
import { minAgeFor } from "@/server/age-gate/age-gate-config";
import { getAgeGateConfig } from "@/server/age-gate/age-gate-source";
import { underAgeNoticeText, type UnderAgeMessages } from "@/server/age-gate/notice";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { renderStreamDocument } from "../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { fold } from "../../../integration_test/acceptance/age-limit-off/support/text";
import {
  AGES_AT_T0,
  BIRTHS,
  OTHER_FIELDS,
  T0,
  clearWorldCookies,
  newWorld,
  rowCounts,
  submitPersonal,
  worldDb,
} from "../../../integration_test/acceptance/age-limit-off/support/world";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

/** 기대 문구다(UX-age-limit-off-01 3절, ADR-0036 2.3 틀에 13). */
const EN_NOTICE_13 = "Readings are only available for people aged 13 or older. Please check the date of birth.";
const SUBMIT_KEY = "ux.epic_20261104.02.submit_button";
const BIRTH_FIELD_KEY = "ux.epic_20261104.02.birth_field";
/** UTC 날짜가 11-19 인 KST 시각이다. */
const T_EARLY = "2026-11-20T00:30:00+09:00";

beforeEach(() => {
  vi.unstubAllEnvs();
  stubGlobalLaunchEnv();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-tc002-secret");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0());
  newWorld();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  restoreEnv();
});

class Boundary extends React.Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

interface FormRun {
  added: number;
  notices: Element[];
  dateInvalid: string | null;
}

/** 새로 그린 영어 입력 페이지에 생년월일을 넣고 제출 버튼을 누른 뒤 진행이 끝날 때까지 기다린다. */
async function submitForm(birthDate: string): Promise<FormRun> {
  clearWorldCookies();
  const before = (await rowCounts()).readings;
  const page = await BirthPage({ params: Promise.resolve({ locale: "en" }), searchParams: Promise.resolve({}) });
  const { container } = render(React.createElement(Boundary, null, withI18nProvider("en", page)));
  const form = container.querySelector("form");
  expect(form, "영어 입력 페이지 form").not.toBeNull();
  const values: Record<string, string> = { date: birthDate, time: OTHER_FIELDS.time, gender: OTHER_FIELDS.gender, nickname: OTHER_FIELDS.nickname };
  for (const [name, value] of Object.entries(values)) {
    for (const field of Array.from(form?.querySelectorAll<HTMLInputElement>(`[name="${name}"]`) ?? [])) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else fireEvent.change(field, { target: { value } });
    }
  }
  const button = container.querySelector(`[data-ux-key="${SUBMIT_KEY}"]`);
  expect(button, `제출 버튼(${SUBMIT_KEY})`).not.toBeNull();
  if (button !== null) fireEvent.click(button);
  // 진행 표시가 사라질 때까지: 오류 표시가 생기거나 결과 행이 생기거나 오류 경계가 화면을 거둔다.
  await waitFor(
    async () => {
      const settled = container.querySelector("#birth-error") !== null || (await rowCounts()).readings > before || container.querySelector("form") === null;
      expect(settled).toBe(true);
    },
    { timeout: 5000 },
  ).catch(() => undefined);
  const run: FormRun = {
    added: (await rowCounts()).readings - before,
    notices: Array.from(container.querySelectorAll(`[data-ux-key="${AGE_LIMIT_OFF_UX_KEYS.underAgeNotice}"]`)),
    dateInvalid: container.querySelector(`[data-ux-key="${BIRTH_FIELD_KEY}"]`)?.getAttribute("aria-invalid") ?? container.querySelector('[name="date"]')?.getAttribute("aria-invalid") ?? null,
  };
  return run;
}

async function latestReadingId(): Promise<string> {
  return (await worldDb().prepare("select id from readings order by rowid desc limit 1").first<{ id: string }>())?.id ?? "";
}

async function expectResultOpens(what: string): Promise<void> {
  const rid = await latestReadingId();
  const page = await settle(() => renderStreamDocument(resultPageElement("en", rid)));
  expect(page.ok ? "ok" : describeError(page.error), `${what} 결과 화면 렌더`).toBe("ok");
  if (page.ok) {
    expect(fold(page.value.document.querySelector("main")?.textContent).length, `${what} 결과 화면 본문`).toBeGreaterThan(0);
    page.value.close();
  }
}

describe("TC-age-limit-off-002 영어판 만 13세 기준", () => {
  it("TC-age-limit-off-002 영어판 폼에서 만 12세는 13 을 밝힌 안내로 거절되고 만 13세는 KST 날짜로 결과가 된다", async () => {
    expect(AGE_LIMIT_OFF_UX_KEYS.underAgeNotice).toBe("ux.age_limit_off.01.under_age_notice");
    expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
    expect(process.env.AGE_GATE_EN, "AGE_GATE_EN 을 두지 않는다").toBeUndefined();
    expect(ageOnKst(BIRTHS.B12e, T0()), "ageOnKst(B12e)").toBe(AGES_AT_T0.B12e);
    expect(ageOnKst(BIRTHS.B13e, T0()), "ageOnKst(B13e)").toBe(AGES_AT_T0.B13e);
    expect(ageOnKst(BIRTHS.B13e, new Date(T_EARLY)), "ageOnKst(B13e, 00:30 KST)").toBe(13);

    expect(minAgeFor("en", getAgeGateConfig()), "minAgeFor('en', getAgeGateConfig())").toBe(13);

    // (1) B12e 거절.
    const rejected = await submitForm(BIRTHS.B12e);
    expect(rejected.added, "B12e 결과 행 증가").toBe(0);
    expect(rejected.notices.length, "01.under_age_notice 요소 수").toBe(1);
    const notice = rejected.notices[0];
    const text = fold(notice?.textContent);
    expect({ role: notice?.getAttribute("role"), text }).toEqual({ role: "alert", text: EN_NOTICE_13 });
    expect(text).toBe(underAgeNoticeText(13, getMessages("en").ui.errors as unknown as UnderAgeMessages));
    expect(text).toContain("13");
    expect(text).not.toContain("14");
    expect(rejected.dateInvalid, "생년월일 칸 aria-invalid").toBe("true");
    cleanup();

    // (2) B13e 결과.
    const accepted = await submitForm(BIRTHS.B13e);
    expect({ added: accepted.added, notices: accepted.notices.length }, "B13e(T0)").toEqual({ added: 1, notices: 0 });
    cleanup();
    await expectResultOpens("B13e(T0)");

    // (3) UTC 날짜가 하루 앞인 KST 00:30.
    vi.setSystemTime(new Date(T_EARLY));
    const early = await submitForm(BIRTHS.B13e);
    expect({ added: early.added, notices: early.notices.length }, "B13e(00:30 KST)").toEqual({ added: 1, notices: 0 });
    cleanup();
    await expectResultOpens("B13e(00:30 KST)");

    // (4) 같은 두 시각에 처리기를 직접 부른다.
    for (const at of [T0(), new Date(T_EARLY)]) {
      vi.setSystemTime(at);
      const before = (await rowCounts()).readings;
      const child = await submitPersonal("en", BIRTHS.B12e);
      expect({ ok: child.ok, added: (await rowCounts()).readings - before }, `${at.toISOString()} B12e 처리기`).toEqual({ ok: false, added: 0 });
      const teen = await submitPersonal("en", BIRTHS.B13e);
      expect(teen.ok, `${at.toISOString()} B13e 처리기`).toBe(true);
    }
  });
});

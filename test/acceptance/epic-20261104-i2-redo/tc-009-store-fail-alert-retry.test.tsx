// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 저장 실패와 연결 끊김이면 값을 지킨 채 폼 안 알림을 보이고 다시 낼 수 있는지 본다(TC-009).
 *
 * 저장소 오류 상태 값: 테스트 계획은 `submitInviteFormForTest(... store: 'fail')` 가 돌려준 `state` 를 쓰라고 한다.
 * 그 관측 꼴(`FormSubmitObservation`)에는 `state` 칸이 없다. 그래서 먼저 그 호출로 저장소 실패(`kind: 'store'`)를 단언하고
 * 같은 저장소 대역(`@/lib/store` 의 `saveMatch` 거부, 그 도움 함수의 'fail' 과 같은 방식)을 건 채 운영 `createMatch(formData)` 를 불러 받은 `state` 를 쓴다.
 * `formData` 는 같은 초대 화면을 그려 P2 를 넣은 폼에서 만든다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { InviteSubmitResult } from "@/components/invite/InviteFormClient";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import * as storeModule from "@/lib/store";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useOtherBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { createResult, P1, P2_INVITE_VALUES, resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { assertGa4HeadAlive, customParams, eventCalls, installGa4, type Ga4Probe } from "../epic-20261104/support/shared";
import { fillForm, inviteFormParts } from "./support/invite-form";
import { allByKey, settleEffects, SUBMIT_BUTTON, SUBMIT_ERROR } from "./support/widget";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** 화면 명세 UX-epic-20261104-i2-redo-03 3절 문구다. */
const SUBMIT_ERROR_KO = "궁합을 만들지 못했어요. 넣은 값은 그대로 있으니 다시 눌러 주세요.";

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.restoreAllMocks();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  vi.unstubAllGlobals();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type FirstCall = { label: string; first: () => Promise<InviteSubmitResult> };

/** 한 판을 그려 제출·알림·다시 제출을 본다. */
async function runCase({ label, first }: FirstCall): Promise<void> {
  const probe = installGa4();
  probes.push(probe);
  const { inviteClientElementForTest } = await import("@/test-support/epic-20261104-i2-redo");
  let calls = 0;
  const submit = (): Promise<InviteSubmitResult> => {
    calls += 1;
    return calls === 1 ? first() : Promise.resolve({ ok: true, matchPath: "/match/y" });
  };
  const { element, navigations } = inviteClientElementForTest({ role: "guest", submit });
  const { container } = render(element);
  await settleEffects();
  expect(allByKey(container, SUBMIT_ERROR), `${label} 렌더 직후 SUBMIT_ERROR 수`).toHaveLength(0);

  const parts = inviteFormParts(container, label);
  fillForm(parts.form, P2_INVITE_VALUES);
  const birthValue = P2_INVITE_VALUES.date ?? "";
  expect(birthValue, `${label} P2 생년월일 값`).not.toBe("");
  expect(parts.birth.value, `${label} 넣은 생년월일 값`).toBe(birthValue);
  fireEvent.submit(parts.form);
  await waitFor(() => expect(calls, `${label} 첫 제출 호출`).toBe(1));
  await waitFor(() => expect(allByKey(container, SUBMIT_ERROR), `${label} 첫 제출 뒤 SUBMIT_ERROR 수`).toHaveLength(1));
  await settleEffects();

  const alert = allByKey(container, SUBMIT_ERROR)[0] as HTMLElement;
  expect(alert.getAttribute("role"), `${label} 알림 role`).toBe("alert");
  expect((alert.textContent ?? "").replace(/\s+/g, " ").trim(), `${label} 알림 글`).toBe(SUBMIT_ERROR_KO);
  const after = inviteFormParts(container, `${label} 첫 제출 뒤`);
  expect(after.form.contains(alert), `${label} 알림이 같은 폼 안`).toBe(true);
  const ordered = Array.from(after.form.querySelectorAll<HTMLElement>(`[data-ux-key="${SUBMIT_ERROR}"], [data-ux-key="${SUBMIT_BUTTON}"]`)).map((element) =>
    element.getAttribute("data-ux-key"),
  );
  expect(ordered, `${label} 문서 순서에서 알림이 06.submit_button 바로 앞`).toEqual([SUBMIT_ERROR, SUBMIT_BUTTON]);
  expect(after.birth.value, `${label} 06.birth_field 값`).toBe(birthValue);
  expect(after.submit.disabled, `${label} 06.submit_button disabled`).toBe(false);
  expect(eventCalls(probe).filter((call) => call.name === "invite_submit"), `${label} 첫 제출 뒤 invite_submit`).toHaveLength(0);
  expect(navigations, `${label} 첫 제출 뒤 이동`).toHaveLength(0);

  fireEvent.submit(after.form);
  await waitFor(() => expect(navigations, `${label} 다시 낸 제출 뒤 이동`).toHaveLength(1));
  await settleEffects();
  expect(navigations, `${label} 다시 낸 제출 뒤 이동 주소`).toEqual(["/match/y"]);
  expect(
    eventCalls(probe)
      .filter((call) => call.name === "invite_submit")
      .map(customParams),
    `${label} 다시 낸 제출 뒤 invite_submit`,
  ).toEqual([{ role: "guest" }]);

  cleanup();
  vi.unstubAllGlobals();
  for (const earlier of probes.splice(0).reverse()) earlier.restore();
}

describe("초대 저장 실패 알림", () => {
  it("TC-epic-20261104-i2-redo-009 저장 실패와 연결 끊김이면 값을 지킨 채 폼 안 알림을 보이고 다시 낼 수 있다", async () => {
    assertGa4HeadAlive();
    const { invitePageElement, seedInviteForTest, submitInviteFormForTest } = await import("@/test-support/epic-20261104");
    const { resultId } = await createResult(P1);
    const { inviteId } = await seedInviteForTest("ko", resultId);

    // (나) 첫 호출이 거부된다(연결 끊김).
    await runCase({ label: "(나) 거부 판", first: () => Promise.reject(new Error("연결 끊김(시험 대역)")) });

    // (가) 저장소 오류 상태
    const observed = await submitInviteFormForTest({ locale: "ko", inviteId, values: P2_INVITE_VALUES, store: "fail" });
    expect(observed.outcome.ok, "저장소 실패 제출의 outcome.ok").toBe(false);
    expect(observed.outcome.ok ? [] : observed.outcome.errors.map((error) => error.kind), "저장소 실패 제출의 오류 종류").toContain("store");

    useOtherBrowser(resultId, "none");
    const page = render(await invitePageElement("ko", inviteId));
    await settleEffects();
    const pageParts = inviteFormParts(page.container, "저장소 오류 상태를 만들 초대 화면");
    fillForm(pageParts.form, P2_INVITE_VALUES);
    const formData = new FormData(pageParts.form);
    cleanup();
    const { createMatch } = await import("@/app/actions");
    const saveMatch = vi.spyOn(storeModule, "saveMatch").mockRejectedValue(new Error("저장소 쓰기 실패(시험 대역)"));
    const returned = await settle(() => createMatch(formData));
    saveMatch.mockRestore();
    expect(returned.ok, `저장소 쓰기 실패 중 createMatch 가 던지지 않고 값을 돌려준다 ${returned.ok ? "" : describeError(returned.error)}`).toBe(true);
    const result = returned.ok ? returned.value : null;
    expect(result?.ok, "저장소 쓰기 실패 중 createMatch 의 ok").toBe(false);
    if (result === null || result.ok) return;
    const state = result.state;

    await runCase({ label: "(가) 저장소 오류 판", first: () => Promise.resolve({ ok: false, state }) });
  });
});

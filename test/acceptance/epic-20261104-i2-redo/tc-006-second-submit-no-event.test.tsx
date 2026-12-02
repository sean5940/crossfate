// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 두 번째 제출은 invite_submit 없이 같은 궁합으로 가고 성공 뒤에는 폼이 다시 켜지지 않는지 본다(TC-006).
 * (가) 운영 제출 처리기를 그대로 부르는 초대 화면(`invitePageElement`)을 받은 사람 문맥에서 두 번 그려 같은 값을 낸다.
 * (나) `inviteClientElementForTest` 에 `created: false` 판·`created` 없는 판·응답을 붙잡아 둔 판을 넘긴다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import type { InviteSubmitResult } from "@/components/invite/InviteFormClient";

import { resetEpicContext, useOtherBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { createResult, P1, P2_INVITE_VALUES, resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { assertGa4HeadAlive, customParams, eventCalls, installGa4, installLocationRecorder, resetLocationRecorder, type Ga4Probe } from "../epic-20261104/support/shared";
import { fillForm, inviteFormParts, logGtagEvents } from "./support/invite-form";
import { INVITE_FORM, byKey, must, settleEffects } from "./support/widget";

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

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  vi.useRealTimers();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetLocationRecorder();
  vi.unstubAllGlobals();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const TEN_SECONDS = 10_000;

async function advance(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function submits(probe: Ga4Probe) {
  return eventCalls(probe).filter((call) => call.name === "invite_submit");
}

describe("초대 두 번째 제출", () => {
  it("TC-epic-20261104-i2-redo-006 두 번째 제출은 invite_submit 없이 같은 궁합으로 가고 성공 뒤에는 폼이 다시 켜지지 않는다", async () => {
    assertGa4HeadAlive();
    const { invitePageElement, seedInviteForTest } = await import("@/test-support/epic-20261104");
    const { resultId } = await createResult(P1);
    const { inviteId } = await seedInviteForTest("ko", resultId);

    // (나) created: false 판
    {
      const probe = installGa4();
      probes.push(probe);
      const { inviteClientElementForTest } = await import("@/test-support/epic-20261104-i2-redo");
      const { element, navigations } = inviteClientElementForTest({ role: "guest", submit: async () => ({ ok: true, matchPath: "/match/x", created: false }) });
      const { container } = render(element);
      await settleEffects();
      const parts = inviteFormParts(container, "(나) created:false 판");
      fillForm(parts.form, P2_INVITE_VALUES);
      fireEvent.submit(parts.form);
      await waitFor(() => expect(navigations, "(나) created:false 판 이동").toHaveLength(1));
      await settleEffects();
      expect(navigations, "(나) created:false 판 이동 주소").toEqual(["/match/x"]);
      expect(submits(probe), "(나) created:false 판 invite_submit").toHaveLength(0);
      cleanup();
      vi.unstubAllGlobals();
      for (const earlier of probes.splice(0).reverse()) earlier.restore();
    }

    // (나) created 칸 없는 판
    {
      const probe = installGa4();
      probes.push(probe);
      const { inviteClientElementForTest } = await import("@/test-support/epic-20261104-i2-redo");
      const { element, navigations } = inviteClientElementForTest({ role: "guest", submit: async () => ({ ok: true, matchPath: "/match/x" }) });
      const order = logGtagEvents(() => navigations.length);
      const { container } = render(element);
      await settleEffects();
      const parts = inviteFormParts(container, "(나) created 없는 판");
      fillForm(parts.form, P2_INVITE_VALUES);
      fireEvent.submit(parts.form);
      await waitFor(() => expect(navigations, "(나) created 없는 판 이동").toHaveLength(1));
      await settleEffects();
      expect(submits(probe).map(customParams), "(나) created 없는 판 invite_submit").toEqual([{ role: "guest" }]);
      expect(order.filter((entry) => entry.name === "invite_submit").map((entry) => entry.navigationsBefore), "(나) invite_submit 때 이미 있던 이동 수").toEqual([0]);
      cleanup();
      vi.unstubAllGlobals();
      for (const earlier of probes.splice(0).reverse()) earlier.restore();
    }

    // (나) 응답을 붙잡아 둔 판
    {
      const { inviteClientElementForTest } = await import("@/test-support/epic-20261104-i2-redo");
      const held = new Promise<InviteSubmitResult>(() => {});
      const { element } = inviteClientElementForTest({ role: "guest", submit: () => held });
      const { container } = render(element);
      await settleEffects();
      const parts = inviteFormParts(container, "(나) 붙잡아 둔 판");
      fillForm(parts.form, P2_INVITE_VALUES);
      vi.useFakeTimers({ shouldAdvanceTime: true });
      fireEvent.submit(parts.form);
      await settleEffects();
      const read = () => {
        const now = inviteFormParts(container, "(나) 붙잡아 둔 판");
        return {
          busy: must(byKey(container, INVITE_FORM), "(나) 06.invite_form").getAttribute("aria-busy"),
          readOnly: now.birth.readOnly,
          disabled: now.submit.disabled,
        };
      };
      expect(read(), "(나) 응답을 기다리는 동안 폼·입력·버튼").toEqual({ busy: "true", readOnly: true, disabled: true });
      await advance(TEN_SECONDS);
      expect(read(), "(나) 10초 뒤에도 폼·입력·버튼").toEqual({ busy: "true", readOnly: true, disabled: true });
      vi.useRealTimers();
      cleanup();
      vi.unstubAllGlobals();
    }

    // (가) 운영 제출 처리기
    {
      const probe = installGa4();
      probes.push(probe);
      useOtherBrowser(resultId, "none");
      const recorder = installLocationRecorder();

      const first = render(await invitePageElement("ko", inviteId));
      await settleEffects();
      const firstParts = inviteFormParts(first.container, "(가) 첫 화면");
      fillForm(firstParts.form, P2_INVITE_VALUES);
      // 제출 전에 켠다. 제출 중 컴포넌트가 거는 타이머가 가짜 시계에 걸려야 10초 넘기기가 그 타이머를 돌린다.
      // shouldAdvanceTime 이라 서버 처리(시험 D1)는 실제 시간대로 흘러간다.
      vi.useFakeTimers({ shouldAdvanceTime: true });
      fireEvent.submit(firstParts.form);
      await waitFor(() => expect(recorder.assign, "(가) 첫 제출 뒤 이동").toHaveLength(1), { timeout: 10_000 });
      await advance(TEN_SECONDS);
      expect(inviteFormParts(first.container, "(가) 첫 화면 10초 뒤").submit.disabled, "(가) 첫 제출 10초 뒤 06.submit_button disabled").toBe(true);
      vi.useRealTimers();
      first.unmount();

      const second = render(await invitePageElement("ko", inviteId));
      await settleEffects();
      const secondParts = inviteFormParts(second.container, "(가) 두 번째 화면");
      fillForm(secondParts.form, P2_INVITE_VALUES);
      fireEvent.submit(secondParts.form);
      await waitFor(() => expect(recorder.assign, "(가) 두 번째 제출 뒤 이동").toHaveLength(2), { timeout: 10_000 });
      await settleEffects();

      expect(submits(probe).map(customParams), "(가) invite_submit").toEqual([{ role: "guest" }]);
      expect(recorder.assign[1], "(가) 두 이동 주소가 같다").toBe(recorder.assign[0]);
      expect(recorder.assign[0] ?? "", "(가) 이동 주소").toMatch(/\/match\//);
    }
  });
});

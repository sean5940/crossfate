// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 초대 화면을 보면 `invite_view` 가, 맞는 제출이 끝나면 `invite_submit` 이 역할 값과 함께 GA4 로 나가는지 본다.
 * 화면은 `invitePageElement` 를 jsdom 에 그대로 그리고 제출은 그린 폼이 받은 운영 제출 처리기를 그대로 부른다.
 * GA4 대역은 동의한 상태(`granted`)이고 `window.gtag` 를 감싸 이벤트 이름을 기록기에 쌓아 `location.assign` 과 앞뒤를 견준다.
 * 새 이벤트가 아직 없는 TASK-0a 스텁 위에서는 이벤트 목록 단언에서 실패하는 것이 정상이다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useCreatorBrowser, useOtherBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { assertInviteCopy } from "../../../integration_test/acceptance/epic-20261104/support/copy-heads";

import {
  P1,
  P2_INVITE_VALUES,
  assertGa4HeadAlive,
  byKey,
  createEventLog,
  createResult,
  customParams,
  epicKey,
  eventCalls,
  installGa4,
  installLocationRecorder,
  matchIdFromPath,
  resetFixtureWorld,
  resetLocationRecorder,
  type Ga4Probe,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).recordedNavigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0)) probe.restore();
  resetAnalyticsForTest();
  resetLocationRecorder();
  resetEpicContext();
  document.body.innerHTML = "";
});

type Gtag = (...args: unknown[]) => void;
type EventLog = ReturnType<typeof createEventLog>;

/** GA4 대역을 놓고 `window.gtag` 를 감싸 이벤트 이름을 기록기에 쌓는다. 쌓는 이름은 `gtag.event:<이름>` 이다. */
function installLoggedGa4(log: EventLog): Ga4Probe {
  assertGa4HeadAlive();
  const probe = installGa4();
  probes.push(probe);
  const host = window as unknown as { gtag: Gtag };
  const inner = host.gtag;
  host.gtag = (...args) => {
    if (args[0] === "event") log.add(`gtag.event:${String(args[1])}`);
    inner(...args);
  };
  return probe;
}

function entry() {
  return import("@/test-support/epic-20261104");
}

/** 보낸 이벤트 가운데 이름이 같은 것이다. */
function callsNamed(probe: Ga4Probe, name: string) {
  return eventCalls(probe).filter((call) => call.name === name);
}

/** 이벤트가 보이도록 효과가 돌 시간을 준다. 보낸 이벤트가 없는 것을 단언하기 전에 쓴다. */
async function settleEffects(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));
}

/** 브라우저처럼 그린 폼에 이벤트로 값을 넣는다. 제어되는 라디오·체크 상자는 눌러서 바꾼다. */
function fillForm(form: HTMLFormElement, values: Readonly<Record<string, string>>): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    expect(fields.length, `폼 칸 ${name}`).toBeGreaterThan(0);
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

async function seedInvite(): Promise<{ resultId: string; inviteId: string }> {
  const { seedInviteForTest } = await entry();
  const { resultId } = await createResult(P1);
  const { inviteId } = await seedInviteForTest("ko", resultId);
  return { resultId, inviteId };
}

describe("초대 화면 이벤트", () => {
  it("TC-epic-20261104-041 받은 사람이 초대 화면을 보면 invite_view 가 guest 로 나가고 잘못된 제출은 invite_submit 이 없고 맞는 제출은 invite_submit 이 guest 로 나간 뒤 궁합 주소로 이동한다", async () => {
    const log = createEventLog();
    const probe = installLoggedGa4(log);
    await assertInviteCopy();
    const { resultId, inviteId } = await seedInvite();
    useOtherBrowser(resultId, "none");
    const recorder = installLocationRecorder(log);
    const { invitePageElement, fixtureDb } = await entry();

    const { container } = render(await invitePageElement("ko", inviteId));
    await settleEffects();

    const views = callsNamed(probe, "invite_view");
    expect(views, "invite_view 호출").toHaveLength(1);
    expect(views[0]?.params).toMatchObject({ role: "guest" });

    const form = found(byKey(container, epicKey("06.invite_form")) ?? container.querySelector("form"), "초대 폼") as HTMLFormElement;
    fillForm(form, { ...P2_INVITE_VALUES, date: "1990-02-30" });
    fireEvent.submit(form);
    await waitFor(() => expect(container.querySelector('[role="alert"]'), "잘못된 날짜 오류 표시").not.toBeNull());
    expect(callsNamed(probe, "invite_submit"), "잘못된 제출 뒤 invite_submit").toHaveLength(0);
    expect(recorder.assign, "잘못된 제출 뒤 이동").toHaveLength(0);

    fillForm(form, P2_INVITE_VALUES);
    fireEvent.submit(form);
    await waitFor(() => expect(callsNamed(probe, "invite_submit"), "맞는 제출 뒤 invite_submit").toHaveLength(1), { timeout: 5000 });
    await waitFor(() => expect(recorder.assign, "맞는 제출 뒤 이동").toHaveLength(1), { timeout: 5000 });

    const submits = callsNamed(probe, "invite_submit");
    expect(submits[0]?.params).toMatchObject({ role: "guest" });
    expect(log.isBefore("gtag.event:invite_submit", "location.assign"), "invite_submit 이 이동보다 먼저").toBe(true);
    const created = await fixtureDb().prepare("select id from matches").first<{ id: string }>();
    expect(matchIdFromPath(recorder.assign[0] ?? "")).toBe(created?.id);
    const paramKeys = [...views, ...submits].map((call) => Object.keys(customParams(call)));
    expect(paramKeys, "두 이벤트의 사용자 정의 매개변수 키").toEqual([["role"], ["role"]]);
  });

  it("TC-epic-20261104-041 초대를 만든 브라우저가 초대 화면을 보면 invite_view 가 owner 로 한 번 나간다", async () => {
    const log = createEventLog();
    const probe = installLoggedGa4(log);
    await assertInviteCopy();
    const { resultId, inviteId } = await seedInvite();
    useCreatorBrowser(resultId);
    const { invitePageElement } = await entry();

    render(await invitePageElement("ko", inviteId, { creatorResultIds: [resultId] }));
    await settleEffects();

    const views = callsNamed(probe, "invite_view");
    expect(views, "invite_view 호출").toHaveLength(1);
    expect(views[0]?.params).toMatchObject({ role: "owner" });
    expect(Object.keys(customParams(views[0] as NonNullable<(typeof views)[number]>))).toEqual(["role"]);
  });
});

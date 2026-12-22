// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결제 화면 이벤트 인수 시험이다. TC-epic-20261119-i2-007 을 다룬다(oracle: widget, observes: EVT-epic-20261119-i2-06·07, baseline: green).
 * 상세 결제 화면이 앞 정의 그대로 checkout_view 와 purchase_button_click 을 보내는지,
 * 동의를 거부한 문맥에서는 두 이벤트 모두 GA4 요청이 0 인지 본다. 이 증분은 결제 화면을 바꾸지 않아 쓰는 시점에 통과한다.
 *
 * 결제 화면은 epic-20261102 계획 「결제 흐름」의 `mountFlow`(`checkoutFlowScreenElement`, luck-deep, 결제창 대역은 `{ kind: 'paid', paymentId }`)로 그린다.
 * 동의 칸과 결제 버튼은 `ux.open_to_unlock.04.*` Key 상수(`OTU_CONSENT_CHECKBOX`·`OTU_PAY_BUTTON`)로 찾는다.
 * 이벤트 순서는 GA4 대역 호출과 결제창 열기를 한 기록에 쌓아 견준다.
 * 결제 화면이 쓰는 모듈 대체는 앞 증분 시험(epic-20261119 TC-015)과 같은 줄을 둔다.
 * 경우 둘은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/lib/analytics/client";

import { mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { createEventLog, type EventLog } from "../omikuji-draw-i5/support/ga4";

import {
  PROD_ORIGIN,
  clearAllCookies,
  freshDocument,
  ga4Total,
  installGa4,
  installRequestCounters,
  pause,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  runSteps,
  userParams,
  watchGa4Fetch,
} from "../epic-20261119/support/kit";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));
// 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓴다.
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

const CHECKOUT = { product: "luck-deep" } as const;

/** 결제 화면 두 이벤트에 뽑기 이벤트 매개변수가 섞이면 안 된다. */
const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method"] as const;

/** 결제 화면을 그린다. 결제창 열기 기록을 낸다. `consent` 가 있으면 그 동의 문맥에서 그린다. */
async function payFlow(log: EventLog | undefined, consent?: "denied") {
  const opener = recordingOpener([PAID_RESULT], log);
  const input = { product: "luck-deep" as const, subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() };
  const root =
    consent === undefined
      ? await mountElement(() => mountFlow(input), "결제 화면")
      : renderWithConsent(await mountFlow(input), { locale: "ko", initialConsent: consent }).container;
  return { root, opener };
}

/** 동의 칸을 체크하고 결제 버튼을 눌러 결제창이 한 번 열릴 때까지 기다린다. */
async function clickPay(root: HTMLElement, opener: { calls: unknown[] }): Promise<void> {
  fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
  fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
  await waitFor(() => expect(opener.calls, "결제창 열기 수").toHaveLength(1));
}

/** 결제 화면이 쓰는 환경값과 브라우저 대역을 놓고 `run` 을 돌린 뒤 걷는다. */
async function withCheckoutEnv(run: () => Promise<void>): Promise<void> {
  stubGlobalLaunchEnv();
  installBrowserStubs();
  try {
    await run();
  } finally {
    removeBrowserStubs();
    restoreEnv();
  }
}

/** 지금 문서를 걷고 새 문서처럼 비운다. */
function freshPage(): void {
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
}

describe("TC-epic-20261119-i2-007 결제 화면 이벤트", () => {
  it("TC-epic-20261119-i2-007 상세 결제 화면 이벤트가 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는다", async () => {
    await runSteps([
      [
        "(가) 결제 화면 보기·결제 버튼 누름",
        async () => {
          freshPage();
          await withCheckoutEnv(async () => {
            // 머리: 대역이 직접 부른 이벤트를 잡는다.
            const head = installGa4();
            trackEvent("home_view", { layout: "dashboard" });
            expect(head.eventsNamed("home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
            head.restore();

            const log = createEventLog();
            const ga4 = installGa4(log);
            const { root, opener } = await payFlow(log);
            const views = ga4.eventsNamed("checkout_view");
            expect(views, "(가) 결제 화면 checkout_view 수").toHaveLength(1);
            expect(userParams(views[0]), "(가) checkout_view 사용자 정의 매개변수").toEqual(CHECKOUT);

            await clickPay(root, opener);
            const clicks = ga4.eventsNamed("purchase_button_click");
            expect(clicks, "(가) purchase_button_click 수").toHaveLength(1);
            expect(userParams(clicks[0]), "(가) purchase_button_click 사용자 정의 매개변수").toEqual(CHECKOUT);
            expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "(가) purchase_button_click 기록이 결제창 열기 기록보다 앞이다").toBe(true);
            for (const call of [...views, ...clicks]) {
              const keys = Object.keys(userParams(call));
              for (const name of OMIKUJI_PARAM_KEYS) expect(keys, `(가) ${call.name} 의 사용자 정의 매개변수 키`).not.toContain(name);
            }
          });
        },
      ],
      [
        "(나) 동의를 거부한 문맥에서 (가)를 되풀이한다",
        async () => {
          freshPage();
          await withCheckoutEnv(async () => {
            // 양성 대조: 동의한 문맥에서는 같은 화면이 checkout_view 를 보낸다.
            const granted = installGa4();
            await payFlow(undefined);
            expect(granted.eventsNamed("checkout_view"), "(나) 양성 대조: 동의한 문맥의 checkout_view 수").toHaveLength(1);

            cleanup();
            granted.restore();
            resetFakeServers();
            freshDocument();
            clearAllCookies();
            installRequestCounters();
            const ga4Fetch = watchGa4Fetch();
            const { root, opener } = await payFlow(undefined, "denied");
            await clickPay(root, opener);
            await pause(60);
            expect(opener.calls, "(나) 거부 문맥에서도 결제창은 열린다").toHaveLength(1);
            expect(ga4Total() + ga4Fetch.count(), "(나) 두 이벤트의 GA4 요청 합").toBe(0);
          });
        },
      ],
    ]);
  });
});

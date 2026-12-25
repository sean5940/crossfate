// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * TASK-7 의 TC-027·031·032: 이 에픽이 바꾸지 않는 결제 화면의 이벤트와 GA4 태그 수가 앞 에픽 그대로다(`baseline: green`).
 *
 * 스텁 위에서 처음부터 통과해야 한다. 머리 단언은 GA4 대역이 이미 허용된 이벤트 `checkout_view`(luck-deep) 1건을 잡는지 하나뿐이다.
 * 문구 단언은 두지 않는다. 시기 특징 이벤트는 이 파일에서 쓰지 않는다(그 이름은 이 task 가 허용 값을 채우기 전에는 0건이라 통과가 설 수 없다).
 * 결제 화면은 `luckDeepFlowDouble` 이 앞 에픽 결제 흐름 진입점을 감싸 만든다. 결과 화면(031)은 파일 저장소 샌드박스에서 만든 결과로 그린다.
 * D1 대역(`sqliteD1`)은 jsdom 의 https 주소에서 이관 파일 경로를 못 풀어서 쓰지 않는다
 * (`test/acceptance/epic-20261102/ga4-privacy.test.tsx` 와 같은 방식. `process.cwd()` 아래 `.data` 를 쓰므로 `vi.hoisted` 에서 임시 폴더로 `chdir` 한다).
 */

import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON, byKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import { useReferenceNow, useSaleOpen } from "../../../integration_test/acceptance/e2-e3-54-23/support/module-holders";
import { createResult, resetResultWorld, useCreator, useOtherBrowser } from "../../../integration_test/acceptance/e2-e3-54-23/support/result-world";
import { clearAllCookies, countGa4Scripts, freshDocument, resetAnalyticsDoubles } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { renderStreamDocument } from "../../../integration_test/acceptance/epic-20261102/support/tc-helpers";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { renderWithConsent } from "../epic-20261102/support/consent-render";
import {
  P1,
  React,
  assertProbeAlive,
  customParams,
  eventCalls,
  installGa4Probe,
  luckDeepFlowDouble,
  seedPurchases,
  toFormBirth,
  type Ga4Probe,
} from "./support/shared";
import { flush, pinKoreanSaleContext } from "./support/task7-support";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const sandbox = vi.hoisted(() => {
  const fs = process.getBuiltinModule("node:fs");
  const os = process.getBuiltinModule("node:os");
  const path = process.getBuiltinModule("node:path");
  const origin = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-e2-e3-54-23-baseline-"));
  process.chdir(dir);
  return { origin, dir };
});

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("../../../integration_test/acceptance/e2-e3-54-23/support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/e2-e3-54-23/support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => ({
  ...(await o<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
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
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
  usePathname: () => window.location.pathname,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => ({}),
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(async () => {
  // 머리: checkout_view 1건(TASK-7)
  assertProbeAlive("checkout_view", { product: "luck-deep" });
});

const probes: Ga4Probe[] = [];

beforeEach(() => headers());

beforeEach(() => {
  installBrowserStubs();
});

afterEach(() => {
  for (const probe of probes.splice(0)) probe.restore();
  freshDocument();
  resetAnalyticsDoubles();
  removeBrowserStubs();
  clearAllCookies();
  resetResultWorld();
  resetAnalyticsForTest();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
});

afterAll(async () => {
  process.chdir(sandbox.origin);
  const fs = await import("node:fs");
  fs.rmSync(sandbox.dir, { recursive: true, force: true });
  vi.resetModules();
});

/** 이벤트 호출을 `log` 에도 `gtag.<이벤트 이름>` 으로 쌓도록 이미 놓인 gtag 대역을 감싼다. */
function logGtagInto(log: { add(kind: string, detail?: unknown): void }): void {
  const host = window as unknown as { gtag: (...args: unknown[]) => void };
  const inner = host.gtag;
  host.gtag = (...args: unknown[]) => {
    if (args[0] === "event") log.add(`gtag.${String(args[1])}`, args[2]);
    inner(...args);
  };
}

/** 결제 화면을 그리고 동의 칸을 채운 뒤 결제 버튼을 한 번 누른다. 결제창이 열릴 때까지 기다린다. */
async function openCheckoutAndPay(subjectId: string, withLog: boolean) {
  const probe = installGa4Probe();
  probes.push(probe);
  const flow = luckDeepFlowDouble(subjectId);
  if (withLog) logGtagInto(flow.log);

  const root = await mountElement(() => flow.element(), "결제 화면");
  fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
  fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
  await waitFor(() => expect(flow.opener.calls, "결제창 열기 수").toHaveLength(1));
  return { probe, flow };
}

describe("TASK-7 앞 에픽 그대로인 결제 화면", () => {
  it("TC-e2-e3-54-23-027 luck-deep 구매 버튼을 누르면 purchase_button_click 이 1건 나가고 결제창 열기보다 앞이다", async () => {
    const { probe, flow } = await openCheckoutAndPay("r-027", true);

    const clicks = eventCalls(probe).filter((call) => call.name === "purchase_button_click");
    expect(clicks, "purchase_button_click 수").toHaveLength(1);
    expect(customParams(clicks[0] as NonNullable<(typeof clicks)[number]>), "purchase_button_click 의 매개변수").toEqual({ product: "luck-deep" });
    expect(flow.log.isBefore("gtag.purchase_button_click", "opener.open"), "purchase_button_click 이 결제창 열기보다 앞").toBe(true);
  });

  it("TC-e2-e3-54-23-031 결과 페이지와 결제 화면마다 GA4 태그가 하나다", async () => {
    useReferenceNow();
    useSaleOpen(true);
    const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(P1) });
    seedPurchases("none", resultId);
    await pinKoreanSaleContext(resultId);
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");

    const pages: readonly { label: string; make: () => Promise<ReactElement> }[] = [
      {
        label: "결과를 만든 브라우저의 결과 페이지",
        make: async () => {
          useCreator(resultId);
          return resultPageElement("ko", resultId);
        },
      },
      {
        label: "다른 브라우저의 결과 페이지",
        make: async () => {
          useOtherBrowser(resultId, "none");
          return resultPageElement("ko", resultId);
        },
      },
      { label: "luck-deep 결제 화면", make: async () => luckDeepFlowDouble(resultId).element() },
    ];

    const problems: string[] = [];
    for (const { label, make } of pages) {
      freshDocument();
      clearAllCookies();
      renderWithConsent(await make(), { locale: "ko", initialConsent: "granted" });
      await flush();
      if (countGa4Scripts() !== 1) problems.push(`${label}: 감싼 렌더의 gtag.js 스크립트 ${countGa4Scripts()}개`);
      cleanup();

      const bare = await renderStreamDocument(await make());
      try {
        for (const needle of ["googletagmanager.com", "gtag("]) {
          const times = bare.html.split(needle).length - 1;
          if (times !== 0) problems.push(`${label}: 감싸지 않은 렌더 HTML 에 ${JSON.stringify(needle)} ${times}번`);
        }
      } finally {
        bare.close();
      }
    }

    expect(problems, "GA4 태그 수가 어긋난 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-032 결제 화면을 한 번 열고 구매 버튼을 한 번 누르면 두 이벤트가 각 1건이고 앞 에픽 정의와 같다", async () => {
    const { probe } = await openCheckoutAndPay("r-032", false);

    const events = eventCalls(probe);
    const names = events.map((call) => call.name);
    expect(names.filter((name) => name === "checkout_view"), "checkout_view 수").toHaveLength(1);
    expect(names.filter((name) => name === "purchase_button_click"), "purchase_button_click 수").toHaveLength(1);
    for (const call of events) {
      if (call.name !== "checkout_view" && call.name !== "purchase_button_click") continue;
      expect(Object.keys(customParams(call)), `${call.name} 의 사용자 정의 매개변수 키`).toEqual(["product"]);
      expect(customParams(call).product, `${call.name} 의 product 값`).toBe("luck-deep");
    }
    expect(names.filter((name) => name !== "checkout_view" && name !== "purchase_button_click"), "두 이벤트 밖의 이벤트").toEqual([]);
  });
});

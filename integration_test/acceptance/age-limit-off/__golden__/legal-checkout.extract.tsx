// @vitest-environment jsdom
/**
 * `legal-before.json` 과 `luck-deep-checkout-before.ko.json` 을 뽑는다(테스트 계획 1절 「골든 파일」, TC-004·007 이 읽는다).
 * 원천 커밋에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다. 모듈 대체와 렌더는 epic-20261102 `golden-unchanged.test.tsx` 와 같다.
 * 시각은 T0 로 고정한다(처리방침은 적용일이 지난 개정판을 고르므로 시각에 따라 본문이 바뀐다).
 *
 * 본문 텍스트: 약관·처리방침은 `main` 의 텍스트, 결제 화면은 `main` 이 없어 그린 요소 전체의 텍스트다. 둘 다 공백을 하나로 접는다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, vi } from "vitest";

import { privacyPageElement } from "@/components/legal/privacy-page-element";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { termsPageElement } from "@/components/open-step/refund-policy-page";

import { installBrowserStubs, mountElement, removeBrowserStubs } from "../../../../test/acceptance/global-launch/support/b13-15-flow";
import { FIXTURE_SUBJECTS, found, restoreEnv, stubGlobalLaunchEnv } from "../../../../test/acceptance/global-launch/support/widget";
import { writeGolden } from "./golden-write";

/** 시험일 T0 다(`support/world.ts` 와 같은 값. 그 파일은 저장소를 불러와 여기서 import 하지 않는다). */
const T0 = (): Date => new Date("2026-11-20T12:00:00+09:00");

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => {
  stubGlobalLaunchEnv();
  installBrowserStubs();
});
afterEach(removeBrowserStubs);
afterEach(restoreEnv);

function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

async function mainTextAtT0(make: () => Promise<import("react").JSX.Element>, what: string): Promise<string> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0());
  try {
    const root = await mountElement(make, what);
    const text = fold(found(root.querySelector("main"), `${what} main`).textContent);
    cleanup();
    return text;
  } finally {
    vi.useRealTimers();
  }
}

describe("legal·checkout 골든", () => {
  it("legal-before.json", async () => {
    const pages: Record<string, { terms: string; privacy: string }> = {};
    for (const locale of ["ko", "en"] as const) {
      pages[locale] = {
        terms: await mainTextAtT0(() => termsPageElement(locale), `${locale} 이용약관`),
        privacy: await mainTextAtT0(() => privacyPageElement(locale), `${locale} 처리방침`),
      };
    }
    writeGolden("legal-before.json", { at: "2026-11-20T12:00:00+09:00", pages });
  });

  it("luck-deep-checkout-before.ko.json", async () => {
    const subjectId = FIXTURE_SUBJECTS["luck-deep"][0];
    const root = await mountElement(() => checkoutScreenElement({ product: "luck-deep", subjectId, locale: "ko", phase: "idle" }), "luck-deep 결제 화면");
    const text = fold(root.textContent);
    cleanup();
    writeGolden("luck-deep-checkout-before.ko.json", { subject_id: subjectId, body_text: text });
  });
});

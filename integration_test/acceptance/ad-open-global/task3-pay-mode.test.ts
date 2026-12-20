// @vitest-environment node
/**
 * 결제 모드 회귀 보존 인수 테스트다. TC-ad-open-global-001 을 본다(테스트 계획 `baseline: green`).
 *
 * 이 파일은 이 에픽의 새 모듈을 import 하지 않는다. 구현 전에도 돌고 뒤 task 가 결제 모드 렌더를 바꾸면 red 가 된다.
 * 렌더는 앞 에픽 진입점(ADR-0012 `resultPageElement`·`matchPageElement`, global-launch `checkoutPageElement`)으로 하고
 * 결과·궁합은 `seedSubject` 로 만든다. 세 문맥(환경값 없음·pay·단위 경로 없는 ad)은 `vi.stubEnv` 로 바꾸고 시험 끝에서 되돌린다.
 * en 은 접속 나라 US 에 해외 결제 스위치를 끈 판(`overseasSales: false`)이다. 판매 스위치(`salesOpen`)를 끄면 en 결제 화면이
 * 판매 불가 안내가 아니라 404 라서 TC 원문의 「판매 불가 안내 표지 1개」 를 볼 수 없다(구현 문서 판정 요약).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  AD_HOST_RE,
  AD_KEY_HEAD,
  GPT_SRC,
  MATCH_GUIDE_CARD_KEY,
  PAY_BUTTON_KEY,
  RESULT_GUIDE_CARD_KEY,
  SALES_UNAVAILABLE_KEY,
  T0,
  WATCH_EN,
  WATCH_KO,
  priceMatchCount,
} from "./support/constants";
import { byKey, describeError, freezeNow, keyCount, keyHeadCount, norm, occurrences, renderPayScreen, resetSubjects, seedSubject, unfreezeNow, usePurchases, withHtml, type PayScreenInput } from "./support/helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../global-launch/support/switch")).englishOnConfig(await o<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (o) => ({ ...(await o<object>()), ...(await import("../global-launch/support/render")).nextServerConnection }));
vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("./support/helpers")).subjectDbModule }));
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

beforeEach(async () => {
  resetSubjects();
  const { createMemoryPurchaseStore } = await import("@/server/purchases/memory-purchase-store");
  usePurchases(createMemoryPurchaseStore([]));
});

afterEach(() => {
  unfreezeNow();
  vi.unstubAllEnvs();
});

/** 세 문맥이다. 값이 undefined 인 이름은 환경에서 지운다. */
const CONTEXTS = [
  ["환경값 없음", { MONETIZATION_MODE: undefined, AD_REWARDED_UNIT_PATH: undefined }],
  ["pay", { MONETIZATION_MODE: "pay", AD_REWARDED_UNIT_PATH: undefined }],
  ["단위 경로 없는 ad", { MONETIZATION_MODE: "ad", AD_REWARDED_UNIT_PATH: undefined }],
] as const;

function applyContext(env: Readonly<Record<string, string | undefined>>): void {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
}

type Screen = { label: string; input: Omit<PayScreenInput, "id">; product: PremiumProduct };

const SCREENS: readonly Screen[] = [
  { label: "ko 개인 결과", product: "luck-deep", input: { screen: "result", product: "luck-deep", locale: "ko", country: "KR" } },
  { label: "ko 궁합 결과", product: "match-deep", input: { screen: "match", product: "match-deep", locale: "ko", country: "KR" } },
  { label: "ko luck-deep 결제 화면", product: "luck-deep", input: { screen: "detail", product: "luck-deep", locale: "ko", country: "KR" } },
  { label: "ko match-deep 결제 화면", product: "match-deep", input: { screen: "detail", product: "match-deep", locale: "ko", country: "KR" } },
  { label: "en 개인 결과", product: "luck-deep", input: { screen: "result", product: "luck-deep", locale: "en", country: "US", overseasSales: false } },
  { label: "en 궁합 결과", product: "match-deep", input: { screen: "match", product: "match-deep", locale: "en", country: "US", overseasSales: false } },
  { label: "en luck-deep 결제 화면", product: "luck-deep", input: { screen: "detail", product: "luck-deep", locale: "en", country: "US", overseasSales: false } },
  { label: "en match-deep 결제 화면", product: "match-deep", input: { screen: "detail", product: "match-deep", locale: "en", country: "US", overseasSales: false } },
];

/** 한 문맥에서 화면을 렌더한다. 렌더가 던지면 그 사유로 assertion 실패다. */
async function renderIn(label: string, env: Readonly<Record<string, string | undefined>>, input: PayScreenInput): Promise<string> {
  vi.unstubAllEnvs();
  applyContext(env);
  const rendered = await renderPayScreen(input);
  expect(rendered.ok ? null : describeError(rendered.error), `TC-001 ${label} 렌더`).toBeNull();
  return rendered.ok ? rendered.value : "";
}

describe("TC-ad-open-global-001 결제 모드 회귀 보존", () => {
  it("TC-ad-open-global-001 결제 모드(설정 없음·pay·단위 경로 없는 ad)에서 결과·궁합·결제 화면이 같은 결제 요소를 그리고 이 에픽 Key·광고 스크립트가 0이다", async () => {
    freezeNow(T0);
    const ids: Record<PremiumProduct, Record<"ko" | "en", string>> = {
      "luck-deep": { ko: await seedSubject({ product: "luck-deep", locale: "ko" }), en: await seedSubject({ product: "luck-deep", locale: "en" }) },
      "match-deep": { ko: await seedSubject({ product: "match-deep", locale: "ko" }), en: await seedSubject({ product: "match-deep", locale: "en" }) },
    };

    for (const screen of SCREENS) {
      const input: PayScreenInput = { ...screen.input, id: ids[screen.product][screen.input.locale] };
      const htmls: string[] = [];
      for (const [contextLabel, env] of CONTEXTS) htmls.push(await renderIn(`${screen.label} ${contextLabel}`, env, input));

      expect(htmls[1], `TC-001 ${screen.label} pay 문맥 HTML 이 환경값 없음과 같다`).toBe(htmls[0]);
      expect(htmls[2], `TC-001 ${screen.label} 단위 경로 없는 ad 문맥 HTML 이 환경값 없음과 같다`).toBe(htmls[0]);

      const html = htmls[0] ?? "";
      const seen = withHtml(html, (doc) => {
        const guideKey = screen.product === "luck-deep" ? RESULT_GUIDE_CARD_KEY : MATCH_GUIDE_CARD_KEY;
        return {
          adKeys: keyHeadCount(doc, AD_KEY_HEAD),
          guideCards: keyCount(doc, guideKey),
          guidePrices: priceMatchCount(norm(byKey(doc, guideKey)?.textContent ?? "")),
          payButtons: keyCount(doc, PAY_BUTTON_KEY),
          unavailable: keyCount(doc, SALES_UNAVAILABLE_KEY),
        };
      });
      expect(seen.adKeys, `TC-001 ${screen.label} 이 에픽 Key 수`).toBe(0);
      expect(occurrences(html, GPT_SRC), `TC-001 ${screen.label} 광고 스크립트 주소 수`).toBe(0);
      expect(AD_HOST_RE.test(html), `TC-001 ${screen.label} 광고 도메인 일치`).toBe(false);
      expect(occurrences(html, WATCH_KO) + occurrences(html, WATCH_EN), `TC-001 ${screen.label} 광고 버튼 글 수`).toBe(0);

      const { locale, screen: kind } = screen.input;
      if (locale === "ko" && kind !== "detail") {
        expect(seen.guideCards, `TC-001 ${screen.label} 결제 안내 카드 수`).toBe(1);
        expect(seen.guidePrices, `TC-001 ${screen.label} 안내 카드의 가격 꼴 수`).toBeGreaterThanOrEqual(1);
      }
      if (locale === "ko" && kind === "detail") {
        expect(seen.payButtons, `TC-001 ${screen.label} 결제 버튼 수`).toBe(1);
        expect(occurrences(html, "청약철회"), `TC-001 ${screen.label} 청약철회 수`).toBeGreaterThanOrEqual(1);
      }
      if (locale === "en" && kind === "detail") {
        expect(seen.unavailable, `TC-001 ${screen.label} 판매 불가 안내 표지 수`).toBe(1);
        expect(seen.payButtons, `TC-001 ${screen.label} 결제 버튼 수`).toBe(0);
      }
      if (locale === "en" && kind === "result") {
        expect(seen.guideCards, `TC-001 ${screen.label} 결제 안내 카드 수`).toBe(0);
      }
    }
  });
});

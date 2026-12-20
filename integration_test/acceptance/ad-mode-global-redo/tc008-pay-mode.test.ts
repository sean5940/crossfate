// @vitest-environment node
/**
 * 결제 모드 회귀 보존 인수 테스트다. TC-ad-mode-global-redo-008 을 본다(테스트 계획 `baseline: green`).
 *
 * 이 파일은 이 에픽의 새 모듈(광고 동의 모듈 둘·새 메시지 칸·새 Key 함수)을 import 하지 않는다.
 * 작성 시점(구현 전)에 green 이고 뒤 구현 task 가 결제 모드 렌더를 바꾸면 red 가 된다.
 * 렌더는 앞 에픽 진입점(`renderPayScreen`: ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 결제 화면)으로 하고
 * 흉내 (1)(2)(4) 는 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 를 `fakeRewardedAdDriver` 로 바꾼다.
 * 페이지 요소가 요청 쿠키를 받지 않아(context/TASK-0d.md 3절 S4a 메모) 흉내 (3) 은 쿠키 문자열만 마련하고 HTML 비교만 남긴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import type { PremiumProduct } from "@/server/purchases/purchase-store";
import { fakeRewardedAdDriver } from "@/test-support/ad-unlock";

import {
  AD_HOST_RE,
  AD_KEY_HEAD,
  GPT_SRC,
  MATCH_GUIDE_CARD_KEY,
  PAY_BUTTON_KEY,
  RESULT_GUIDE_CARD_KEY,
  SALES_UNAVAILABLE_KEY,
  T0,
  priceMatchCount,
} from "../ad-open-global/support/constants";
import {
  bodyText,
  byKey,
  describeError,
  freezeNow,
  keyCount,
  keyHeadCount,
  norm,
  occurrences,
  renderPayScreen,
  resetSubjects,
  seedSubject,
  unfreezeNow,
  usePurchases,
  withHtml,
  type PayScreenInput,
} from "../ad-open-global/support/helpers";

const adDriver = vi.hoisted(() => ({ current: null as RewardedAdDriver | null }));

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
vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("../ad-open-global/support/helpers")).subjectDbModule }));
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/components/ad-unlock/rewarded-ad", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/ad-unlock/rewarded-ad")>();
  const pick = (): RewardedAdDriver => adDriver.current ?? original.gptRewardedAdDriver;
  return {
    ...original,
    gptRewardedAdDriver: {
      prepare: (input: { unitPath: string; customData: string }) => pick().prepare(input),
      show: (input: { unitPath: string; customData: string }) => {
        const driver = pick() as RewardedAdDriver & { show?: (i: typeof input) => Promise<unknown> };
        if (driver.show === undefined) throw new Error("tc008: show 가 없는 드라이버다");
        return driver.show(input);
      },
    },
  };
});

vi.setConfig({ testTimeout: 600_000, hookTimeout: 60_000 });

beforeEach(async () => {
  resetSubjects();
  const { createMemoryPurchaseStore } = await import("@/server/purchases/memory-purchase-store");
  usePurchases(createMemoryPurchaseStore([]));
});

afterEach(() => {
  adDriver.current = null;
  unfreezeNow();
  vi.unstubAllEnvs();
});

/** 두 모드 문맥이다. 값이 undefined 인 이름은 환경에서 지운다. */
const CONTEXTS = [
  ["(ㄱ) 모드·단위 경로 없음", { MONETIZATION_MODE: undefined, AD_REWARDED_UNIT_PATH: undefined }],
  ["(ㄴ) pay", { MONETIZATION_MODE: "pay" }],
] as const;

/** 흉내 다섯이다. `script` 가 있으면 그 각본의 가짜 드라이버로 바꾼다. (3) 은 요청 쿠키 흉내라 드라이버를 바꾸지 않는다. */
const MIMICS = [
  { label: "(0) 흉내 없음", script: null },
  { label: "(1) no_fill", script: "no_fill" },
  { label: "(2) unsupported", script: "unsupported" },
  { label: "(3) 광고 동의 거절 쿠키", script: null },
  { label: "(4) 중간 닫힘", script: "closed_early" },
] as const;

/** 흉내 (3) 의 요청 쿠키다(쿠키 이름은 테스트 안 독립 문자열). 페이지 요소가 쿠키 인자를 받지 않아 넘길 자리가 없다. */
const DENIED_COOKIE = "ad_consent=denied";

/** 이 에픽 Key 머리다. */
const REDO_KEY_HEAD = "ux.ad_mode_global_redo.";

/** HTML 에 0번 나와야 하는 이 에픽 문구다. */
const REDO_TEXTS = ["끝까지 봐야 열려요", "It only unlocks if you watch to the end", "동의 바꾸기", "Change consent", "다시 보기", "Watch again", "광고 보고 열기", "Watch an ad to unlock"] as const;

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
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const rendered = await renderPayScreen(input);
  expect(rendered.ok ? null : describeError(rendered.error), `TC-008 ${label} 렌더`).toBeNull();
  return rendered.ok ? rendered.value : "";
}

describe("TC-ad-mode-global-redo-008 결제 모드 회귀 보존", () => {
  it("TC-ad-mode-global-redo-008 결제 모드에서는 세 문맥과 중간 닫힘을 흉내 내도 이 에픽 요소와 광고 스크립트가 0이고 결제 화면이 흉내 없는 렌더와 같다", async () => {
    freezeNow(T0);
    expect(DENIED_COOKIE.startsWith("ad_consent="), "TC-008 흉내 (3) 쿠키 꼴").toBe(true);
    const ids: Record<PremiumProduct, Record<"ko" | "en", string>> = {
      "luck-deep": { ko: await seedSubject({ product: "luck-deep", locale: "ko" }), en: await seedSubject({ product: "luck-deep", locale: "en" }) },
      "match-deep": { ko: await seedSubject({ product: "match-deep", locale: "ko" }), en: await seedSubject({ product: "match-deep", locale: "en" }) },
    };

    for (const screen of SCREENS) {
      const input: PayScreenInput = { ...screen.input, id: ids[screen.product][screen.input.locale] };
      const htmls: Array<{ label: string; html: string }> = [];
      for (const [contextLabel, env] of CONTEXTS) {
        for (const mimic of MIMICS) {
          const label = `${screen.label} ${contextLabel} ${mimic.label}`;
          const driver = mimic.script === null ? null : fakeRewardedAdDriver(mimic.script);
          adDriver.current = driver;
          htmls.push({ label, html: await renderIn(label, env, input) });
          adDriver.current = null;
          if (driver !== null) {
            expect(driver.calls, `TC-008 ${label} 대역 드라이버 광고 요청`).toHaveLength(0);
            expect(driver.shows, `TC-008 ${label} 대역 드라이버 광고 띄움 수`).toBe(0);
          }
        }
      }

      const base = htmls[0]?.html ?? "";
      for (const { label, html } of htmls.slice(1)) {
        expect(html, `TC-008 ${label} HTML 이 흉내 없는 (ㄱ) 렌더와 같다`).toBe(base);
      }

      const seen = withHtml(base, (doc) => {
        const guideKey = screen.product === "luck-deep" ? RESULT_GUIDE_CARD_KEY : MATCH_GUIDE_CARD_KEY;
        return {
          redoKeys: keyHeadCount(doc, REDO_KEY_HEAD),
          adKeys: keyHeadCount(doc, AD_KEY_HEAD),
          guideCards: keyCount(doc, guideKey),
          guidePrices: priceMatchCount(norm(byKey(doc, guideKey)?.textContent ?? "")),
          payButtons: keyCount(doc, PAY_BUTTON_KEY),
          unavailable: keyCount(doc, SALES_UNAVAILABLE_KEY),
          bodyText: bodyText(doc),
        };
      });
      expect(seen.redoKeys, `TC-008 ${screen.label} 이 에픽 Key 수`).toBe(0);
      expect(seen.adKeys, `TC-008 ${screen.label} 광고 열기 Key 수`).toBe(0);
      expect(occurrences(base, GPT_SRC), `TC-008 ${screen.label} 광고 스크립트 주소 수`).toBe(0);
      expect(AD_HOST_RE.test(base), `TC-008 ${screen.label} 광고 도메인 일치`).toBe(false);
      for (const text of REDO_TEXTS) expect(occurrences(base, text), `TC-008 ${screen.label} 「${text}」 수`).toBe(0);

      const { locale, screen: kind } = screen.input;
      if (locale === "ko" && kind !== "detail") {
        expect(seen.guideCards, `TC-008 ${screen.label} 결제 안내 카드 수`).toBe(1);
        expect(seen.guidePrices, `TC-008 ${screen.label} 안내 카드의 가격 꼴 수`).toBeGreaterThanOrEqual(1);
      }
      if (locale === "ko" && kind === "detail") {
        expect(seen.payButtons, `TC-008 ${screen.label} 결제 버튼 수`).toBe(1);
        expect(occurrences(seen.bodyText, "청약철회"), `TC-008 ${screen.label} 본문 청약철회 수`).toBeGreaterThanOrEqual(1);
      }
      if (locale === "en" && kind === "detail") {
        expect(seen.unavailable, `TC-008 ${screen.label} 판매 불가 안내 표지 수`).toBe(1);
        expect(seen.payButtons, `TC-008 ${screen.label} 결제 버튼 수`).toBe(0);
      }
    }
  });
});

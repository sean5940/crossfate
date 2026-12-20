// @vitest-environment node
/**
 * EU·영국 접속의 결제창 차단 인수 테스트다. TC-global-launch-019·042 를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 가 손 조각에서 2 이고 빈 조각에서 0 인지,
 * 이 에픽 Key 문자열이 레지스트리와 같은지 본다. `hangulCount('Life 원 Flow')` 는 이 파일이 안 쓴다.
 * 나라 표는 support/countries.ts 의 독립 표다. 구현 상수 `EU_UK_COUNTRY_CODES` 를 돌지 않는다.
 * 대조군 여덟 화면은 셈 도우미가 늘 0 을 내서 거짓 통과하는 일을 막는다.
 *
 * epic-20261104(ADR-0029 2.1·2.3·2.8) 뒤 결과·궁합 화면의 결제 진입은 결제 화면으로 가는 안내 카드 버튼·고정 구매 막대 버튼이고
 * 결제 화면은 상품별 결제 화면 route 다. 그래서 결제 요소 셈에 새 진입 Key 를 더하고(keys.md 97줄), 결제 화면은 route 본문으로 그리며,
 * EU·영국 화면에 없어야 할 가격 줄·결제 화면 링크에 새 Key(`guide_price`·`04.price`)와 새 결제 화면 주소(`…/checkout`)를 더한다.
 * 옛 Key·옛 주소 검사는 그대로 둔다. 셈과 검사가 넓어질 뿐 기대값(EU 0, 대조 1 이상·합 8 이상)은 그대로다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  matchPageElement,
  payButtonCount,
  resultPageElement,
  startCheckoutForTest,
} from "@/components/global-launch/__tests__/sale-screens";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { linksContaining, keysInOrder } from "./support/b9-12-dom";
import { EU_UK_TABLE } from "./support/countries";
import { withHtml } from "./support/dom";
import { EPIC_KEYS, checkoutPageElement, guideEntryCount, isCheckoutPagePath } from "./support/guide-entry";
import { GL_KEYS, OTU_KEYS, expectHeads } from "./support/keys";
import { renderHtml } from "./support/render";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import("../open-to-unlock/support/page-env");
  // 성별을 넣은 결과여야 이 에픽 전 한국어 결과 페이지가 결제 구획을 그린다. 대조 KR ko 결과가 결제 요소를 갖는 조건이다.
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return { ...reading, input: { ...reading.input, gender: "female" } };
      },
    };
  };
  return { ...(await importOriginal<object>()), ...libDbModule, store };
});
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 600_000 });

afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, keys: true }));

type Locale = "en" | "ko";
type Screen = "result" | "match" | "checkout_luck" | "checkout_match";

const SCREENS: readonly Screen[] = ["result", "match", "checkout_luck", "checkout_match"];
const LOCALES: readonly Locale[] = ["en", "ko"];
const SEVEN_COUNTRIES = ["DE", "FR", "IE", "GB", "JE", "GI", "RE"];
const SUBJECT_ID = "eu-subject";

function renderScreen(screen: Screen, locale: Locale, country: string) {
  const store = createMemoryPurchaseStore([]);
  return renderHtml(() => {
    switch (screen) {
      case "result":
        return resultPageElement({ locale, country, id: SUBJECT_ID, store });
      case "match":
        return matchPageElement({ locale, country, id: SUBJECT_ID, store });
      // 결제 화면은 상품별 결제 화면 route 본문이다(ADR-0029 2.3·2.4). 그 접속 나라의 판매 문맥으로 그린다.
      case "checkout_luck":
        return checkoutPageElement({ product: "luck-deep", subjectId: SUBJECT_ID, locale, country });
      case "checkout_match":
        return checkoutPageElement({ product: "match-deep", subjectId: SUBJECT_ID, locale, country });
    }
  });
}

/** 결제창을 여는 요소(`payButtonCount`)와 결과·궁합 화면의 결제 화면 진입(안내 카드·고정 구매 막대 버튼) 수다. */
function payButtons(html: string): number {
  return withHtml(html, (document) => payButtonCount(document.body) + guideEntryCount(document.body));
}

/** 결제 화면 주소로 가는 링크다. 옛 `/checkout/` 꼴과 epic-20261104 의 상품별 결제 화면 주소(`…/result/<id>/checkout`)를 함께 본다. */
function checkoutLinks(html: string): string[] {
  const all = linksContaining(html, "");
  return all.filter((href) => href.includes("/checkout/") || isCheckoutPagePath(href));
}

const OFFER_KEYS = [
  GL_KEYS["02.offer_price"],
  GL_KEYS["03.offer_price"],
  GL_KEYS["04.price"],
  OTU_KEYS.consentCheckbox,
  EPIC_KEYS.resultGuidePrice,
  EPIC_KEYS.matchGuidePrice,
  EPIC_KEYS.checkoutPrice,
];
const PAY_FLOW_KEYS = [GL_KEYS["04.pay_progress"], GL_KEYS["04.pay_error"], OTU_KEYS.payButton];

interface Observed {
  label: string;
  buttons: number;
  problems: string[];
}

/** 한 화면을 렌더해 결제 요소 수와 EU·영국 화면이 지켜야 할 조건 위반을 모은다. */
async function observeBlocked(screen: Screen, locale: Locale, country: string): Promise<Observed> {
  const label = `${country} ${locale} ${screen}`;
  const rendered = await renderScreen(screen, locale, country);
  if (!rendered.ok) return { label, buttons: 0, problems: [`${label} 렌더: ${describeError(rendered.error)}`] };

  const html = rendered.value;
  const keys = new Set(keysInOrder(html));
  const problems: string[] = [];
  const buttons = payButtons(html);
  if (buttons !== 0) problems.push(`${label} 결제창 요소 ${buttons}개`);
  for (const key of OFFER_KEYS) if (keys.has(key)) problems.push(`${label} 에 ${key} 가 있다`);
  if (checkoutLinks(html).length > 0) problems.push(`${label} 에 결제 화면 링크가 있다`);
  if (screen.startsWith("checkout")) {
    if (!keys.has(GL_KEYS["04.eu_unavailable_notice"])) problems.push(`${label} 에 결제 불가 안내가 없다`);
    for (const key of PAY_FLOW_KEYS) if (keys.has(key)) problems.push(`${label} 에 결제 진행 요소 ${key} 가 있다`);
  }
  return { label, buttons, problems };
}

/** 대조 화면을 렌더해 결제 버튼이 하나 이상인지 본다. */
async function observeControl(screen: Screen, locale: Locale, country: string): Promise<Observed> {
  const label = `대조 ${country} ${locale} ${screen}`;
  const rendered = await renderScreen(screen, locale, country);
  if (!rendered.ok) return { label, buttons: 0, problems: [`${label} 렌더: ${describeError(rendered.error)}`] };
  const buttons = payButtons(rendered.value);
  return { label, buttons, problems: buttons >= 1 ? [] : [`${label} 결제창 요소 ${buttons}개`] };
}

const CONTROLS = [
  { country: "US", locale: "en" },
  { country: "KR", locale: "ko" },
] as const;

async function observeAllControls(): Promise<Observed[]> {
  const observed: Observed[] = [];
  for (const { country, locale } of CONTROLS) {
    for (const screen of SCREENS) observed.push(await observeControl(screen, locale, country));
  }
  return observed;
}

function problemsOf(observed: readonly Observed[]): string[] {
  return observed.flatMap((entry) => entry.problems);
}

function expectNoProblems(problems: readonly string[], what: string): void {
  expect(problems.length, `${what}: ${problems.slice(0, 5).join(" | ")}`).toBe(0);
}

describe("TC-global-launch-019 EU·영국 일곱 나라의 화면", () => {
  it("TC-global-launch-019 EU·영국 일곱 나라의 en·ko 결과·궁합·두 결제 화면 쉰여섯 개에는 결제창을 여는 요소와 결제 화면 링크가 없다", async () => {
    const observed: Observed[] = [];
    for (const country of SEVEN_COUNTRIES) {
      for (const locale of LOCALES) {
        for (const screen of SCREENS) observed.push(await observeBlocked(screen, locale, country));
      }
    }
    expect(observed.length, "렌더한 화면 수").toBe(56);
    expectNoProblems(problemsOf(observed), "EU·영국 화면의 결제 요소");
  });

  it("TC-global-launch-019 US(en)·KR(ko) 대조 여덟 화면에는 결제창을 여는 요소가 하나 이상 있다", async () => {
    const observed = await observeAllControls();
    expect(observed.length, "렌더한 대조 화면 수").toBe(8);
    expectNoProblems(problemsOf(observed), "대조 화면의 결제 요소");
  });
});

describe("TC-global-launch-042 EU·영국 서른여덟 나라 코드의 결제창 열림 합", () => {
  it("TC-global-launch-042 EU·영국 서른여덟 나라 × en·ko × 네 화면의 결제창 열림 합은 0 이고 대조 여덟 화면의 합은 8 이상이다", async () => {
    expect(EU_UK_TABLE.length, "독립 나라 표 길이").toBe(38);

    const blocked: Observed[] = [];
    for (const country of EU_UK_TABLE) {
      for (const locale of LOCALES) {
        for (const screen of SCREENS) blocked.push(await observeBlocked(screen, locale, country));
      }
    }

    const store = createMemoryPurchaseStore([]);
    let readyCount = 0;
    for (const country of EU_UK_TABLE) {
      for (const locale of LOCALES) {
        for (const product of ["luck-deep", "match-deep"] as const) {
          const started = await settle(() => startCheckoutForTest({ product, subjectId: SUBJECT_ID, locale, country }, store));
          if (started.ok && started.value.status === "ready") readyCount += 1;
        }
      }
    }

    const windowOpened = blocked.reduce((sum, entry) => sum + entry.buttons, 0) + readyCount;
    console.log(`eu_uk_payment_window_opened=${windowOpened}`);

    const controls = await observeAllControls();
    const controlSum = controls.reduce((sum, entry) => sum + entry.buttons, 0);

    expect(blocked.length, "렌더한 EU·영국 화면 수").toBe(304);
    expectNoProblems(problemsOf(blocked), "EU·영국 화면의 결제 요소");
    expect(windowOpened, "결제창 열림 합").toBe(0);
    expect(controlSum, `대조 여덟 화면의 결제 요소 합: ${problemsOf(controls).slice(0, 3).join(" | ")}`).toBeGreaterThanOrEqual(8);
  });
});

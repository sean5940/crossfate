// @vitest-environment node
/**
 * 결과·궁합 페이지의 안내 자리 인수 테스트다. TC-global-launch-010·023·024·025 를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1,
 * 이 에픽 Key 문자열이 레지스트리 문자열과 같은지, 판매 문구 상수가 화면 명세 3절과 같은지 본다.
 * 안내 자리의 Key·결제 버튼 수·결제 불가 안내 문구를 모두 쓰기 때문이다. 이 파일이 기대값으로 쓰는 문구는 구매 버튼과 결제 불가 안내뿐이다.
 * 023 의 따로 만든 결과 넷은 페이지 환경 대체(`@/lib/db`)가 어떤 id 로 물어도 같은 저장 결과를 내서 서로 같은 것이 정상이다.
 * 결제 버튼이 없어야 하는 갈래(024)는 같은 화면의 안내 자리 제목이 있다는 짝 단언을 함께 둔다.
 *
 * epic-20261104 가 판매가 열린 접속의 안내 자리를 구매 안내 카드로 바꿨다(ADR-0029 2.1·2.3·2.8·2.9). 단언의 뜻은 그대로 두고 요소만 옮겼다.
 * - 010: 안내 자리 가격 줄은 `02.offer_price`·`03.offer_price` 에서 안내 카드 가격 줄(`03.guide_price`·`07.guide_price`)로,
 *   영어 안내 자리 글은 `02.offer_area` 에서 안내 카드(`03.guide_card`)로 옮겼다.
 * - 025: 결과 페이지의 결제 버튼은 `02.buy_button` 에서 안내 카드의 결제 화면 진입 버튼(`03.guide_button`)으로 옮겼다.
 *   결제창을 여는 요소는 그 버튼이 여는 결제 화면에 있으므로 같은 접속의 결제 화면에서 센다.
 * - 023: 나라마다 다른 안내 자리는 결과 화면에서 `paid_slot` 이 통째로 맡는다. 궁합 화면은 안내 자리가 무료 궁합 구획 안으로 들어왔다.
 *   그래서 결과는 `paid_slot` 을, 궁합은 안내 카드와 판매 안내(`03.offer_area`)를 걷고 나머지를 견준다.
 * - 성별 없이 만든 결과에는 구매 진입을 그리지 않아서(TASK-5 수리) 010·025 의 결과 페이지는 성별 있는 저장 결과(`genderedSubject`)로 그린다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSaleMessages, SALE_MESSAGES_EN, SALE_MESSAGES_KO } from "@/components/global-launch/sale-messages";
import {
  createFreeResultForTest,
  createMatchForTest,
  hangulCount,
} from "@/components/global-launch/__tests__/locale-screens";
import {
  matchPageElement,
  payButtonCount,
  resultPageElement,
  startCheckoutForTest,
} from "@/components/global-launch/__tests__/sale-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { RESULT_COPY } from "../epic-20261104/support/copy";
import { EPIC_KEYS, PAID_SLOT_KEY } from "../epic-20261104/support/keys";
import { found } from "../open-to-unlock/support/assert-helpers";
import { genderedSubject } from "../open-to-unlock/support/page-env";
import { GL_KEYS, SPEC_EN, expectHeads } from "./support/keys";
import { countInsideKey, ready, renderOk, textOfKey, textWithinKey } from "./support/b4-8-common";
import { hrefOfKey } from "./support/b9-12-dom";
import { withHtml } from "./support/dom";
import { BIRTH_INVITER, BIRTH_PARTNER } from "./support/fixtures";
import { restoreEnv, stubGlobalLaunchEnv } from "./support/switch";

process.env.TZ = "UTC";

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
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount, keys: true, specEn: "sale" }));

const LOCALES = ["en", "ko"] as const;

/** 렌더한 HTML 에서 결제창을 여는 요소 수다. */
const payButtonsIn = (html: string): number => withHtml(html, (document) => payButtonCount(document.body));

/** 시기 특징 뒤 luck-deep 진입 링크의 Key 다(에픽 e2-e3-54-23 Key 레지스트리 `01.luck_deep_entry`). */
const LUCK_DEEP_ENTRY_KEY = "ux.e2_e3_54_23.01.luck_deep_entry";

/**
 * 무료 결과 구획의 안쪽 HTML 에서 안내 자리와 luck-deep 진입 링크를 걷어 낸 글이다. 구획이 없으면 null 이다.
 * 결과 페이지 새 배치는 안내 자리를 운세 요약 바로 뒤, 무료 결과 구획 안에 둔다. 안내 자리는 나라마다 다르게
 * 그리는 것이 맞으므로(024·025) 023 은 그 자리를 뺀 나머지가 나라와 상관없이 같은지 본다.
 * 안내 자리는 유료 안내 자리(`paid_slot`)가 통째로 맡는다. 판매가 열린 접속은 그 안에 안내 카드를, 팔지 않는 접속은 판매 안내(`02.offer_area`)를 두고
 * 아무것도 그리지 않는 접속에는 자리째 없다(ADR-0029 2.1). 그래서 자리째 걷는다. 이 에픽 전에는 `02.offer_area` 만 걷으면 됐다.
 * 진입 링크도 같다. 구매 버튼·결제 구획을 그린 접속에만 그 자리로 가는 링크가 서고 DE·GB 처럼 팔지 않는 접속에는 없다
 * (에픽 e2-e3-54-23 ADR-0027 2.3). 그 링크는 안내 자리로 가는 길이라 무료 결과 구획 목록·결과 문장에 들지 않는다.
 */
const freeResultWithoutOffer = (html: string): string | null =>
  withHtml(html, (document) => {
    const free = document.querySelector(`[data-ux-key="${GL_KEYS["02.free_result"]}"]`);
    if (free === null) return null;
    const copy = free.cloneNode(true) as Element;
    const perCountry = `[data-ux-key="${PAID_SLOT_KEY}"], [data-ux-key="${GL_KEYS["02.offer_area"]}"], [data-ux-key="${LUCK_DEEP_ENTRY_KEY}"]`;
    for (const el of Array.from(copy.querySelectorAll(perCountry))) el.remove();
    return copy.innerHTML;
  });

/**
 * 무료 궁합 구획의 안쪽 HTML 에서 안내 자리를 걷어 낸 글이다. 구획이 없으면 null 이다.
 * 잠긴 궁합 화면은 유료 안내 자리를 잠긴 점수와 보내기 상자 사이, 무료 궁합 구획 안에 둔다(ADR-0029 2.8).
 * 판매가 열린 접속은 안내 카드(`07.guide_card`)이고 팔지 않는 접속은 판매 안내(`03.offer_area`)다.
 * 안내 카드는 고정 구매 막대가 찾는 틀 하나에 싸여 있어, 틀이 카드 하나만 담고 있으면 틀째 걷는다.
 */
const freeMatchWithoutOffer = (html: string): string | null =>
  withHtml(html, (document) => {
    const free = document.querySelector(`[data-ux-key="${GL_KEYS["03.free_match"]}"]`);
    if (free === null) return null;
    const copy = free.cloneNode(true) as Element;
    const perCountry = `[data-ux-key="${EPIC_KEYS["07.guide_card"]}"], [data-ux-key="${GL_KEYS["03.offer_area"]}"]`;
    for (const el of Array.from(copy.querySelectorAll(perCountry))) {
      const frame = el.parentElement;
      const onlyChild = frame !== null && frame !== copy && frame.children.length === 1 && !frame.hasAttribute("data-ux-key");
      if (onlyChild && (frame.textContent ?? "") === (el.textContent ?? "")) frame.remove();
      else el.remove();
    }
    return copy.innerHTML;
  });

describe("TC-global-launch-010 안내 자리 가격과 결제 화면 가격", () => {
  it("TC-global-launch-010 US 접속의 결과·궁합 안내 자리 가격 줄은 같은 상품 결제 화면의 가격 글과 같다", async () => {
    for (const locale of LOCALES) {
      const luckScreen = await renderOk(`US ${locale} 운세 결제 화면`, () =>
        checkoutScreenElement({ product: "luck-deep", subjectId: "subject-luck", locale, country: "US" }),
      );
      const matchScreen = await renderOk(`US ${locale} 궁합 결제 화면`, () =>
        checkoutScreenElement({ product: "match-deep", subjectId: "subject-match", locale, country: "US" }),
      );
      const resultPage = await renderOk(`US ${locale} 결과 페이지`, () =>
        resultPageElement({ locale, country: "US", id: genderedSubject("result-010"), store: createMemoryPurchaseStore([]) }),
      );
      const matchPage = await renderOk(`US ${locale} 궁합 페이지`, () =>
        matchPageElement({ locale, country: "US", id: "match-010", store: createMemoryPurchaseStore([]) }),
      );

      const luckPrice = textOfKey(luckScreen, GL_KEYS["04.price"]);
      const matchPrice = textOfKey(matchScreen, GL_KEYS["04.price"]);
      expect(luckPrice, `${locale} 운세 결제 화면 가격 글`).not.toBeNull();
      expect(matchPrice, `${locale} 궁합 결제 화면 가격 글`).not.toBeNull();
      expect(textOfKey(resultPage, EPIC_KEYS["03.guide_price"]), `${locale} 결과 페이지 가격 줄`).toBe(luckPrice);
      expect(textOfKey(matchPage, EPIC_KEYS["07.guide_price"]), `${locale} 궁합 페이지 가격 줄`).toBe(matchPrice);

      if (locale === "en") {
        const area = textOfKey(resultPage, EPIC_KEYS["03.guide_card"]);
        expect(area, "en 결과 페이지 안내 자리 글").not.toBeNull();
        expect(hangulCount(area ?? ""), "en 안내 자리의 한글 글자 수").toBe(0);
        expect(area ?? "", "en 안내 자리의 원 글자").not.toContain("원");
      }
    }
  });
});

describe("TC-global-launch-023 무료 결과·궁합은 접속 나라와 상관없이 같음", () => {
  const COUNTRIES = ["DE", "GB", "JE", "US"] as const;

  it("TC-global-launch-023 같은 생년월일의 무료 결과 구획은 DE·GB·JE·US 에서 글자 그대로 같다", async () => {
    const created = await createFreeResultForTest({ ...BIRTH_INVITER, locale: "en" });
    expect(created.resultId.length, "만든 결과 id").toBeGreaterThan(0);

    const sharedHtml: string[] = [];
    for (const country of COUNTRIES) {
      const html = await renderOk(`${country} 결과 페이지`, () => resultPageElement({ locale: "en", country, id: created.resultId }));
      sharedHtml.push(found(freeResultWithoutOffer(html), `${country} 무료 결과 구획`));
    }
    expect(new Set(sharedHtml).size, "한 결과를 네 나라에서 연 무료 결과 구획의 종류 수").toBe(1);

    const separateHtml: string[] = [];
    for (const country of COUNTRIES) {
      const own = await createFreeResultForTest({ ...BIRTH_INVITER, locale: "en" });
      const html = await renderOk(`${country} 따로 만든 결과 페이지`, () =>
        resultPageElement({ locale: "en", country, id: own.resultId }),
      );
      separateHtml.push(found(freeResultWithoutOffer(html), `${country} 따로 만든 무료 결과 구획`));
    }
    expect(new Set(separateHtml).size, "나라마다 따로 만든 결과의 무료 결과 구획 종류 수").toBe(1);
  });

  it("TC-global-launch-023 같은 생년월일의 무료 궁합 구획은 DE·GB·JE·US 에서 글자 그대로 같다", async () => {
    const created = await createMatchForTest({
      inviterBirthDate: BIRTH_INVITER.birthDate,
      partnerBirthDate: BIRTH_PARTNER.birthDate,
      locale: "en",
    });
    expect(created.matchId.length, "만든 궁합 id").toBeGreaterThan(0);

    const matchHtml: string[] = [];
    for (const country of COUNTRIES) {
      const html = await renderOk(`${country} 궁합 페이지`, () => matchPageElement({ locale: "en", country, id: created.matchId }));
      matchHtml.push(found(freeMatchWithoutOffer(html), `${country} 무료 궁합 구획`));
    }
    expect(new Set(matchHtml).size, "네 나라 무료 궁합 구획의 종류 수").toBe(1);
  });
});

describe("TC-global-launch-024 DE·GB 결과 페이지 안내 자리", () => {
  it("TC-global-launch-024 DE·GB 접속 결과 페이지의 안내 자리는 결제 버튼 대신 화면 언어의 결제 불가 안내다", async () => {
    expect(getSaleMessages("en"), "영어 판매 문구").toEqual(SALE_MESSAGES_EN);
    expect(getSaleMessages("ko"), "한국어 판매 문구").toEqual(SALE_MESSAGES_KO);

    for (const country of ["DE", "GB"]) {
      for (const locale of LOCALES) {
        const what = `${country} ${locale}`;
        const html = await renderOk(`${what} 결과 페이지`, () => resultPageElement({ locale, country, id: "result-024" }));
        const area = GL_KEYS["02.offer_area"];
        expect(countInsideKey(html, area, GL_KEYS["02.offer_title"]), `${what} 안내 자리 제목 수`).toBe(1);
        expect(countInsideKey(html, area, GL_KEYS["02.eu_unavailable_notice"]), `${what} 결제 불가 안내 수`).toBe(1);
        expect(countInsideKey(html, area, GL_KEYS["02.buy_button"]), `${what} 결제 버튼 수`).toBe(0);
        expect(countInsideKey(html, area, GL_KEYS["02.offer_price"]), `${what} 가격 줄 수`).toBe(0);

        const notice = textWithinKey(html, area, GL_KEYS["02.eu_unavailable_notice"]) ?? "";
        if (locale === "en") {
          expect(notice, `${what} 안내 글`).toBe(SPEC_EN.unavailableNotice);
          expect(notice, `${what} 안내 글이 영어 문구 상수와 같다`).toBe(SALE_MESSAGES_EN.unavailableNotice);
          expect(hangulCount(notice), `${what} 안내 글의 한글 글자 수`).toBe(0);
        } else {
          expect(SALE_MESSAGES_KO.unavailableNotice.length, "한국어 결제 불가 안내 상수").toBeGreaterThan(0);
          expect(notice, `${what} 안내 글`).toBe(SALE_MESSAGES_KO.unavailableNotice);
          expect(hangulCount(notice), `${what} 안내 글의 한글 글자 수`).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });
});

describe("TC-global-launch-025 해외 판매 나라 결제 버튼과 결제 시작", () => {
  it("TC-global-launch-025 US·SG·JP·AU·BR 접속은 en·ko 결과 페이지에 결제 버튼이 있고 결제 시작이 ready 다", async () => {
    const store = createMemoryPurchaseStore([]);
    for (const country of ["US", "SG", "JP", "AU", "BR"]) {
      for (const locale of LOCALES) {
        const what = `${country} ${locale}`;
        const resultId = genderedSubject("result-025");
        const html = await renderOk(`${what} 결과 페이지`, () => resultPageElement({ locale, country, id: resultId }));
        // 결과 페이지의 결제 버튼은 안내 카드의 결제 화면 진입 버튼이다. 그 버튼은 그 결과의 결제 화면으로 간다.
        const buyButton = textOfKey(html, EPIC_KEYS["03.guide_button"]);
        expect(buyButton, `${what} 결제 버튼`).not.toBeNull();
        // 결과 페이지는 운세 리포트(luck-deep)를 판다. epic-20261104 화면 명세 3절의 안내 카드 버튼 문구를 본다.
        if (locale === "en") expect(buyButton, `${what} 결제 버튼 글`).toContain(RESULT_COPY.en.guideCardButton);
        expect(hrefOfKey(html, EPIC_KEYS["03.guide_button"]), `${what} 결제 버튼이 가는 결제 화면 주소`).toBe(
          `${locale === "en" ? "/en" : ""}/result/${resultId}/checkout`,
        );
        // 결제창을 여는 요소는 그 버튼이 여는 결제 화면에 있다. 같은 접속의 결제 화면에서 센다.
        const checkout = await renderOk(`${what} 결제 화면`, () => checkoutScreenElement({ product: "luck-deep", subjectId: resultId, locale, country }));
        expect(payButtonsIn(checkout), `${what} 결제창을 여는 요소 수`).toBeGreaterThanOrEqual(1);

        const started = await startCheckoutForTest({ product: "luck-deep", subjectId: `subject-${what}`, locale, country }, store);
        ready(started, what);
      }
    }
  });
});

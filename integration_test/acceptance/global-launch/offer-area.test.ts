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
 * epic-20261104(ADR-0029 2.1·2.3·2.8, UXDR-0022) 뒤 판매가 열린 접속의 안내 자리는 결제 안내 카드다. 010·025 는
 * 옛 `02/03.offer_price`·`02.buy_button` 대신 안내 카드의 `guide_price`·`guide_button` 을 찾고(keys.md 97줄 「옛 Key 를 찾는 시험은 새 Key 로」),
 * 결제 화면 가격은 상품별 결제 화면 route 본문(support/guide-entry.ts)에서 읽는다. 판매 불가 갈래(024)는 옛 Key 그대로다.
 * 성별 없이 만든 결과는 결제 화면이 결과로 되돌려 보내 안내 카드를 그리지 않으므로(결과 page.tsx `sellable`, 2026-11-13 TASK-5 수리 결정)
 * '팔 수 있는 결과' 를 말하는 010·025 는 성별을 넣은 결과(id 가 `gendered-` 로 시작)를 연다. 023 은 무료 결과를 보므로 그대로 성별 없는 결과다.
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
import { RESULT_SPLIT_BODY_CLASS, RESULT_SPLIT_SLOT_CLASS } from "@/components/result-layout/layout";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { found } from "../open-to-unlock/support/assert-helpers";
import { GL_KEYS, SPEC_EN, expectHeads } from "./support/keys";
import { countInsideKey, ready, renderOk, textOfKey, textWithinKey } from "./support/b4-8-common";
import { withHtml } from "./support/dom";
import { EPIC_KEYS, PAID_SLOT_KEY, checkoutPageElement, guideEntryCount } from "./support/guide-entry";
import { BIRTH_INVITER, BIRTH_PARTNER } from "./support/fixtures";
import { restoreEnv, stubGlobalLaunchEnv } from "./support/switch";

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
  // id 가 `gendered-` 로 시작하면 성별을 넣은 결과를 돌려준다. 성별이 있어야 열 해 흐름 리포트가 생기고 안내 카드·결제 화면이 그려진다.
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return id.startsWith("gendered-") ? { ...reading, input: { ...reading.input, gender: "female" } } : reading;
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

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount, keys: true, specEn: "sale" }));

const LOCALES = ["en", "ko"] as const;

/**
 * 렌더한 HTML 에서 결제로 가는 요소 수다. 옛 결제 버튼(`payButtonCount`)에 결과·궁합 화면의 결제 화면 진입(안내 카드 버튼·고정 구매 막대 버튼)을 더한다.
 * 옛 `02.buy_button` 이 결제 폼으로 가는 링크였듯 새 진입도 결제 화면으로 가는 링크다(keys.md 97줄).
 */
const payButtonsIn = (html: string): number =>
  withHtml(html, (document) => payButtonCount(document.body) + guideEntryCount(document.body));

/** 결과 화면 안내 카드 버튼의 영어 문구다. 화면 명세 UX-epic-20261104-03 167줄(UXDR-0013 규칙으로 옮긴 영어 판)을 글자 그대로 옮겼다. */
const GUIDE_BUTTON_EN = "Preview and unlock";

/** 시기 특징 뒤 luck-deep 진입 링크의 Key 다(에픽 e2-e3-54-23 Key 레지스트리 `01.luck_deep_entry`). */
const LUCK_DEEP_ENTRY_KEY = "ux.e2_e3_54_23.01.luck_deep_entry";

/**
 * 무료 결과 구획의 안쪽 HTML 에서 유료 안내 자리와 luck-deep 진입 링크를 걷어 낸 글이다. 구획이 없으면 null 이다.
 * 결과 페이지 새 배치는 안내 자리를 운세 요약 바로 뒤, 무료 결과 구획 안에 둔다. 안내 자리는 나라마다 다르게
 * 그리는 것이 맞으므로(024·025) 023 은 그 자리를 뺀 나머지가 나라와 상관없이 같은지 본다.
 * epic-20261104 뒤 그 자리는 `paid_slot` 하나이고 안을 안내 카드·판매 안내 문장(`02.offer_area`)·없음 가운데 하나로
 * 나라와 판매 판이 고른다(ADR-0029 2.1 3). 그래서 옛 `02.offer_area` 만이 아니라 `paid_slot` 째 걷는다.
 * 진입 링크도 같다. 구매 버튼·결제 구획을 그린 접속에만 그 자리로 가는 링크가 서고 DE·GB 처럼 팔지 않는 접속에는 없다
 * (에픽 e2-e3-54-23 ADR-0027 2.3). 그 링크는 안내 자리로 가는 길이라 무료 결과 구획 목록·결과 문장에 들지 않는다.
 * 유료 안내 자리 요소가 없는 결과는 폭 1024 이상에서 한 단(`single`)으로 그려져 결과 본문의 `data-result-layout` 값과
 * 격자 클래스가 나라마다 달라진다(에픽 result-expectation-gap 테스트 계획 「기존 인수 시험 맞추기」 폭 줄). 마크업 바깥 변화라
 * 견주기 전에 그 속성과 `split` 에서만 더해지는 클래스 토큰만 뗀다. 다른 속성·글·요소는 떼지 않는다.
 * 클래스 이름은 판정 모듈 상수에서 읽는다(에픽 result-expectation-gap-2 ADR-0054 2.6).
 * 그 에픽이 더하는 `data-ux-key`(서비스 이름 줄·배치 틀)는 나라와 상관없이 같으므로 떼지 않는다.
 */
const SPLIT_ONLY_CLASSES: readonly string[] = [RESULT_SPLIT_BODY_CLASS, RESULT_SPLIT_SLOT_CLASS];

const freeResultWithoutOffer = (html: string): string | null =>
  withHtml(html, (document) => {
    const free = document.querySelector(`[data-ux-key="${GL_KEYS["02.free_result"]}"]`);
    if (free === null) return null;
    const copy = free.cloneNode(true) as Element;
    const perCountry = `[data-ux-key="${PAID_SLOT_KEY}"], [data-ux-key="${GL_KEYS["02.offer_area"]}"], [data-ux-key="${LUCK_DEEP_ENTRY_KEY}"]`;
    for (const el of Array.from(copy.querySelectorAll(perCountry))) el.remove();
    for (const el of [copy, ...Array.from(copy.querySelectorAll("*"))]) {
      el.removeAttribute("data-result-layout");
      for (const token of SPLIT_ONLY_CLASSES) el.classList.remove(token);
    }
    return copy.innerHTML;
  });

/**
 * 무료 궁합 구획의 안쪽 HTML 에서 유료 안내 자리를 걷어 낸 글이다. 구획이 없으면 null 이다.
 * epic-20261104 뒤 잠긴 궁합 본문은 유형 카드 → 잠긴 점수 → 유료 안내 자리 → 보내기 상자 순이라(ADR-0029 2.8)
 * 나라마다 다른 안내 자리(판매 접속은 안내 카드 `07.guide_card`, 판매 불가 접속은 판매 안내 문장 `03.offer_area`)가
 * 무료 궁합 구획 안으로 들어왔다. 023 은 결과 쪽과 같이 그 자리를 뺀 나머지를 견준다.
 * 안내 카드는 고정 구매 막대가 찾는 Key 없는 감싼 요소 안에 있어, 카드만 든 감싼 요소째 걷는다.
 */
const freeMatchWithoutOffer = (html: string): string | null =>
  withHtml(html, (document) => {
    const free = document.querySelector(`[data-ux-key="${GL_KEYS["03.free_match"]}"]`);
    if (free === null) return null;
    const copy = free.cloneNode(true) as Element;
    for (const el of Array.from(copy.querySelectorAll(`[data-ux-key="${GL_KEYS["03.offer_area"]}"]`))) el.remove();
    for (const card of Array.from(copy.querySelectorAll(`[data-ux-key="${EPIC_KEYS.matchGuideCard}"]`))) {
      const wrapper = card.parentElement;
      const onlyCard = wrapper !== null && wrapper !== copy && !wrapper.hasAttribute("data-ux-key") && wrapper.childElementCount === 1;
      (onlyCard ? wrapper : card).remove();
    }
    return copy.innerHTML;
  });

describe("TC-global-launch-010 안내 자리 가격과 결제 화면 가격", () => {
  it("TC-global-launch-010 US 접속의 결과·궁합 안내 자리 가격 줄은 같은 상품 결제 화면의 가격 글과 같다", async () => {
    // 결제 화면은 epic-20261104 뒤 그 결과·궁합의 상품별 결제 화면 route 다(ADR-0029 2.3). 안내 카드가 여는 그 화면과 견주도록 같은 id 를 쓴다.
    const resultId = "gendered-result-010";
    const matchId = "match-010";
    for (const locale of LOCALES) {
      const luckScreen = await renderOk(`US ${locale} 운세 결제 화면`, () =>
        checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale, country: "US" }),
      );
      const matchScreen = await renderOk(`US ${locale} 궁합 결제 화면`, () =>
        checkoutPageElement({ product: "match-deep", subjectId: matchId, locale, country: "US" }),
      );
      const resultPage = await renderOk(`US ${locale} 결과 페이지`, () =>
        resultPageElement({ locale, country: "US", id: resultId, store: createMemoryPurchaseStore([]) }),
      );
      const matchPage = await renderOk(`US ${locale} 궁합 페이지`, () =>
        matchPageElement({ locale, country: "US", id: matchId, store: createMemoryPurchaseStore([]) }),
      );

      const luckPrice = textOfKey(luckScreen, EPIC_KEYS.checkoutPrice);
      const matchPrice = textOfKey(matchScreen, EPIC_KEYS.checkoutPrice);
      expect(luckPrice, `${locale} 운세 결제 화면 가격 글`).not.toBeNull();
      expect(matchPrice, `${locale} 궁합 결제 화면 가격 글`).not.toBeNull();
      expect(textOfKey(resultPage, EPIC_KEYS.resultGuidePrice), `${locale} 결과 페이지 가격 줄`).toBe(luckPrice);
      expect(textOfKey(matchPage, EPIC_KEYS.matchGuidePrice), `${locale} 궁합 페이지 가격 줄`).toBe(matchPrice);

      if (locale === "en") {
        const area = textOfKey(resultPage, EPIC_KEYS.resultGuideCard);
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
      sharedHtml.push(found(freeResultWithoutOffer(html), `${country} 무료 결과 구획`));    }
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
        const html = await renderOk(`${what} 결과 페이지`, () => resultPageElement({ locale, country, id: "gendered-result-025" }));
        // 결과 화면의 결제 버튼은 epic-20261104 뒤 안내 카드 버튼이다(keys.md 48·97줄).
        const buyButton = textOfKey(html, EPIC_KEYS.resultGuideButton);
        expect(buyButton, `${what} 결제 버튼`).not.toBeNull();
        // 결과 페이지는 운세 리포트(luck-deep)를 판다. 버튼 문구는 이 에픽 화면 명세의 영어 판이다(ADR-0029 2.3 「미리보기 보고 열기」).
        if (locale === "en") expect(buyButton, `${what} 결제 버튼 글`).toContain(GUIDE_BUTTON_EN);
        expect(payButtonsIn(html), `${what} 결제창을 여는 요소 수`).toBeGreaterThanOrEqual(1);

        const started = await startCheckoutForTest({ product: "luck-deep", subjectId: `subject-${what}`, locale, country }, store);
        ready(started, what);
      }
    }
  });
});

// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 이번 주·올해·그룹 상세 결제 화면(화면 02·04·08)을 jsdom 에서 확인한다. TC-fortune-calendar-006.
 *
 * Key 는 화면 명세 02·04·08 의 레지스트리와, 문구는 UXDR-0006 2절 표(화면 명세 3·5·9절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.02.product_name 부터 uxkey:ux.fortune_calendar.08.pay_button 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 결제 화면은 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없고 jsdom 에 없는 브라우저 API 도 둘 부른다.
 * 그래서 open-to-unlock 결제 화면 시험처럼 쿼리는 비우고 서버 액션은 빈 함수로 바꾸며 IntersectionObserver 와 scrollIntoView 대역을 끼운다.
 * 서버 모듈 대체(시각·단계·사람·구매·그룹 저장소)는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역·세션 되돌리기를 직접 부른다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkoutScreenOf, openNoticeElement } from "@/components/fortune-calendar/ux-key";
import { periodCheckoutMessagesKo } from "@/components/fortune-calendar/messages";
import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import {
  GROUP_IDS,
  React,
  expectKeysEqualRegistry,
  expectMessagesEqual,
  kstAt,
  phrasesIn,
  settle,
  uxKeysInOrder,
} from "./support/shared";
import { follows, keyPairOf, keyedFc, keyedFcAll, ownedCookie } from "./support/widget-helpers";

vi.setConfig({ testTimeout: 60_000 }); // 결제 화면을 처음 그릴 때 화면 모듈 전체를 불러온다
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nextHeadersFortuneModule);

afterEach(cleanup);
afterEach(async () => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).resetFortuneCalendar();
});

const NOW = kstAt("2026-10-14");

beforeEach(async () => {
  // jsdom 에는 IntersectionObserver 와 scrollIntoView 가 없다. 결제 화면의 하단 고정 구매 막대와 실패 안내 이동 effect 가 부른다.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): [] {
        return [];
      }
    },
  );
  Element.prototype.scrollIntoView = () => undefined;

  const mocks = await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks");
  mocks.useNow(NOW);
  mocks.useReleased(["week", "year", "group"]);
  mocks.usePurchases(createMemoryPurchaseStore([]));
  mocks.useGroups(
    createMemoryGroupStore({
      groups: [{ id: GROUP_IDS.G, creatorResultId: "r-a", createdAt: kstAt("2026-10-01", "10:00:00"), nextMemberNo: 3 }],
      members: [
        { groupId: GROUP_IDS.G, resultId: "r-a", memberNo: 1, joinedAt: kstAt("2026-10-01", "10:00:00") },
        { groupId: GROUP_IDS.G, resultId: "r-b", memberNo: 2, joinedAt: kstAt("2026-10-02", "10:00:00") },
      ],
    }),
  );
});

// 레지스트리 Key. 화면 02(이번 주 상세)·04(올해 상세)·08(그룹 상세) 결제 화면의 요소다.
const KEY_PAIRS = [
  keyPairOf("02", "product_name", "uxkey:ux.fortune_calendar.02.product_name"),
  keyPairOf("02", "target", "uxkey:ux.fortune_calendar.02.target"),
  keyPairOf("02", "price", "uxkey:ux.fortune_calendar.02.price"),
  keyPairOf("02", "product_description", "uxkey:ux.fortune_calendar.02.product_description"),
  keyPairOf("02", "delivery_method", "uxkey:ux.fortune_calendar.02.delivery_method"),
  keyPairOf("02", "withdrawal_notice", "uxkey:ux.fortune_calendar.02.withdrawal_notice"),
  keyPairOf("02", "anyone_opens_notice", "uxkey:ux.fortune_calendar.02.anyone_opens_notice"),
  keyPairOf("02", "consent_checkbox", "uxkey:ux.fortune_calendar.02.consent_checkbox"),
  keyPairOf("02", "consent_label", "uxkey:ux.fortune_calendar.02.consent_label"),
  keyPairOf("02", "pay_button", "uxkey:ux.fortune_calendar.02.pay_button"),
  keyPairOf("04", "product_name", "uxkey:ux.fortune_calendar.04.product_name"),
  keyPairOf("04", "target", "uxkey:ux.fortune_calendar.04.target"),
  keyPairOf("04", "price", "uxkey:ux.fortune_calendar.04.price"),
  keyPairOf("04", "product_description", "uxkey:ux.fortune_calendar.04.product_description"),
  keyPairOf("04", "delivery_method", "uxkey:ux.fortune_calendar.04.delivery_method"),
  keyPairOf("04", "withdrawal_notice", "uxkey:ux.fortune_calendar.04.withdrawal_notice"),
  keyPairOf("04", "anyone_opens_notice", "uxkey:ux.fortune_calendar.04.anyone_opens_notice"),
  keyPairOf("04", "consent_checkbox", "uxkey:ux.fortune_calendar.04.consent_checkbox"),
  keyPairOf("04", "consent_label", "uxkey:ux.fortune_calendar.04.consent_label"),
  keyPairOf("04", "pay_button", "uxkey:ux.fortune_calendar.04.pay_button"),
  keyPairOf("08", "product_name", "uxkey:ux.fortune_calendar.08.product_name"),
  keyPairOf("08", "target", "uxkey:ux.fortune_calendar.08.target"),
  keyPairOf("08", "price", "uxkey:ux.fortune_calendar.08.price"),
  keyPairOf("08", "product_description", "uxkey:ux.fortune_calendar.08.product_description"),
  keyPairOf("08", "delivery_method", "uxkey:ux.fortune_calendar.08.delivery_method"),
  keyPairOf("08", "withdrawal_notice", "uxkey:ux.fortune_calendar.08.withdrawal_notice"),
  keyPairOf("08", "open_notice", "uxkey:ux.fortune_calendar.08.open_notice"),
  keyPairOf("08", "consent_checkbox", "uxkey:ux.fortune_calendar.08.consent_checkbox"),
  keyPairOf("08", "consent_label", "uxkey:ux.fortune_calendar.08.consent_label"),
  keyPairOf("08", "pay_button", "uxkey:ux.fortune_calendar.08.pay_button"),
];

const WITHDRAWAL_NOTICE =
  "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.";

interface CheckoutCase {
  screen: "02" | "04" | "08";
  notice: "anyone_opens_notice" | "open_notice";
  absentNotice: "anyone_opens_notice" | "open_notice";
  subjectId: string;
  periodKey: string;
  canonical: Record<string, string>;
}

// UXDR-0006 2절 표(화면 명세 3·5·9절)의 한국어 문구다.
const CASES: Readonly<Record<PeriodProduct, CheckoutCase>> = {
  "week-deep": {
    screen: "02",
    notice: "anyone_opens_notice",
    absentNotice: "open_notice",
    subjectId: "m-fc-x",
    periodKey: "2026-10-12",
    canonical: {
      productName: "이번 주 상세",
      target: "대상: 이 궁합 · 10월 12일(월)부터 시작하는 주",
      price: "1,000원 · 한 번만 결제",
      description: "상세 풀이, 데이트 코스, 로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)이 담깁니다.",
      deliveryMethodHeading: "상품 제공 방법",
      deliveryMethod:
        "결제가 확인되면 궁합 화면에 이번 주 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 이번 주 상세가 열리며, 그때 제공이 시작됩니다. 산 주가 지난 뒤에도 같은 내용을 다시 볼 수 있습니다.",
      withdrawalHeading: "청약철회 안내",
      withdrawalNotice: WITHDRAWAL_NOTICE,
      openNotice:
        "결제가 확인되면 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다.",
      consentLabel: "열어보기를 누르면 이번 주 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다.",
      payButton: "결제하기",
    },
  },
  "year-deep": {
    screen: "04",
    notice: "anyone_opens_notice",
    absentNotice: "open_notice",
    subjectId: "r-x",
    periodKey: "2026",
    canonical: {
      productName: "올해 상세",
      target: "대상: 이 결과 · 2026년",
      price: "1,000원 · 한 번만 결제",
      description: "이 결과의 그해 세운과 개인년으로 풀어 쓴 한 해의 상세가 담깁니다.",
      deliveryMethodHeading: "상품 제공 방법",
      deliveryMethod:
        "결제가 확인되면 결과 화면에 올해 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 올해 상세가 열리며, 그때 제공이 시작됩니다. 해가 바뀐 뒤에도 산 해의 상세를 다시 볼 수 있고, 새해의 올해 상세는 따로 삽니다.",
      withdrawalHeading: "청약철회 안내",
      withdrawalNotice: WITHDRAWAL_NOTICE,
      openNotice:
        "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다.",
      consentLabel: "열어보기를 누르면 올해 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다.",
      payButton: "결제하기",
    },
  },
  "group-deep": {
    screen: "08",
    notice: "open_notice",
    absentNotice: "anyone_opens_notice",
    subjectId: GROUP_IDS.G,
    periodKey: "2026",
    canonical: {
      productName: "그룹 상세",
      target: "대상: 이 그룹의 내 기준 · 2026년",
      price: "1,000원 · 한 번만 결제",
      description:
        "그룹 동료마다 일하는 방식 축별 점수와 풀이, 그해 같이 일하는 요령이 담깁니다. 축별 점수와 풀이는 해가 바뀌어도 같고, 같이 일하는 요령은 산 해의 것만 열립니다. 산 뒤 들어오는 동료도 추가 결제 없이 더해집니다.",
      deliveryMethodHeading: "상품 제공 방법",
      deliveryMethod:
        "결제가 확인되면 그룹 화면에 내 기준 그룹 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 그룹 상세가 열리며, 그때 제공이 시작됩니다. 해가 바뀐 뒤에도 산 해의 상세를 다시 볼 수 있습니다. 그룹이 지워지거나 내가 그룹에서 나가도 산 상세는 그때의 동료로 내 결과 화면에서 계속 볼 수 있습니다.",
      withdrawalHeading: "청약철회 안내",
      withdrawalNotice: WITHDRAWAL_NOTICE,
      openNotice:
        "결제가 확인되면 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있으며, 열면 그때부터 단순 변심으로는 환불할 수 없습니다. 다른 동료에게는 내 기준 상세가 열리지 않습니다.",
      consentLabel: "열어보기를 누르면 그룹 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다.",
      payButton: "결제하기",
    },
  },
};

const PRODUCTS: readonly PeriodProduct[] = ["week-deep", "year-deep", "group-deep"];

describe("세 상품 결제 화면", () => {
  it("TC-fortune-calendar-006 세 상품의 결제 화면이 금액·대상 줄·다섯 요소 순서를 지키고 경계 알림이 없다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0006 2절 결제 화면 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    for (const product of PRODUCTS) {
      const { periodKey, canonical } = CASES[product];
      expectMessagesEqual({ ...periodCheckoutMessagesKo(product, periodKey) }, canonical);
    }

    for (const product of PRODUCTS) {
      const { screen, notice, absentNotice, subjectId, canonical } = CASES[product];
      const built = await settle(() => periodCheckoutScreenElement({ product, subjectId, locale: "ko", now: NOW, cookieHeader: product === "group-deep" ? ownedCookie(["r-b"]) : undefined }));
      const element = found(built.ok ? built.value : null, `${product} 결제 화면 요소`);
      const { container } = render(element);

      expect(checkoutScreenOf(product), `${product} 화면 번호`).toBe(screen);
      expect(openNoticeElement(product), `${product} 고지 요소 이름`).toBe(notice);

      const order = [
        "product_name",
        "target",
        "price",
        "product_description",
        "delivery_method",
        "withdrawal_notice",
        notice,
        "consent_label",
        "consent_checkbox",
        "pay_button",
      ].map((name) => `ux.fortune_calendar.${screen}.${name}`);
      const observed = uxKeysInOrder(container.innerHTML).filter((key) => order.includes(key));
      expect(observed, `${product} 요소 순서`).toEqual(order);

      const price = found(keyedFc(container, screen, "price"), `${product} price`);
      const target = found(keyedFc(container, screen, "target"), `${product} target`);
      expect(price.textContent?.trim(), `${product} 금액 줄`).toBe("1,000원 · 한 번만 결제");
      expect(target.textContent?.trim(), `${product} 대상 줄`).toBe(canonical.target);
      expect(target.nextElementSibling, `${product} 대상 줄 바로 다음 형제는 금액 줄이다(경계 알림 없음)`).toBe(price);

      const noticeElement = found(keyedFc(container, screen, notice), `${product} ${notice}`);
      const withdrawal = found(keyedFc(container, screen, "withdrawal_notice"), `${product} withdrawal_notice`);
      const label = found(keyedFc(container, screen, "consent_label"), `${product} consent_label`);
      const payButton = found(keyedFc(container, screen, "pay_button"), `${product} pay_button`);
      expect(noticeElement.textContent?.trim(), `${product} 고지 문구`).toBe(canonical.openNotice);
      expect(follows(withdrawal, noticeElement), `${product} 고지는 청약철회 안내 뒤`).toBe(true);
      expect(follows(noticeElement, label), `${product} 고지는 결제 확인 칸 앞`).toBe(true);
      expect(label.contains(found(keyedFc(container, screen, "consent_checkbox"), `${product} consent_checkbox`)), `${product} 체크 칸은 label 안`).toBe(true);
      expect(payButton.textContent?.trim(), `${product} 결제 버튼`).toBe("결제하기");
      expect(keyedFcAll(container, screen, absentNotice), `${product} 다른 상품의 고지 요소`).toHaveLength(0);

      if (product === "week-deep") {
        const description = found(keyedFc(container, screen, "product_description"), "week-deep product_description");
        expect(description.textContent, "02 담긴 것 설명").toContain("로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)");
      }
      expect(container.querySelectorAll('input[type="hidden"]'), `${product} hidden 입력`).toHaveLength(0);
      const strayData = Array.from(container.querySelectorAll("*")).flatMap((node) =>
        node.getAttributeNames().filter((name) => name.startsWith("data-") && name !== "data-ux-key"),
      );
      expect(strayData, `${product} data-ux-key 밖의 data-* 속성`).toEqual([]);
      expect(phrasesIn(container, ["정기", "구독", "자동 결제"]), `${product} 정기 결제로 읽히는 표현`).toEqual([]);
      cleanup();
    }
  });
});

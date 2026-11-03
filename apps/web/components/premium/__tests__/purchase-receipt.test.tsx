// @vitest-environment jsdom

/**
 * 계약 내용 화면의 제공 방법 칸을 새 컴포넌트로 바꾼 뒤에도 다른 줄이 예전 그대로인지 jsdom 에서 확인한다.
 * 줄 이름이 놓인 순서, 줄마다 이름(dt) 하나와 값(dd) 하나인 모양, 제공 방법 밖 일곱 줄의 값을 본다.
 * 제공 방법 칸의 문구 자체는 인수 시험 TC-052 가 UXDR-0003 과 견주므로 여기서는 다루지 않는다.
 *
 * 시험 진입점 `contractScreenElement` 는 모듈 대체 없이 그려진다(`contract-screen.test.tsx` 에서 확인한 내용이다).
 * 페이지 모듈을 처음 불러오는 데 오래 걸릴 수 있어 파일 머리에서 시간 제한을 늘린다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { products } from "@crossfate/narrate";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { contractScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { getMessages } from "@/i18n/messages";
import { BUSINESS, BUSINESS_EN, CONTACT_EMAIL } from "@/lib/legal";

vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);

async function renderReceipt() {
  return render(await contractScreenElement({ product: "luck-deep", subjectId: "subject-receipt", locale: "ko" }));
}

/** 계약 내용 구획 안 줄 하나(이름과 값을 감싼 div)를 위에서부터 차례로 돌려준다. */
function rowsOf(container: HTMLElement): HTMLElement[] {
  const area = container.querySelector("[data-print-area]");
  if (area === null) throw new Error("계약 내용 구획(data-print-area)이 그려지지 않았습니다");
  return Array.from(area.querySelectorAll<HTMLElement>("dl > div"));
}

describe("계약 내용 화면의 줄", () => {
  it("계약 내용 화면을 열면 상호 상품 결제 금액 결제 시각 거래번호 제공 방법 청약철회 문의 순서로 줄 이름이 나온다", async () => {
    const { container } = await renderReceipt();
    const labels = rowsOf(container).map((row) => row.firstElementChild?.textContent);
    expect(labels).toEqual(["상호", "상품", "결제 금액", "결제 시각", "거래번호", "제공 방법", "청약철회", "문의"]);
  });

  it("계약 내용 화면을 열면 제공 방법 줄을 포함한 모든 줄이 이름 dt 하나와 값 dd 하나로 이루어진다", async () => {
    const { container } = await renderReceipt();
    const rows = rowsOf(container);
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      const tags = Array.from(row.children).map((child) => child.tagName);
      expect(tags, `줄 ${row.textContent} 의 자식 태그`).toEqual(["DT", "DD"]);
    }
  });

  it("계약 내용 화면을 열면 제공 방법을 뺀 일곱 줄의 값이 구매 기록과 사업자 정보 그대로 나온다", async () => {
    const { container } = await renderReceipt();
    const values = rowsOf(container)
      .filter((row) => row.firstElementChild?.textContent !== "제공 방법")
      .map((row) => row.lastElementChild?.textContent);
    expect(values).toEqual([
      BUSINESS.company,
      products("ko")["luck-deep"].name,
      expect.stringMatching(/^[\d,]+원$/),
      "2026-11-02 10:00",
      "pay-test-contract",
      getMessages("ko").ui.paywall.withdrawalNote,
      CONTACT_EMAIL,
    ]);
  });
});

// 영어 결과에서 USD 로 결제한 손님의 계약 내용 구획이다. 상호·제공 방법이 한국어로, 금액이 "199원" 으로 나온 결함을 막는다.
describe("영어 USD 결제의 계약 내용 화면", () => {
  beforeEach(() => vi.stubEnv("ENABLED_LOCALES", "ko,en"));
  afterEach(() => vi.unstubAllEnvs());

  it.each(["luck-deep", "match-deep"] as const)("%s 계약 내용 구획 글 어디에도 한글이 없고 금액은 US$1.99 다", async (product) => {
    const { container } = render(
      await contractScreenElement({
        product,
        subjectId: `subject-receipt-en-${product}`,
        locale: "en",
        payment: { currency: "USD", amount: 199 },
      }),
    );
    const area = container.querySelector("[data-print-area]");
    expect(area?.textContent ?? "").not.toMatch(/[ㄱ-ㆎ가-힣]/);
    const rows = rowsOf(container);
    const valueByLabel = new Map(rows.map((row) => [row.firstElementChild?.textContent, row.lastElementChild?.textContent]));
    expect(valueByLabel.get("Business name")).toBe(BUSINESS_EN.company);
    expect(valueByLabel.get("Amount paid")).toBe("US$1.99");
    expect(valueByLabel.has("How it's delivered")).toBe(true);
  });
});

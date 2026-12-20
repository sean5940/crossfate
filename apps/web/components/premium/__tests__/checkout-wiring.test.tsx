// @vitest-environment jsdom

/**
 * 결제 화면 전체를 jsdom 에서 그려서 체크 칸과 결제 버튼이 예전처럼 이어져 있는지 확인한다.
 * 체크해야 결제 버튼이 켜지는 규칙, 처리 중 화면의 진행 표시 자리, 구매자 정보 칸과 결제 실패 안내의 위치, 접힘 안 안내와 제한 사실 문장의 글자 모양을 본다.
 *
 * 결제 화면은 라우터 훅과 서버 액션 모듈을 불러서 jsdom 에 그대로 올릴 수 없고 jsdom 에 없는 브라우저 API 도 둘 부른다.
 * 쿼리는 비워 ?pay=failed 가 없는 주소로 두고 서버 액션은 부르지 않는 빈 함수로 바꾼다.
 * IntersectionObserver 와 scrollIntoView 는 아무것도 하지 않는 대역을 시험마다 끼웠다 뺀다.
 * 네 대체 모두 결제 화면을 그리기 위한 환경 대역이고 시험이 판정하는 협력자가 아니다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { uxKeyGL } from "@/components/global-launch/ux-key";
import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { uxKeyCheckoutFold } from "@/components/open-step/ux-key";
import { checkoutScreenElement, type CheckoutScreenPhase } from "@/components/open-step/__tests__/premium-screens";
import { getMessages } from "@/i18n/messages";

vi.setConfig({ testTimeout: 60_000 }); // 결제 화면을 처음 그릴 때 화면 모듈 전체를 불러온다
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}) }));

beforeEach(() => {
  // jsdom 에는 IntersectionObserver 가 없다. 결제 화면의 하단 고정 구매 막대가 effect 에서 만든다.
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
  // scrollIntoView 도 jsdom 에 없다. 결제 실패 안내를 화면 안으로 옮기는 effect 가 부른다.
  Element.prototype.scrollIntoView = () => undefined;
});
afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

const { pending: PENDING_TEXT } = getMessages("ko").ui.paywall;
const PAY_BUTTON_TEXT = "결제하기";
const PAY_PROGRESS_KEY = uxKeyGL("04", "pay_progress");
const PAY_ERROR_KEY = uxKeyGL("04", "pay_error");

async function renderCheckout(phase: CheckoutScreenPhase) {
  return render(await checkoutScreenElement({ product: "luck-deep", subjectId: "subject-wiring", locale: "ko", phase }));
}

/** 화면 04 요소를 찾는다. 없으면 시험이 읽을 수 있는 메시지로 던진다. */
function keyed<T extends HTMLElement>(root: ParentNode, element: string): T {
  const found = root.querySelector<T>(`[data-ux-key="ux.open_to_unlock.04.${element}"]`);
  if (found === null) throw new Error(`화면 04 요소 ${element} 가 그려지지 않았습니다`);
  return found;
}

/** 문서 순서에서 `later` 가 `earlier` 보다 뒤에 오면 참이다. */
function follows(earlier: Node, later: Node): boolean {
  return (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}

/** 처리 중 덮개(aria-busy)가 아닌 진행 표시 줄이다. 없으면 null 이다. */
function progressLine(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>('[role="status"]:not([aria-busy])');
}

describe("결제 화면의 체크 칸과 결제 버튼", () => {
  it("처음에는 체크 칸이 해제된 consent 이름의 체크 상자이고 결제 버튼은 결제하기 글에 눌 수 없다", async () => {
    const { container } = await renderCheckout("idle");

    const checkbox = keyed<HTMLInputElement>(container, "consent_checkbox");
    const payButton = keyed<HTMLButtonElement>(container, "pay_button");
    expect(checkbox.type, "체크 칸 type").toBe("checkbox");
    expect(checkbox.name, "체크 칸 name").toBe("consent");
    expect(checkbox.checked, "체크 칸 처음 상태").toBe(false);
    expect(payButton.type, "결제 버튼 type").toBe("submit");
    expect(payButton.disabled, "결제 버튼 처음 상태").toBe(true);
    expect(payButton.textContent, "결제 버튼 글").toBe(PAY_BUTTON_TEXT);
  });

  it("체크 칸을 누르면 결제 버튼이 켜진다", async () => {
    const { container } = await renderCheckout("idle");

    fireEvent.click(keyed<HTMLInputElement>(container, "consent_checkbox"));

    expect(keyed<HTMLButtonElement>(container, "pay_button").disabled).toBe(false);
  });

  it("체크한 칸을 한 번 더 누르면 결제 버튼이 다시 꺼진다", async () => {
    const { container } = await renderCheckout("idle");
    const checkbox = keyed<HTMLInputElement>(container, "consent_checkbox");

    fireEvent.click(checkbox);
    fireEvent.click(checkbox);

    expect(keyed<HTMLButtonElement>(container, "pay_button").disabled).toBe(true);
  });

  it("처리 중 화면에서는 체크 칸을 눌러도 결제 버튼이 꺼진 채다", async () => {
    const { container } = await renderCheckout("pending");

    fireEvent.click(keyed<HTMLInputElement>(container, "consent_checkbox"));

    expect(keyed<HTMLInputElement>(container, "consent_checkbox").checked, "체크 칸은 눌린다").toBe(true);
    expect(keyed<HTMLButtonElement>(container, "pay_button").disabled, "결제 버튼").toBe(true);
  });
});

describe("결제 화면의 진행 표시", () => {
  it("처리 중 화면은 결제 버튼 안에 처리 중 문구 한 줄을 보인다", async () => {
    const { container } = await renderCheckout("pending");

    const line = progressLine(container);
    const payButton = keyed<HTMLButtonElement>(container, "pay_button");
    expect(line?.textContent, "진행 표시 줄").toBe(PENDING_TEXT);
    expect(line?.getAttribute("data-ux-key"), "진행 표시 Key").toBe(PAY_PROGRESS_KEY);
    expect(payButton.contains(line), "버튼 안에 온다").toBe(true);
    expect(payButton.textContent, "버튼 글 뒤에 진행 문구가 붙는다").toBe(`${PAY_BUTTON_TEXT}${PENDING_TEXT}`);
  });

  it("처음 화면에는 진행 표시 줄이 없다", async () => {
    const { container } = await renderCheckout("idle");

    expect(progressLine(container)).toBeNull();
  });
});

describe("결제 화면의 구매자 정보 칸과 결제 실패 안내", () => {
  it("구매자 정보 칸 셋은 접힌 안내 뒤 제한 사실 문장 앞에 온다", async () => {
    const { container } = await renderCheckout("idle");
    const fold = container.querySelector(`[data-ux-key="${uxKeyCheckoutFold("notice_fold")}"]`);
    const sentence = container.querySelector(`[data-ux-key="${uxKeyCheckoutFold("restriction_sentence")}"]`);
    expect(fold, "접힌 안내").not.toBeNull();
    expect(sentence, "제한 사실 문장").not.toBeNull();

    for (const id of ["payer-name", "payer-phone", "payer-email"]) {
      const field = container.querySelector(`#${id}`);
      expect(field, `${id} 칸`).not.toBeNull();
      expect(follows(fold as Element, field as Element), `${id} 는 접힌 안내 뒤`).toBe(true);
      expect(follows(field as Element, sentence as Element), `${id} 는 제한 사실 문장 앞`).toBe(true);
    }
  });

  it("결제 실패 안내는 결제 버튼 밖 바로 뒤에 온다", async () => {
    const { container } = await renderCheckout("failed");

    const alert = container.querySelector('[role="alert"]');
    const payButton = keyed(container, "pay_button");
    expect(alert, "결제 실패 안내").not.toBeNull();
    expect(alert?.getAttribute("data-ux-key"), "실패 안내 Key").toBe(PAY_ERROR_KEY);
    expect(payButton.contains(alert), "결제 버튼 밖").toBe(false);
    expect(payButton.nextElementSibling, "결제 버튼 바로 뒤").toBe(alert);
  });
});

describe("결제 화면의 글자 모양", () => {
  it("접힘 안 청약철회 안내와 누구나 열기 고지는 면·테두리 없이 16px 글자로 그려진다", async () => {
    const { container } = await renderCheckout("idle");

    for (const element of ["withdrawal_notice", "anyone_opens_notice"]) {
      const classes = Array.from(keyed(container, element).classList);
      const boxed = classes.filter((token) => /^(bg-|border|rounded)/.test(token));
      expect(boxed, `${element} 의 면·테두리 클래스`).toEqual([]);
      expect(classes, `${element} 글자 크기`).toContain("text-base");
    }
  });

  it("제한 사실 문장은 리포트 자리 안내 띠와 같은 클래스를 모두 가진다", async () => {
    const { container } = await renderCheckout("idle");
    const sentence = container.querySelector(`[data-ux-key="${uxKeyCheckoutFold("restriction_sentence")}"]`);
    expect(sentence, "제한 사실 문장").not.toBeNull();

    const classes = Array.from((sentence as Element).classList);
    for (const token of NOTICE_BOX_CLASS.split(/\s+/)) {
      expect(classes, `제한 사실 문장 클래스에 ${token}`).toContain(token);
    }
  });

  it("안내 띠 클래스는 16px 글자에 굵기 700 을 낸다", () => {
    expect(NOTICE_BOX_CLASS.split(/\s+/)).toEqual(expect.arrayContaining(["text-base", "font-bold"]));
  });

  it("결제 확인 칸 문구는 16px 글자다", async () => {
    const { container } = await renderCheckout("idle");

    expect(Array.from(keyed(container, "consent_label").classList)).toContain("text-base");
  });
});

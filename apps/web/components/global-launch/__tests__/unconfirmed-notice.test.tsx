// @vitest-environment jsdom

/**
 * 결제 미확인 구매의 리포트 자리를 jsdom 에서 확인한다.
 * 제목, 안내(role="status"), 문의처가 이 순서로 한 자리 안에 있고 열어보기·구매·결제 다시 하기 요소는 없는지 본다.
 * 문구 값은 unconfirmed-messages.test.ts 가, 갈래 판정은 report-view.test.ts 가 맡는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ReportArea } from "@/components/open-step/ReportArea";
import { getOpenStepMessages } from "@/components/open-step/messages";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { UNCONFIRMED_MESSAGES_EN, UNCONFIRMED_MESSAGES_KO } from "../unconfirmed-messages";

afterEach(cleanup);

function renderUnconfirmed(product: PremiumProduct, locale: "ko" | "en" = "ko") {
  const messages = locale === "en" ? UNCONFIRMED_MESSAGES_EN : UNCONFIRMED_MESSAGES_KO;
  return render(
    <ReportArea
      view={{ kind: "unconfirmed", product, subjectId: "subject-1", title: "리포트 제목" }}
      messages={getOpenStepMessages(locale)}
      unconfirmedMessages={messages}
      contact="contact@example.test"
    />,
  );
}

function keysOf(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("[data-ux-key]")).map((el) => el.getAttribute("data-ux-key") ?? "");
}

describe("결제 미확인 리포트 자리", () => {
  it("운세 구매가 결제 미확인이면 리포트 자리에 제목, 안내, 문의처가 이 순서로 나온다", () => {
    const { container } = renderUnconfirmed("luck-deep");
    expect(keysOf(container)).toEqual([
      "ux.open_to_unlock.01.report_area",
      "ux.open_to_unlock.01.report_title",
      "ux.global_launch.02.unconfirmed_notice",
      "ux.global_launch.02.unconfirmed_contact",
    ]);
  });

  it("궁합 구매가 결제 미확인이면 안내와 문의처 Key 가 03 화면 번호로 나온다", () => {
    const { container } = renderUnconfirmed("match-deep");
    expect(keysOf(container)).toEqual([
      "ux.open_to_unlock.02.report_area",
      "ux.open_to_unlock.02.report_title",
      "ux.global_launch.03.unconfirmed_notice",
      "ux.global_launch.03.unconfirmed_contact",
    ]);
  });

  it("결제 미확인 안내는 role 이 status 이고 문의처 줄에 문의처 값이 이어 붙는다", () => {
    const { container } = renderUnconfirmed("luck-deep", "en");
    const notice = container.querySelector('[data-ux-key="ux.global_launch.02.unconfirmed_notice"]');
    const contact = container.querySelector('[data-ux-key="ux.global_launch.02.unconfirmed_contact"]');
    expect(notice?.getAttribute("role")).toBe("status");
    expect(notice?.textContent).toBe(UNCONFIRMED_MESSAGES_EN.notice);
    expect(contact?.textContent).toBe("Contact us: contact@example.test");
  });

  it("결제 미확인 리포트 자리에는 버튼과 목차와 열기 전 안내가 없다", () => {
    const { container } = renderUnconfirmed("luck-deep");
    expect(container.querySelectorAll("button, a, ol")).toHaveLength(0);
    const keys = keysOf(container).join(" ");
    for (const absent of ["open_button", "toc", "pre_open_notice", "anyone_opens_notice", "buy_button"]) {
      expect(keys).not.toContain(absent);
    }
  });
});

// @vitest-environment jsdom

/**
 * 찾을 수 없는 화면이 넘겨받은 Key 를 요소에 싣고, 영어 화면에서 영어 문구와 홈 링크를 내는지 jsdom 에서 확인한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { uxKeyGL } from "@/components/global-launch/ux-key";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

import { NotFoundScreen } from "../NotFoundScreen";

afterEach(cleanup);

function renderEnglish(uxKey: string) {
  return render(
    <I18nProvider locale="en" messages={pickClientMessages(getMessages("en").ui)}>
      <NotFoundScreen uxKey={uxKey} />
    </I18nProvider>,
  );
}

describe("찾을 수 없는 화면", () => {
  it("결과 없음 Key 를 넘기면 화면 요소에 02 result_error Key 가 실린다", () => {
    const { container } = renderEnglish(uxKeyGL("02", "result_error"));
    expect(container.querySelector(`[data-ux-key="${uxKeyGL("02", "result_error")}"]`)).not.toBeNull();
  });

  // 위 시험의 짝이다. 공통 404 는 06 not_found 로 남는다.
  it("공통 Key 를 넘기면 화면 요소에 06 not_found Key 가 실리고 결과 없음 Key 는 없다", () => {
    const { container } = renderEnglish(uxKeyGL("06", "not_found"));
    expect(container.querySelector(`[data-ux-key="${uxKeyGL("06", "not_found")}"]`)).not.toBeNull();
    expect(container.querySelector(`[data-ux-key="${uxKeyGL("02", "result_error")}"]`)).toBeNull();
  });

  it("영어 화면이면 문구에 한글이 없고 홈 링크가 영어 경로로 간다", () => {
    const { container } = renderEnglish(uxKeyGL("02", "result_error"));
    expect(container.textContent ?? "").not.toMatch(/[가-힣]/);
    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/en");
  });
});

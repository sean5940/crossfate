// @vitest-environment jsdom

/**
 * 열어보기 요청 본문에 locale 이 실리는지 jsdom 에서 확인한다.
 * fetch 는 실패 응답을 주는 대역으로 바꿔 요청 본문만 본다. 열린 뒤의 화면은 인수 테스트가 맡는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { OpenStepReport } from "../OpenStepReport";
import { OPEN_STEP_MESSAGES_EN } from "../messages";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

async function pressOpenAndReadBody(locale: "en" | undefined): Promise<unknown> {
  const fetchFn = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response("{}", { status: 500 }));
  vi.stubGlobal("fetch", fetchFn);

  const { container } = render(
    <OpenStepReport
      product="luck-deep"
      subjectId="subject-1"
      title="Report"
      toc={["Section"]}
      messages={OPEN_STEP_MESSAGES_EN}
      locale={locale}
    />,
  );
  const button = container.querySelector("button");
  if (button === null) throw new Error("열어보기 버튼이 없다");
  fireEvent.click(button);

  await waitFor(() => expect(fetchFn).toHaveBeenCalledTimes(1));
  const init = fetchFn.mock.calls[0]?.[1];
  return typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
}

describe("열어보기 요청 본문의 locale", () => {
  it("locale 을 en 으로 주고 열어보기를 누르면 요청 본문에 locale en 이 실린다", async () => {
    expect(await pressOpenAndReadBody("en")).toEqual({ product: "luck-deep", subjectId: "subject-1", locale: "en" });
  });

  // 위 시험의 짝이다. 안 주면 옛 본문 그대로라 서버가 ko 로 읽는다.
  it("locale 을 주지 않고 열어보기를 누르면 요청 본문에 locale 이 없다", async () => {
    expect(await pressOpenAndReadBody(undefined)).toEqual({ product: "luck-deep", subjectId: "subject-1" });
  });
});

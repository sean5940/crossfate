// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * jsdom 환경에서 위젯 인수 시험이 쓸 도구가 서는지 확인하는 파일이다.
 * - @testing-library/react 가 data-ux-key 요소를 그리고 찾는다. cleanup 을 부르면 사라진다.
 * - shared.ts 로 가져온 운세 달력 지원 모듈이 jsdom 에서 불러와지고 값을 낸다.
 * - jsdom 에서 전역 fetch 를 바꿔 끼우고 되돌릴 수 있다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 * 실제 화면 코드의 동작은 단언하지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FIXTURE_PAIRS, React, areaTextByTitle, buildPeriodForbidden, stubFetch, uxKeysInOrder, weekdayOf } from "./support/shared";

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("env: jsdom 에서 요소 그리기", () => {
  it("env: data-ux-key 요소를 그리고 찾으면 HTMLDivElement 가 나온다", () => {
    const { container } = render(<div data-ux-key="ux.fortune_calendar.01.x" />);

    expect(container.querySelector('[data-ux-key="ux.fortune_calendar.01.x"]')).toBeInstanceOf(HTMLDivElement);
  });

  it("env: cleanup 을 부르면 그려 둔 요소가 문서에서 사라진다", () => {
    render(<div data-ux-key="ux.fortune_calendar.01.x" />);
    expect(document.querySelector('[data-ux-key="ux.fortune_calendar.01.x"]')).not.toBeNull();

    cleanup();

    expect(document.querySelector('[data-ux-key="ux.fortune_calendar.01.x"]')).toBeNull();
  });
});

describe("env: jsdom 에서 지원 모듈 가져오기", () => {
  it("env: shared 로 가져온 짝 픽스처는 열일곱 짝이고 날짜 도우미는 2026-10-12 를 월요일로 읽는다", () => {
    expect(FIXTURE_PAIRS).toHaveLength(17);
    expect(weekdayOf("2026-10-12")).toBe(1);
  });

  it("env: shared 로 가져온 금지 목록 만들기는 jsdom 에서도 빈 사전을 조각 0개로 알린다", () => {
    expect(() => buildPeriodForbidden("이번 주 상세", {})).toThrow("조각 0개");
  });

  it("env: shared 로 가져온 Key 읽기가 jsdom 에서 같은 Key 둘을 문서 순서로 담고 제목으로 영역을 가른다", () => {
    const html =
      '<div data-ux-key="a.area"><b data-ux-key="a.title">첫째</b></div>' +
      '<div data-ux-key="a.area"><b data-ux-key="a.title">둘째</b><i data-ux-key="a.body">본문</i></div>';

    expect(uxKeysInOrder(html)).toEqual(["a.area", "a.title", "a.area", "a.title", "a.body"]);
    expect(areaTextByTitle(html, { areaKey: "a.area", titleKey: "a.title", title: "둘째" })?.keys).toEqual(["a.title", "a.body"]);
  });
});

describe("env: jsdom 에서 fetch 바꿔 끼우기", () => {
  it("env: 전역 fetch 를 상태 코드 503 으로 바꿔 끼우면 그 응답이 오고 되돌리면 원래 fetch 로 돌아온다", async () => {
    const original = globalThis.fetch;
    stubFetch(async () => new Response("busy", { status: 503 }));

    const response = await fetch("http://localhost/api/fortune-calendar/open");
    vi.unstubAllGlobals();

    expect(response.status).toBe(503);
    expect(globalThis.fetch).toBe(original);
  });
});

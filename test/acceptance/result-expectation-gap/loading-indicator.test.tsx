// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결과 페이지의 불러오는 중 표시(`loading.tsx` 기본 export)에 유형 이름·그림과 성격 설명이 없는지 본다(TC-023).
 * 로캘은 `useParams()` 에서 읽으므로 `next/navigation` 의 `useParams` 를 모듈 대체한다.
 * 던지는 렌더는 빈 화면으로 보고 요소 수 단언이 assertion 으로 실패하게 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { describeError } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { expectFixturesReady, expectKeysMatchRegistry, expectLayoutMessages, loadRepresentatives } from "../../../integration_test/acceptance/result-expectation-gap/head-checks";

import { React, findAllByKey, loadReadings, uxKey } from "./support/shared";

const nav = vi.hoisted(() => ({ params: { locale: "ko", id: "" } }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useParams: () => nav.params,
}));
vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);

type LoadingComponent = () => React.ReactElement | null;

function renderLoading(Loading: LoadingComponent): { container: HTMLElement; error: string | null } {
  try {
    return { container: render(<Loading />).container, error: null };
  } catch (error) {
    return { container: document.createElement("div"), error: describeError(error) };
  }
}

/** 렌더 안의 모든 텍스트와 속성 값이다. */
function allStrings(container: HTMLElement): string[] {
  const attributes = Array.from(container.querySelectorAll("*")).flatMap((element) => Array.from(element.attributes).map((attribute) => attribute.value));
  return [container.textContent ?? "", ...attributes];
}

it("TC-result-expectation-gap-023 불러오는 중 표시에 유형 이름·그림과 성격 설명이 없다", async () => {
  await expectKeysMatchRegistry();
  await expectLayoutMessages("ko");
  await expectLayoutMessages("en");
  await expectFixturesReady();
  const { R_MAIN } = await loadRepresentatives();
  const entries = await loadReadings(["ko"]);
  const forbidden = entries
    .flatMap((entry) => {
      const reading = entry.readings.ko;
      if (reading === undefined) return [];
      const { typeBlock, personality } = reading;
      return [typeBlock.name, typeBlock.imageSrc, typeBlock.imageAlt, ...personality.features.map((s) => s.text), ...personality.others.map((s) => s.text)];
    })
    .filter((text) => text.length > 0);
  expect(forbidden.length, "금지 목록 길이").toBeGreaterThan(0);

  const { default: Loading } = await import("@/app/[locale]/result/[id]/loading");
  const messages = { ko: "결과를 불러오고 있어요", en: "Loading your result" } as const;

  for (const locale of ["ko", "en"] as const) {
    nav.params = { locale, id: R_MAIN ?? "" };
    const { container, error } = renderLoading(Loading as LoadingComponent);

    const indicators = findAllByKey(container, uxKey("01.loading_indicator"));
    expect(indicators.length, `${locale} 01.loading_indicator 수 (렌더 오류: ${error ?? "없음"})`).toBe(1);
    const status = indicators[0]?.matches('[role="status"]') ? indicators[0] : (indicators[0]?.querySelector('[role="status"]') ?? null);
    expect(status?.textContent?.trim(), `${locale} role=status 텍스트`).toBe(messages[locale]);
    const forbiddenKeys = ["01.type_name", "01.type_image", "01.type_block"].flatMap((key) => findAllByKey(container, uxKey(key)));
    expect(forbiddenKeys.length, `${locale} 유형 Key 요소 수`).toBe(0);
    expect(container.querySelectorAll('[data-ux-key^="ux.result_expectation_gap.03."]').length, `${locale} 03.* Key 요소 수`).toBe(0);
    expect(container.querySelectorAll("img").length, `${locale} img 수`).toBe(0);
    const strings = allStrings(container);
    expect(forbidden.filter((text) => strings.some((value) => value.includes(text))), `${locale} 렌더에 든 금지 문자열`).toEqual([]);
    cleanup();
  }

  expect(Loading.length, "Loading 인자 수").toBe(0);
});

// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-epic-20261116-i3-010(widget, `baseline: green`): 한국어 유형 페이지를 열면 type_page_view 가 type_key 와 함께 1건 나가고 영어 유형 페이지도 1건이며 동의하지 않은 문맥에서는 0건이다.
 *
 * 렌더할 요소는 `await TypePage({ params })` 가 낸 요소를 문구 공급자로 감싼 것이다(ADR-0032 유형 페이지 시험 진입점. 앞 증분 `task1-events` 시험과 같은 꼴).
 * 머리 단언은 `TYPE_KEYS` 32개와 GA4 대역 1건(`trackEvent('result_section_view', …)` 한 번에 1건)이다.
 * 영어 판은 `enabledLocales()` 가 `['ko', 'en']` 을 내게 `@/i18n/config` 를 모듈 대체해 연다.
 * 모든 경우에 `calc_start` 가 0건이어야 한다(유형 페이지가 부르지 않는다).
 */

import { act, cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { typeKeyForSlug, typePageSlug } from "@/server/type-pages/type-page-content";

import { loadAxes } from "../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { TYPE_SLUGS } from "../../../integration_test/acceptance/type-intro-pages-32/support/constants";
import { customParamsOf, eventNamesOf, eventsOf, expectProbeCatchesEvent, installProbe, resetProbe, type Probe, type ProbeConsent } from "./support/ga4-head";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const openProbes: Probe[] = [];

afterEach(() => {
  cleanup();
  // 나중에 놓은 대역부터 걷는다. 대역이 환경 값을 이전 값으로 되돌려서 거꾸로 걷으면 남는 값이 생긴다.
  for (const probe of openProbes.splice(0).reverse()) resetProbe(probe);
  resetAnalyticsForTest();
  resetConsentForTest();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 분석 상태와 동의 상태를 처음으로 돌리고 대역을 놓는다. `null` 은 동의를 아직 고르지 않은 상태다. */
function placeProbe(consent: ProbeConsent): Probe {
  const probe = installProbe(consent);
  resetConsentForTest();
  openProbes.push(probe);
  return probe;
}

/** 유형 페이지(`/<locale>/type/<slug>`)를 렌더하고 효과가 돌 때까지 기다린다. */
async function openTypePage(locale: AppLocale, slug: string): Promise<void> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const page = (await import("@/app/[locale]/type/[slug]/page")) as {
    default: (props: { params: Promise<{ locale: string; slug: string }> }) => Promise<ReactElement>;
  };
  const element = await page.default({ params: Promise.resolve({ locale, slug }) });
  render(React.createElement("main", { tabIndex: -1 }, React.createElement(I18nProvider, { locale, messages: pickClientMessages(getMessages(locale).ui) }, element)));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });
}

const named = (probe: Probe, name: string) => eventsOf(probe).filter((call) => call.name === name);

describe("유형 페이지 보기 이벤트", () => {
  it("TC-epic-20261116-i3-010 한국어 유형 페이지를 열면 type_page_view 가 type_key 와 함께 1건 나가고 영어 유형 페이지도 1건이며 동의하지 않은 문맥에서는 0건이다", async () => {
    // 머리: GA4 대역이 이벤트 한 건을 잡는다.
    expectProbeCatchesEvent();

    // 머리: TYPE_KEYS 가 32개이고 첫 유형 t 의 한국어·영어 slug 를 얻는다.
    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS, "머리: TYPE_KEYS 개수").toHaveLength(32);
    const t = TYPE_KEYS[0]!;
    const other = TYPE_KEYS[1]!;
    const slugOf = (typeKey: string) => typePageSlug(typeKey as (typeof TYPE_KEYS)[number]);
    expect(typeKeyForSlug(slugOf(t)), "머리: 첫 유형의 slug 로 유형 키를 되찾는다").toBe(t);
    expect(typeKeyForSlug(slugOf(other)), "머리: 둘째 유형의 slug 로 유형 키를 되찾는다").toBe(other);
    const koIndex = TYPE_SLUGS.ko.indexOf(slugOf(t));
    expect(koIndex, "머리: 첫 유형의 한국어 slug 가 TYPE_SLUGS.ko 에 있다").toBeGreaterThanOrEqual(0);
    const enSlug = TYPE_SLUGS.en[koIndex] ?? "";
    expect(enSlug, "머리: 첫 유형의 영어 slug").not.toBe("");

    // (가) 동의한 문맥에서 한국어 유형 페이지를 렌더한다.
    const probe = placeProbe("granted");
    await openTypePage("ko", slugOf(t));
    expect(named(probe, "type_page_view"), "(가) ko 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(customParamsOf(named(probe, "type_page_view")[0]!), "(가) type_page_view 사용자 정의 매개변수").toEqual({ type_key: t });
    expect(named(probe, "calc_start"), "(가) calc_start 수").toHaveLength(0);
    cleanup();

    // (나) 다른 유형 한 장을 새로 렌더한다. 대역은 비운다.
    probe.calls.length = 0;
    await openTypePage("ko", slugOf(other));
    expect(named(probe, "type_page_view"), "(나) 다른 유형 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(customParamsOf(named(probe, "type_page_view")[0]!), "(나) type_page_view 사용자 정의 매개변수").toEqual({ type_key: other });
    expect(named(probe, "calc_start"), "(나) calc_start 수").toHaveLength(0);
    cleanup();

    // (다) 영어 유형 페이지(/en/type/<slug>)를 렌더한다. PR #1139 부터 영어도 한국어와 같은 문답 화면이라 보기 이벤트가 나간다.
    probe.calls.length = 0;
    await openTypePage("en", enSlug);
    expect(named(probe, "type_page_view"), "(다) en 렌더 뒤 type_page_view 수").toHaveLength(1);
    expect(customParamsOf(named(probe, "type_page_view")[0]!), "(다) type_page_view 사용자 정의 매개변수").toEqual({ type_key: t });
    expect(named(probe, "calc_start"), "(다) calc_start 수").toHaveLength(0);
    cleanup();

    // (라) 동의 거부와 아직 고르지 않은 문맥에서 한국어 유형 페이지를 렌더한다.
    for (const consent of ["denied", null] as const) {
      const label = `consent ${consent ?? "unset"}`;
      const closed = placeProbe(consent);
      await openTypePage("ko", slugOf(t));
      expect(eventNamesOf(closed), `(라) ${label} 렌더 직후 이벤트`).toEqual([]);
      cleanup();
    }
  });
});

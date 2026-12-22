// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** 결과 화면의 계산 기준 문구(TC-009)와 생년월일 입력 칸(TC-010). */

import { fireEvent, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { CalendarBaseDump } from "@/test-support/reading-calendar";

import { eventCalls, freshDb, probeCountOfOneEvent, settle } from "../epic-20261115-i2/support/widget-context";
import { loadNarrate, loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";
import { installUnconsentedProbe, prepareResult, resetResultScreen } from "./support/result-screen";

vi.mock("node:url", async (importOriginal) =>
  (await import("./support/jsdom-file-url")).nodeUrlModuleForJsdom(await importOriginal<typeof import("node:url")>()),
);
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(
    await importOriginal<typeof import("@/i18n/config")>(),
  ),
);
vi.mock(
  "@/server/result-view/request-cookie",
  async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule,
);
vi.mock("@/server/paid-sale/paid-sale-gate", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(
    await importOriginal<object>(),
  ),
);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule,
}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock(
  "@/node_modules/next/cache.js",
  async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule,
);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

/** `AppLocale` 은 타입뿐이라 빠진 언어가 있으면 타입 검사가 걸리게 레코드로 적는다. */
const LOCALES = Object.keys({ ko: true, en: true } satisfies Record<AppLocale, true>) as AppLocale[];
/** 항목마다 글에 들어야 하는 낱말이다. 화면 순서와 같다. */
const ITEM_WORDS: Readonly<Record<string, Readonly<Record<AppLocale, readonly string[]>>>> = {
  day_boundary: { ko: ["자정"], en: ["midnight"] },
  late_zi_hour: { ko: ["23"], en: ["23"] },
  longitude: { ko: ["경도"], en: ["longitude"] },
  clock_history: { ko: ["서머타임"], en: ["daylight saving"] },
  lunar: { ko: ["한국천문연구원"], en: ["Korea Astronomy and Space Science Institute"] },
  thai_source: { ko: ["Wongnai", "출처를 찾지 못해"], en: ["Wongnai", "no source"] },
};
const ITEM_IDS = Object.keys(ITEM_WORDS);

let restoreNetwork: () => void = () => undefined;
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  dump = await (await loadReadingCalendar()).loadCalendarBaseDump();
});

beforeEach(async () => {
  await freshDb();
});

afterEach(() => resetResultScreen());

afterAll(() => {
  restoreNetwork();
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const textOf = (element: Element) => (element.textContent ?? "").replace(/\s+/g, " ").trim();

/** 화면에서 가려졌거나 접힌 자리 안에 있으면 그 까닭을 낸다. */
function hiddenReason(element: Element): string | null {
  if (element.closest("[hidden]") !== null) return "hidden";
  if (element.closest('[aria-hidden="true"]') !== null) return "aria-hidden";
  if (element.closest("details:not([open])") !== null) return "닫힌 details";
  return null;
}

describe("계산 기준 문구와 입력 칸", () => {
  it("TC-reading-accuracy-calendar-009 언어마다 시각 아는 결과와 모르는 결과에 계산 기준 문구가 한 곳 있고 여섯 항목이 글로 보인다", async () => {
    const { calendarAuditSample, renderPersonalResultHtml } = await loadReadingCalendar();
    const { calculationBasisNotice } = await loadNarrate();
    const inputOf = (id: string) => calendarAuditSample().find((sample) => sample.id === id)!.input;
    const [timed, untimed] = [inputOf("cal-0000"), inputOf("cal-0003")];
    expect([timed.time === undefined, untimed.time === undefined], "시각을 모르는 표본인지").toEqual([false, true]);

    for (const locale of LOCALES) {
      const texts: string[][] = [];
      for (const [name, input] of [["시각 아는 결과", timed], ["시각 모르는 결과", untimed]] as const) {
        const what = `${locale} ${name}`;
        const page = new DOMParser().parseFromString(await renderPersonalResultHtml(input, locale), "text/html");
        const roots = [...page.querySelectorAll("[data-calc-basis]")];
        expect(roots, `${what} 문구 뿌리 수`).toHaveLength(1);
        const root = roots[0]!;
        expect(hiddenReason(root), `${what} 문구 뿌리가 가려진 까닭`).toBeNull();
        const items = [...root.querySelectorAll("[data-basis-item]")];
        expect(items.map((item) => item.getAttribute("data-basis-item")), `${what} 항목 순서`).toEqual(ITEM_IDS);
        expect(items.map(hiddenReason).filter((reason) => reason !== null), `${what} 가려진 항목`).toEqual([]);
        const itemTexts = items.map(textOf);
        const missing = ITEM_IDS.flatMap((id, index) =>
          ITEM_WORDS[id]![locale]
            .filter((word) => !itemTexts[index]!.toLowerCase().includes(word.toLowerCase()))
            .map((word) => `${id}: ${word}`),
        );
        expect(missing, `${what} 항목 글에 없는 낱말`).toEqual([]);
        texts.push(itemTexts);
      }
      expect(texts[1], `${locale} 시각 모르는 결과의 글`).toEqual(texts[0]);
      const { items } = calculationBasisNotice(locale);
      expect(items.map(({ id, text }) => [id, text.replace(/\s+/g, " ").trim()]), `${locale} 문구 자료`).toEqual(
        ITEM_IDS.map((id, index) => [id, texts[0]![index]]),
      );
    }

    expect(probeCountOfOneEvent(), "GA4 대역이 이벤트를 잡는다").toBe(1);
    const { page } = await prepareResult();
    const probe = installUnconsentedProbe("denied");
    const { container } = render(await page());
    await settle();
    probe.grantConsent();
    await settle();
    const root = container.querySelector("[data-calc-basis]");
    expect(root, "그린 화면의 문구").not.toBeNull();
    const before = eventCalls(probe).length;
    for (const target of [root!, ...root!.querySelectorAll("[data-basis-item]")]) fireEvent.click(target);
    await settle();
    expect(eventCalls(probe).slice(before), "문구를 누른 뒤 늘어난 이벤트").toEqual([]);
  });

  it("TC-reading-accuracy-calendar-010 언어마다 생년월일 입력 화면의 입력 칸 수와 칸 이름이 바꾸기 전과 같다", async () => {
    const { renderBirthInputFields } = await loadReadingCalendar();
    expect(Object.keys(dump.inputFields).sort(), "덤프의 언어").toEqual([...LOCALES].sort());
    for (const locale of LOCALES) {
      const fields = await renderBirthInputFields(locale);
      expect(fields, `${locale} 입력 칸`).toEqual(dump.inputFields[locale]);
      expect(fields.length, `${locale} 입력 칸 수`).toBeGreaterThan(0);
    }
  });
});

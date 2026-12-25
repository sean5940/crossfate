// @vitest-environment node
/**
 * 결과 페이지가 올해 영역을 그리기 전에 로캘 -> 단계 -> 기준 시각 -> 뷰 순서로 거르는지 본다. task V4.
 * 페이지를 메모리 저장소로 끝까지 그리는 통합 시험이다. 서버 모듈 대체 머리는 인수 시험 module-mocks.ts 머리 주석의 복사용 줄이다.
 * 인수 시험 지원 파일은 루트 tsconfig 밖(react·jsdom 이 루트에 없다)이라 apps/web 의 typecheck·build 가 따라가지 못하게
 * 문자열 경로 동적 import 로만 불러온다.
 */

import { isValidElement } from "react";
import type { ReactElement } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { YearArea } from "@/components/fortune-calendar/YearArea";
import * as nowSource from "@/server/fortune-calendar/now-source";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import * as resultYearView from "@/server/fortune-calendar/result-year-view";

// 페이지는 켜지 않은 로캘이면 404 로 보낸다. 환경 설정은 config.ts 를 불러올 때 한 번 읽히므로 import 보다 먼저 정한다.
const { ACCEPTANCE } = vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
  return { ACCEPTANCE: new URL("../../../../integration_test/acceptance/", import.meta.url).pathname };
});
vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`)).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).libDbModule,
}));

const RESULT_ID = "r-x";

type SearchParams = Record<string, string | string[] | undefined>;
type PageModule = {
  default: (props: { params: Promise<{ locale: string; id: string }>; searchParams?: Promise<SearchParams> }) => Promise<ReactElement>;
};

let yearViewSpy: ReturnType<typeof spyYearView>;
let nowSpy: ReturnType<typeof spyNow>;
let NOW: Date;

function spyYearView() {
  return vi.spyOn(resultYearView, "getResultYearView");
}

function spyNow() {
  return vi.spyOn(nowSource, "getNow");
}

beforeEach(async () => {
  const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
  NOW = kstAt("2026-10-14");
  yearViewSpy = spyYearView();
  nowSpy = spyNow();
});

afterEach(async () => {
  yearViewSpy.mockRestore();
  nowSpy.mockRestore();
  const { resetFortuneCalendar } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`);
  resetFortuneCalendar();
});

async function prepareStores(options: { released?: boolean; now?: Date; boughtYears?: string[] }): Promise<void> {
  const { prepareStores: prepare } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/b07-page.ts`);
  const { purchaseSeed } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/purchases.ts`);
  const purchases = (options.boughtYears ?? []).map((periodKey) => purchaseSeed("year-deep", "opened", { periodKey }));
  prepare({ now: options.now ?? NOW, released: options.released, purchases });
}

/** 페이지가 쓰는 열람 저장소를 시험이 행을 볼 수 있는 메모리 저장소로 바꿔 낸다. */
async function swapInMemoryWeeklyViews() {
  const mocks = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`);
  const views = createMemoryWeeklyViewStore();
  mocks["useWeeklyViews"](views);
  return views;
}

async function renderPage(locale: string, searchParams?: SearchParams): Promise<ReactElement> {
  const { absoluteModulePath, renderPageElement } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/[locale]/result/[id]/page.tsx"))) as PageModule;
  const element = await pageModule.default({
    params: Promise.resolve({ locale, id: RESULT_ID }),
    ...(searchParams === undefined ? {} : { searchParams: Promise.resolve(searchParams) }),
  });
  await renderPageElement(element);
  return element;
}

function findAll(node: unknown, type: unknown, found: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) {
    node.forEach((child) => findAll(child, type, found));
  } else if (isValidElement(node)) {
    if (node.type === type) found.push(node);
    const props = node.props as { children?: unknown; customSectionBodies?: Record<string, unknown> };
    findAll(props.children, type, found);
    // 올해·그룹 자리는 접힌 구획의 본문으로 결과 본문(ResultBody)에 넘어간다.
    findAll(Object.values(props.customSectionBodies ?? {}), type, found);
  }
  return found;
}

/** type 요소 바로 다음에 오는 형제를 찾는다. 자식 배열 안에서 이웃한 것만 본다. */
function siblingAfter(node: unknown, type: unknown): unknown {
  if (Array.isArray(node)) {
    const at = node.findIndex((child) => isValidElement(child) && child.type === type);
    if (at >= 0) return node[at + 1];
    for (const child of node) {
      const found = siblingAfter(child, type);
      if (found !== undefined) return found;
    }
  } else if (isValidElement(node)) {
    const props = node.props as { children?: unknown; customSectionBodies?: Record<string, unknown> };
    return (
      siblingAfter(props.children, type) ?? siblingAfter(Object.values(props.customSectionBodies ?? {}), type)
    );
  }
  return undefined;
}

describe("결과 페이지 올해 영역 게이트", () => {
  it("한국어가 아닌 로캘에서도 단계가 열려 있으면 기준 시각을 한 번 읽고 그 언어로 올해 뷰를 한 번 부른다", async () => {
    await prepareStores({});
    await renderPage("en");
    expect(yearViewSpy).toHaveBeenCalledTimes(1);
    expect(yearViewSpy).toHaveBeenCalledWith(RESULT_ID, NOW, { year: undefined, paid: undefined }, undefined, "en");
    expect(nowSpy).toHaveBeenCalledTimes(1);
  });

  it("한국어가 아닌 로캘에서 올해 단계가 닫혀 있으면 올해 뷰를 부르지 않는다", async () => {
    await prepareStores({ released: false });
    await renderPage("en");
    expect(yearViewSpy).toHaveBeenCalledTimes(0);
  });

  it("한국어가 아닌 로캘에서도 단계가 열려 있으면 이번 주 열람이 한 행 남는다", async () => {
    await prepareStores({});
    const views = await swapInMemoryWeeklyViews();
    await renderPage("en");
    expect(views.rows().map((row) => `${row.kind}|${row.targetId}|${row.week}`)).toEqual([`result|${RESULT_ID}|2026-10-12`]);
  });

  it("단계가 닫혀 있으면 열람이 남지 않는다", async () => {
    await prepareStores({ released: false });
    const views = await swapInMemoryWeeklyViews();
    await renderPage("ko");
    expect(views.rows()).toEqual([]);
  });

  // 기준 시각은 단계와 상관없이 올해 운세 요약 줄의 해를 정하려고 한 번 읽는다(2026-11-04 사용자 결정).
  it("한국어에서 올해 단계가 닫혀 있으면 올해 뷰는 부르지 않고 기준 시각만 한 번 읽는다", async () => {
    await prepareStores({ released: false });
    await renderPage("ko");
    expect(yearViewSpy).toHaveBeenCalledTimes(0);
    expect(nowSpy).toHaveBeenCalledTimes(1);
  });

  it("한국어에서 단계가 열려 있으면 기준 시각을 한 번 읽고 그 값과 쿼리로 올해 뷰를 한 번 부른다", async () => {
    await prepareStores({});
    await renderPage("ko", { year: "2026", paid: "year:2026" });
    expect(nowSpy).toHaveBeenCalledTimes(1);
    expect(yearViewSpy).toHaveBeenCalledTimes(1);
    expect(yearViewSpy).toHaveBeenCalledWith(RESULT_ID, NOW, { year: "2026", paid: "year:2026" }, undefined, "ko");
  });

  it("searchParams 없이 부르면 쿼리 값 없이 올해 뷰를 부르고 페이지를 그린다", async () => {
    await prepareStores({});
    await renderPage("ko");
    expect(yearViewSpy).toHaveBeenCalledTimes(1);
    expect(yearViewSpy).toHaveBeenCalledWith(RESULT_ID, NOW, { year: undefined, paid: undefined }, undefined, "ko");
  });

  it("쿼리 값이 배열이면 없는 것으로 보고 올해 뷰를 부른다", async () => {
    await prepareStores({});
    await renderPage("ko", { year: ["2026", "2025"], paid: ["a", "b"] });
    expect(yearViewSpy).toHaveBeenCalledWith(RESULT_ID, NOW, { year: undefined, paid: undefined }, undefined, "ko");
  });

  it("올해 영역 바로 다음 형제는 올해 상세 자리다", async () => {
    await prepareStores({});
    const element = await renderPage("ko");
    const next = siblingAfter(element, YearArea);
    expect(findAll(element, YearArea)).toHaveLength(1);
    expect(isValidElement(next) ? next.type : next).toBe(PeriodDeepArea);
  });

  it("올해 단계가 닫혀 있으면 올해 영역이 없다", async () => {
    await prepareStores({ released: false });
    const element = await renderPage("ko");
    expect(findAll(element, YearArea)).toHaveLength(0);
  });

  it("지난해에 산 해가 있으면 지난해 목록 항목이 그 해를 고르는 같은 페이지 링크를 가진다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2026"] });
    const element = await renderPage("ko");
    const lists = findAll(element, PastPeriodList);
    expect(lists).toHaveLength(1);
    const props = lists[0]!.props as { items: { periodKey: string; label: string; href: string }[] };
    expect(props.items.map((item) => item.periodKey)).toEqual(["2026"]);
    expect(props.items[0]!.href).toBe("/result/r-x?year=2026");
    expect(typeof props.items[0]!.label).toBe("string");
  });

  it("산 지난해를 ?year= 로 고르면 올해 상세 자리 아래에 그 해 상세 자리가 하나 더 붙고 어느 자리에도 함수 props 가 없다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2026"] });
    const element = await renderPage("ko", { year: "2026" });
    const areas = findAll(element, PeriodDeepArea);
    expect(areas.map((area) => (area.props as { view: { periodKey: string } }).view.periodKey)).toEqual(["2027", "2026"]);
    const functionProps = areas.flatMap((area) => {
      const props = area.props as { messages: Record<string, unknown> } & Record<string, unknown>;
      return [...Object.values(props), ...Object.values(props.messages)].filter((value) => typeof value === "function");
    });
    expect(functionProps).toHaveLength(0);
  });

  it("고르지 않은 채 지난해 목록만 있으면 올해 상세 자리 하나만 그린다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2026"] });
    const element = await renderPage("ko");
    expect(findAll(element, PeriodDeepArea)).toHaveLength(1);
  });

  it("?year= 가 올해이면 산 지난해가 있어도 올해 상세 자리 하나만 그리고 고른 해 자리는 없다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2026"] });
    const element = await renderPage("ko", { year: "2027" });
    const areas = findAll(element, PeriodDeepArea);
    expect(areas.map((area) => (area.props as { view: { periodKey: string } }).view.periodKey)).toEqual(["2027"]);
  });

  it("?year= 가 산 적 없는 지난해이면 올해 상세 자리 하나만 그린다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2026"] });
    const element = await renderPage("ko", { year: "2025" });
    const areas = findAll(element, PeriodDeepArea);
    expect(areas.map((area) => (area.props as { view: { periodKey: string } }).view.periodKey)).toEqual(["2027"]);
  });

  it("올해 연 표지는 올해 상세 자리에만 결제 확인 문구를 켠다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2027", "2026"] });
    const element = await renderPage("ko", { year: "2026", paid: "year:2027" });
    const areas = findAll(element, PeriodDeepArea);
    expect(areas.map((area) => (area.props as { showPaidNotice: boolean }).showPaidNotice)).toEqual([true, false]);
  });

  it("지난해 연 표지는 고른 해 상세 자리에만 결제 확인 문구를 켠다", async () => {
    const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
    await prepareStores({ now: kstAt("2027-01-10"), boughtYears: ["2027", "2026"] });
    const element = await renderPage("ko", { year: "2026", paid: "year:2026" });
    const areas = findAll(element, PeriodDeepArea);
    expect(areas.map((area) => (area.props as { showPaidNotice: boolean }).showPaidNotice)).toEqual([false, true]);
  });
});

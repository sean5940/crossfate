// @vitest-environment node
/**
 * 궁합 페이지가 이번 주 자리를 그리기 전에 로캘 -> 단계 -> 기준 시각 -> 뷰 순서로 거르는지 본다. task V4.
 * 페이지를 메모리 저장소로 끝까지 그리는 통합 시험이다. 서버 모듈 대체 머리는 인수 시험 module-mocks.ts 머리 주석의 복사용 줄이다.
 * 인수 시험 지원 파일은 루트 tsconfig 밖(react·jsdom 이 루트에 없다)이라 apps/web 의 typecheck·build 가 따라가지 못하게
 * 문자열 경로 동적 import 로만 불러온다.
 */

import { isValidElement } from "react";
import type { ReactElement } from "react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { YearMatchLine } from "@/components/fortune-calendar/YearMatchLine";
import { LockedMatchBody, type LockedMatchBodyProps } from "@/components/match/LockedMatchBody";
import { PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import * as matchWeekView from "@/server/fortune-calendar/match-week-view";
import * as nowSource from "@/server/fortune-calendar/now-source";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";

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

const MATCH_ID = "m-fc-x";
const PAST_WEEK = "2026-10-05";

type SearchParams = Record<string, string | string[] | undefined>;
type PageModule = {
  default: (props: { params: Promise<{ locale: string; id: string }>; searchParams?: Promise<SearchParams> }) => Promise<ReactElement>;
};

let weekViewSpy: ReturnType<typeof spyWeekView>;
let nowSpy: ReturnType<typeof spyNow>;
let NOW: Date;

function spyWeekView() {
  return vi.spyOn(matchWeekView, "getMatchWeekView");
}

function spyNow() {
  return vi.spyOn(nowSource, "getNow");
}

beforeEach(async () => {
  const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
  NOW = kstAt("2026-10-14");
  weekViewSpy = spyWeekView();
  nowSpy = spyNow();
});

afterEach(async () => {
  weekViewSpy.mockRestore();
  nowSpy.mockRestore();
  const { resetFortuneCalendar } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/module-mocks.ts`);
  resetFortuneCalendar();
});

async function prepareStores(options: { released?: boolean; opened?: string }): Promise<void> {
  const { prepareStores: prepare } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/b07-page.ts`);
  const { purchaseSeed } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/purchases.ts`);
  prepare({
    now: NOW,
    released: options.released,
    purchases: options.opened === undefined ? [] : [purchaseSeed("week-deep", "opened", { periodKey: options.opened })],
  });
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
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/[locale]/match/[id]/page.tsx"))) as PageModule;
  const element = await pageModule.default({
    params: Promise.resolve({ locale, id: MATCH_ID }),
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
    findAll((node.props as { children?: unknown }).children, type, found);
  }
  return found;
}

describe("궁합 페이지 이번 주 자리 게이트", () => {
  it("한국어가 아닌 로캘에서도 단계가 열려 있으면 기준 시각을 한 번 읽고 그 언어로 이번 주 뷰를 한 번 부른다", async () => {
    await prepareStores({});
    await renderPage("en");
    expect(weekViewSpy).toHaveBeenCalledTimes(1);
    expect(weekViewSpy).toHaveBeenCalledWith(MATCH_ID, NOW, { week: undefined, paid: undefined }, undefined, "en");
    expect(nowSpy).toHaveBeenCalledTimes(1);
  });

  it("한국어가 아닌 로캘에서 이번 주 단계가 닫혀 있으면 이번 주 뷰를 부르지 않는다", async () => {
    await prepareStores({ released: false });
    await renderPage("en");
    expect(weekViewSpy).toHaveBeenCalledTimes(0);
  });

  it("한국어가 아닌 로캘에서도 단계가 열려 있으면 이번 주 열람이 한 행 남는다", async () => {
    await prepareStores({});
    const views = await swapInMemoryWeeklyViews();
    await renderPage("en");
    expect(views.rows().map((row) => `${row.kind}|${row.targetId}|${row.week}`)).toEqual([`match|${MATCH_ID}|2026-10-12`]);
  });

  it("이번 주 단계가 닫혀 있으면 열람이 남지 않는다", async () => {
    await prepareStores({ released: false });
    const views = await swapInMemoryWeeklyViews();
    await renderPage("ko");
    expect(views.rows()).toEqual([]);
  });

  it("한국어에서 이번 주 단계가 닫혀 있으면 이번 주 뷰와 기준 시각을 부르지 않는다", async () => {
    await prepareStores({ released: false });
    await renderPage("ko");
    expect(weekViewSpy).toHaveBeenCalledTimes(0);
    expect(nowSpy).toHaveBeenCalledTimes(0);
  });

  it("한국어에서 단계가 열려 있으면 기준 시각을 한 번 읽고 그 값과 쿼리로 이번 주 뷰를 한 번 부른다", async () => {
    await prepareStores({});
    await renderPage("ko", { week: PAST_WEEK, paid: "week:2026-10-12" });
    expect(nowSpy).toHaveBeenCalledTimes(1);
    expect(weekViewSpy).toHaveBeenCalledTimes(1);
    expect(weekViewSpy).toHaveBeenCalledWith(MATCH_ID, NOW, { week: PAST_WEEK, paid: "week:2026-10-12" }, undefined, "ko");
  });

  it("searchParams 없이 부르면 쿼리 값 없이 이번 주 뷰를 부르고 페이지를 그린다", async () => {
    await prepareStores({});
    await renderPage("ko");
    expect(weekViewSpy).toHaveBeenCalledTimes(1);
    expect(weekViewSpy).toHaveBeenCalledWith(MATCH_ID, NOW, { week: undefined, paid: undefined }, undefined, "ko");
  });

  it("쿼리 값이 배열이면 없는 것으로 보고 이번 주 뷰를 부른다", async () => {
    await prepareStores({});
    await renderPage("ko", { week: [PAST_WEEK, "2026-09-28"], paid: ["a", "b"] });
    expect(weekViewSpy).toHaveBeenCalledWith(MATCH_ID, NOW, { week: undefined, paid: undefined }, undefined, "ko");
  });

  it("산 지난 주를 고르면 클라이언트 상세 자리 두 곳 모두 props 에 함수 값이 없다", async () => {
    await prepareStores({ opened: PAST_WEEK });
    const element = await renderPage("ko", { week: PAST_WEEK });
    const areas = findAll(element, PeriodDeepArea);
    const functionProps = areas.flatMap((area) =>
      Object.entries(area.props as Record<string, unknown>)
        .flatMap(([name, value]) => (value !== null && typeof value === "object" ? Object.entries(value).map(([inner, v]) => [`${name}.${inner}`, v] as const) : [[name, value] as const]))
        .filter(([, value]) => typeof value === "function")
        .map(([name]) => name),
    );
    expect(areas).toHaveLength(2);
    expect(functionProps).toEqual([]);
  });

  it("구매 전 화면에서 그해 궁합 문장 바로 다음은 결제 안내 카드다", async () => {
    await prepareStores({});
    const element = await renderPage("ko");
    const bodies = findAll(element, LockedMatchBody);
    expect(bodies).toHaveLength(1);
    // 잠긴 본문은 그해 궁합 문장(yearLine) 바로 다음에 유료 안내 자리(paidSlot)를 그린다.
    const { yearLine, paidSlot } = bodies[0]!.props as LockedMatchBodyProps;
    expect(isValidElement(yearLine) ? yearLine.type : yearLine).toBe(YearMatchLine);
    expect(findAll(paidSlot, PurchaseGuideCard)).toHaveLength(1);
  });

  it("이번 주 단계가 닫혀 있으면 구매 전 화면에 그해 궁합 문장이 없다", async () => {
    await prepareStores({ released: false });
    const element = await renderPage("ko");
    const bodies = findAll(element, LockedMatchBody);
    expect(bodies).toHaveLength(1);
    expect((bodies[0]!.props as LockedMatchBodyProps).yearLine).toBeNull();
  });
});

// @vitest-environment node
/**
 * 궁합 페이지의 시각 안내 한 줄이다. 한 사람이라도 태어난 시각을 비웠을 때만 갈래 카드와 조언 사이에 보인다.
 * 페이지를 메모리 저장소로 끝까지 그린다. 서버 모듈 대체는 `match-page-week-gate.test.ts` 와 같다.
 */
import type { ReactElement } from "react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/i18n/messages";

const world = vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
  return {
    ACCEPTANCE: new URL("../../../../integration_test/acceptance/", import.meta.url).pathname,
    freeOpen: true,
    times: [undefined, undefined] as [string | undefined, string | undefined],
  };
});
const { ACCEPTANCE } = world;
vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: true, isFreeOpen: () => world.freeOpen }));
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
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  const birthOf = (id: string) =>
    id.endsWith("-a") ? { date: "1986-06-05", time: world.times[0] } : { date: "1994-08-27", time: world.times[1] };
  return {
    ...(await importOriginal<object>()),
    store: () => ({ ...libDbModule.store(), getReading: async (id: string) => ({ id, input: birthOf(id), createdAt: "2026-11-02T01:00:00.000Z" }) }),
  };
});

const { timeNote, adviceIntro } = getMessages("ko").ui.match;

async function pageHtml(times: typeof world.times, freeOpen = true): Promise<string> {
  world.times = times;
  world.freeOpen = freeOpen;
  const { absoluteModulePath, renderPageElement } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  const page = (await import(/* @vite-ignore */ absoluteModulePath("apps/web/app/[locale]/match/[id]/page.tsx"))) as {
    default: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<ReactElement>;
  };
  return renderPageElement(await page.default({ params: Promise.resolve({ locale: "ko", id: "m-time" }) }));
}

beforeEach(async () => {
  const { kstAt } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/dates.ts`);
  const { prepareStores } = await import(/* @vite-ignore */ `${ACCEPTANCE}fortune-calendar/support/b07-page.ts`);
  prepareStores({ now: kstAt("2026-10-14") });
});

describe("궁합 화면의 시각 안내", () => {
  it.each([
    ["둘 다", [undefined, undefined]],
    ["앞사람이", [undefined, "09:30"]],
    ["뒷사람이", ["09:30", undefined]],
  ] as const)("%s 시각을 비웠으면 갈래 카드 뒤, 조언 앞에 한 번 보인다", async (_who, times) => {
    const html = await pageHtml([...times]);
    expect(html.split(timeNote)).toHaveLength(2);
    expect(html).toContain(adviceIntro);
    expect(html.indexOf(timeNote)).toBeLessThan(html.indexOf(adviceIntro));
    expect(html.indexOf(timeNote)).toBeGreaterThan(html.indexOf(getMessages("ko").ui.match.frictionsIntro));
  });

  it("둘 다 시각을 넣었으면 보이지 않는다", async () => {
    const html = await pageHtml(["09:30", "18:10"]);
    expect(html).toContain(adviceIntro);
    expect(html).not.toContain(timeNote);
  });

  it("잠긴 화면에는 보이지 않는다", async () => {
    expect(await pageHtml([undefined, undefined], false)).not.toContain(timeNote);
  });
});

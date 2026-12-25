// @vitest-environment node
/**
 * 링크를 받은 사람의 응답에 계산값이 실리지 않는지 본다(개인정보처리방침 3절).
 *
 * 네 기둥을 알면 생년월일과 태어난 시각이 두 시간 폭으로 정해진다. 그래서 네 기둥·별자리·생명수·태어난 곳은
 * 결과를 만든 브라우저의 응답에만 싣는다. 접힌 구획도 응답 본문에 들어가므로 화면이 아니라 HTML 전체를 본다.
 */
import type { ReactElement } from "react";

import { computeAll, type BirthInput } from "@crossfate/engines";
import { systemSummaries, thaiDayTable } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { StoredReading } from "@/lib/db/types";
import type { GroupStore } from "@/server/groups/group-store";

const held = vi.hoisted(() => ({
  cookie: "",
  readings: new Map<string, unknown>(),
  groups: null as unknown,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(held.cookie === "" ? {} : { cookie: held.cookie }),
  cookies: async () => {
    const all = held.cookie.split("; ").filter(Boolean).map((part) => {
      const eq = part.indexOf("=");
      return { name: part.slice(0, eq), value: part.slice(eq + 1) };
    });
    return {
      get: (name: string) => all.find((c) => c.name === name),
      getAll: () => all,
      has: (name: string) => all.some((c) => c.name === name),
    };
  },
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
}));
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("next/og", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  return {
    ImageResponse: class extends Response {
      constructor(element: ReactElement) {
        super(renderToStaticMarkup(element));
      }
    },
  };
});
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  store: () => ({
    kind: "file",
    getReading: async (id: string) => held.readings.get(id) ?? null,
    getMatch: async (id: string) => (id === "m-1" ? { id, a: "r-a", b: "r-b", createdAt: "2026-11-02T01:00:00.000Z" } : null),
    findPurchase: async () => null,
  }),
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => {
  const { createMemoryPurchaseStore } = await import("@/server/purchases/memory-purchase-store");
  return { ...(await importOriginal<object>()), getPurchaseStore: () => createMemoryPurchaseStore([]) };
});
vi.mock("@/server/groups/group-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getGroupStore: () => held.groups,
}));

import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { ownerCookieHeader } from "@/lib/ownership";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

vi.setConfig({ testTimeout: 180_000 });

const LOCALES: readonly AppLocale[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];

/** 지어낸 생일 넷이다. */
const PEOPLE: Readonly<Record<string, { label: string; input: BirthInput }>> = {
  "r-a": { label: "시각 모름", input: { date: "1993-03-17", gender: "female" } },
  "r-b": {
    label: "해외 도시",
    input: {
      date: "1987-07-10",
      time: "21:35",
      gender: "male",
      lat: 41.70037,
      lon: -73.92097,
      tzOffsetMinutes: -240,
      dstMinutes: 60,
      place: { country: "US", city: 5132143, name: "Poughkeepsie", tz: "America/New_York" },
    },
  },
  "r-c": { label: "윤달", input: { date: "1990-07-07", time: "05:10", gender: "male" } },
  "r-d": {
    label: "야자시 무렵",
    input: {
      date: "1998-11-18",
      time: "23:40",
      gender: "female",
      lat: 35.10278,
      lon: 129.04028,
      tzOffsetMinutes: 540,
      place: { country: "KR", city: 1838524, name: "해운대마을", tz: "Asia/Seoul" },
    },
  },
};
const IDS = Object.keys(PEOPLE);

const personOf = (id: string) => PEOPLE[id]!;

/** 태어난 곳과 체계마다의 요약 줄이다. 만든 사람에게는 보이고 받은 사람에게는 없어야 한다. */
function calculatedValues(id: string, locale: AppLocale): string[] {
  const { input } = personOf(id);
  const summaries = systemSummaries(computeAll(input, FIXED_READING_REFERENCE_TIME), locale).map((s) => s.summary);
  return input.place ? [...summaries, input.place.name] : summaries;
}

/** 「무인 계해」 처럼 년주와 월주를 이은 글이다. */
function yearMonthPillars(id: string): string {
  const { year, month } = computeAll(personOf(id).input, FIXED_READING_REFERENCE_TIME).saju.raw;
  return `${year.stem}${year.branch} ${month.stem}${month.branch}`;
}

/** 요약 줄 말고 다른 꼴로 새는지도 본다. 네 기둥 글자와 생년월일과 태어난 시각이다. */
function rawTraces(id: string): string[] {
  const { input } = personOf(id);
  const raw = computeAll(input, FIXED_READING_REFERENCE_TIME).saju.raw;
  const [year, month, day] = input.date.split("-").map(Number);
  return [
    yearMonthPillars(id),
    `${raw.day.stem}${raw.day.branch}일`,
    input.date,
    input.date.replaceAll("-", ""),
    `${year}년 ${month}월`,
    `${month}월 ${day}일`,
    ...(input.time ? [input.time] : []),
  ];
}

const tracesOf = (ids: readonly string[], locale: AppLocale) =>
  ids.flatMap((id) => [...calculatedValues(id, locale), ...rawTraces(id)]);

async function htmlOf(locale: AppLocale, element: ReactElement): Promise<string> {
  const { renderToReadableStream } = await import("react-dom/server");
  const stream = await renderToReadableStream(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      {element}
    </I18nProvider>,
  );
  await stream.allReady;
  return (await new Response(stream).text()).replaceAll("<!-- -->", "");
}

type Page = (props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<object> }) => Promise<ReactElement>;
type Og = (props: { params: Promise<{ locale: string; id: string }> }) => Promise<Response>;

async function pageHtml(page: Page, locale: AppLocale, id: string): Promise<string> {
  return htmlOf(locale, await page({ params: Promise.resolve({ locale, id }), searchParams: Promise.resolve({}) }));
}

async function resultHtml(locale: AppLocale, id: string): Promise<string> {
  return pageHtml((await import("@/app/[locale]/result/[id]/page")).default as unknown as Page, locale, id);
}

const found = (html: string, values: readonly string[]) => values.filter((value) => html.includes(value));

beforeEach(() => {
  vi.stubEnv("OWNER_SECRET", "recipient-response-test");
  vi.stubEnv("ENABLED_LOCALES", LOCALES.join(","));
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  held.cookie = "";
  held.groups = createMemoryGroupStore();
  held.readings = new Map(
    IDS.map((id): [string, StoredReading] => [id, { id, input: personOf(id).input, createdAt: "2026-11-02T01:00:00.000Z" }]),
  );
});
afterEach(() => vi.unstubAllEnvs());

describe("개인 결과: 만든 사람과 받은 사람의 응답", () => {
  it.each(LOCALES)("%s: 네 기둥·별자리·생명수·태어난 곳은 만든 사람 응답에만 있다", async (locale) => {
    const t = getMessages(locale).ui.result;
    for (const id of IDS) {
      const { label } = personOf(id);
      const values = calculatedValues(id, locale);

      held.cookie = await ownerCookieHeader([id]);
      const mine = await resultHtml(locale, id);
      expect(found(mine, values), `${label} 만든 사람`).toEqual(values);
      expect(mine, `${label} 만든 사람`).not.toContain(t.howOwnerOnly);
      // 받은 사람 응답에서 찾는 글자가 실제로 화면에 나오는 꼴인지 만든 사람 화면으로 확인한다.
      if (locale === "ko") expect(mine, `${label} 만든 사람`).toContain(yearMonthPillars(id));

      held.cookie = "";
      const theirs = await resultHtml(locale, id);
      expect(found(theirs, tracesOf([id], locale)), `${label} 받은 사람`).toEqual([]);
      expect(theirs, `${label} 받은 사람`).toContain(t.howOwnerOnly);
      // 접힘 구획과 계산 기준 설명은 그대로 있다.
      expect(theirs).toContain(t.howBody);
    }
  });

  it("다른 결과를 만든 브라우저도 받은 사람이다", async () => {
    held.cookie = await ownerCookieHeader(["r-b"]);

    expect(found(await resultHtml("ko", "r-d"), calculatedValues("r-d", "ko"))).toEqual([]);
  });
});

describe("결과를 함께 쓰는 다른 화면", () => {
  it.each(LOCALES)("%s: 궁합은 두 사람의 계산값을 누구에게도 싣지 않는다", async (locale) => {
    const match = (await import("@/app/[locale]/match/[id]/page")).default as unknown as Page;
    for (const owned of [[], ["r-a"], ["r-b"]]) {
      held.cookie = await ownerCookieHeader(owned);
      expect(found(await pageHtml(match, locale, "m-1"), tracesOf(["r-a", "r-b"], locale)), `쿠키 ${owned.join() || "없음"}`).toEqual([]);
    }
  });

  it.each(LOCALES)("%s: 초대 화면은 초대한 사람의 계산값을 싣지 않는다", async (locale) => {
    const invite = (await import("@/app/[locale]/invite/[id]/page")).default as unknown as Page;
    for (const id of IDS) {
      expect(found(await pageHtml(invite, locale, id), tracesOf([id], locale)), personOf(id).label).toEqual([]);
    }
  });

  it.each(LOCALES)("%s: 그룹 화면은 동료의 계산값을 싣지 않는다", async (locale) => {
    const groups = held.groups as GroupStore;
    const now = new Date("2026-11-02T01:00:00.000Z");
    const peers = ["r-b", "r-c", "r-d"];
    await groups.createGroup({ id: "g-1", creatorResultId: "r-a", requestId: "c-1", now });
    for (const id of peers) await groups.addMember({ groupId: "g-1", resultId: id, requestId: `j-${id}`, now });
    const group = (await import("@/app/[locale]/group/[id]/page")).default as unknown as Page;

    for (const viewer of [[], ["r-a"]]) {
      held.cookie = await ownerCookieHeader(viewer);
      const html = await pageHtml(group, locale, "g-1");
      expect(html.includes("group_page"), "멤버에게만 멤버 화면이다").toBe(viewer.length > 0);
      expect(found(html, tracesOf(peers, locale)), `쿠키 ${viewer.join() || "없음"}`).toEqual([]);
    }
  });

  it.each(LOCALES)("%s: 공유 미리보기 그림은 계산값과 태어난 때의 낮밤을 싣지 않는다", async (locale) => {
    const result = (await import("@/app/[locale]/result/[id]/opengraph-image")).default as unknown as Og;
    const match = (await import("@/app/[locale]/match/[id]/opengraph-image")).default as unknown as Og;
    // 태국식 요일은 수요일만 저녁 6시를 기준으로 낮과 밤을 나눈다. 그 이름을 실으면 태어난 시각이 좁혀진다.
    const wednesdays = thaiDayTable(locale).filter((d) => d.key === "wed" || d.key === "wedNight").map((d) => d.name);
    expect(wednesdays).toHaveLength(2);
    for (const id of IDS) {
      const html = await (await result({ params: Promise.resolve({ locale, id }) })).text();
      expect(found(html, [...tracesOf([id], locale), ...wednesdays]), personOf(id).label).toEqual([]);
    }
    const pair = await (await match({ params: Promise.resolve({ locale, id: "m-1" }) })).text();
    expect(found(pair, tracesOf(["r-a", "r-b"], locale))).toEqual([]);
  });
});

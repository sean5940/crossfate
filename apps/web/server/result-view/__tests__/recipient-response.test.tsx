// @vitest-environment node
/**
 * 링크를 받은 사람의 응답에 계산값이 실리지 않는지 본다(개인정보처리방침 3절).
 *
 * 네 기둥을 알면 생년월일과 태어난 시각이 두 시간 폭으로 정해진다. 그래서 네 기둥·별자리·생명수·태어난 곳은
 * 결과를 만든 브라우저의 응답에만 싣는다. 접힌 구획도 응답 본문에 들어가므로 화면이 아니라 HTML 전체를 본다.
 */
import { createRequire } from "node:module";
import type { ReactElement } from "react";

import { computeAll, type BirthInput } from "@crossfate/engines";
import { buildLuckReport, luckyItems, systemSummaries, thaiDayTable } from "@crossfate/narrate";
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

import { matchWithLabel, recipientCopy, typeOfLabel } from "@/components/recipient/copy";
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

/** 서머타임을 쓴 해다. 계산 방법 안내에 누구에게나 똑같이 나오는 글이라 태어난 해로 세지 않는다. */
const DST_YEARS = /19(?:48|55|87)\s?[~〜–-]\s?19(?:51|60|88)/g;

/**
 * 열 해 흐름의 나이 구간과 태어난 해다. 날짜 별명의 월일에 나이가 붙으면 생년월일이 하나로 정해진다.
 * 구간을 잇는 기호(`~`·`–`·`〜`)가 언어마다 달라 숫자 둘로 찾는다.
 */
function ageTraces(html: string, id: string, locale: AppLocale): string[] {
  const { input } = personOf(id);
  const chapters = buildLuckReport(computeAll(input, FIXED_READING_REFERENCE_TIME), locale)?.chapters ?? [];
  expect(chapters.length, "나이 구간이 있는 사람이다").toBeGreaterThan(0);
  const ranges = chapters.map((c) => new RegExp(`(?<!\\d)${c.fromAge}\\s?[~〜–-]\\s?${c.toAge}(?!\\d)`));
  // 태국 달력의 해(불기)는 서기에 543 을 더한 수다. 4월 전에 태어났으면 하나 적을 수 있다.
  const year = Number(input.date.slice(0, 4));
  const years = [year, year + 542, year + 543].map((y) => new RegExp(`(?<!\\d)${y}(?!\\d)`));
  return [...ranges, ...years].flatMap((p) => p.exec(html.replaceAll(DST_YEARS, ""))?.[0] ?? []);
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

  it.each(LOCALES)("%s: 열 해 흐름의 나이 구간과 행운 구획은 만든 사람 응답에만 있고 나머지 본문은 받은 사람에게도 있다", async (locale) => {
    const report = "ux.open_to_unlock.01.report_area";
    // 행운 구획의 색·방향은 태어난 요일과, 숫자는 생명수와 짝이다.
    const lucky = "-lucky_items";
    const kept = ["fortune_summary", "type_block"].map((name) => `ux.result_expectation_gap.01.${name}`);
    for (const id of IDS) {
      const { label } = personOf(id);
      held.cookie = await ownerCookieHeader([id]);
      const mine = await resultHtml(locale, id);
      expect(ageTraces(mine, id, locale).length, `${label} 만든 사람`).toBeGreaterThan(1);
      for (const part of [report, lucky]) expect(mine, `${label} 만든 사람`).toContain(part);

      held.cookie = "";
      const theirs = await resultHtml(locale, id);
      expect(ageTraces(theirs, id, locale), `${label} 받은 사람`).toEqual([]);
      for (const part of [report, lucky]) expect(theirs, `${label} 받은 사람`).not.toContain(part);
      for (const key of [...kept, "ux.result_expectation_gap.02.section_list"]) expect(theirs, label).toContain(key);
      // 오른쪽 칸에 둘 것이 없으니 넓은 폭에서도 한 단이다.
      expect(theirs, `${label} 받은 사람`).toContain('data-result-layout="single"');
      expect(theirs, `${label} 받은 사람`).not.toContain('data-result-layout="split"');
    }
  });

  it("다른 결과를 만든 브라우저도 받은 사람이다", async () => {
    held.cookie = await ownerCookieHeader(["r-b"]);

    expect(found(await resultHtml("ko", "r-d"), calculatedValues("r-d", "ko"))).toEqual([]);
  });
});

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(test-support/source-note-screen.ts 와 같은 방식).
const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string) => { window: { document: Document } };
};

/** `data-ux-key` 가 `ux.recipient_screens.<name>` 인 요소다. */
const part = (html: string, name: string) =>
  new JSDOM(html).window.document.querySelector(`[data-ux-key="ux.recipient_screens.${name}"]`);

const pageOf = async (name: "match" | "invite") =>
  (name === "match"
    ? (await import("@/app/[locale]/match/[id]/page")).default
    : (await import("@/app/[locale]/invite/[id]/page")).default) as unknown as Page;

/** 문서에서 앞에 있는 순서대로 Key 를 늘어놓는다. */
const orderOf = (html: string, keys: readonly string[]) =>
  [...keys].filter((key) => html.includes(`"${key}"`)).sort((a, b) => html.indexOf(`"${a}"`) - html.indexOf(`"${b}"`));

describe("받은 사람에게 맞춘 화면", () => {
  const named = (id: string, nickname: string) =>
    held.readings.set(id, { ...(held.readings.get(id) as StoredReading), nickname });

  it.each(LOCALES)("%s: 결과 위쪽 조각은 받은 사람에게만, 「보내기」 는 만든 사람에게만 있다", async (locale) => {
    named("r-a", "Sam");
    const copy = recipientCopy(locale);
    const prefix = locale === "ko" ? "" : `/${locale}`;

    const theirs = await resultHtml(locale, "r-a");
    const entry = part(theirs, "01.entry");
    expect(entry?.textContent).toContain(typeOfLabel(locale, "Sam"));
    expect(entry?.textContent).toContain(copy.entryBody);
    const button = part(theirs, "01.match_button");
    expect(button?.textContent).toBe(matchWithLabel(locale, "Sam"));
    expect(button?.getAttribute("href")).toBe(`${prefix}/invite/r-a`);
    expect(part(theirs, "01.own_reading")?.getAttribute("href")).toBe(`${prefix}/birth`);
    expect(part(theirs, "01.send_button")).toBeNull();
    // 끝의 주 단추도 같은 글이고 만든 사람에게 하는 안내는 없다.
    expect(theirs.split(matchWithLabel(locale, "Sam"))).toHaveLength(3);
    expect(theirs).toContain(copy.matchNote);
    expect(theirs).not.toContain(getMessages(locale).ui.result.matchCtaNote.split(" · ")[0]);

    held.cookie = await ownerCookieHeader(["r-a"]);
    const mine = await resultHtml(locale, "r-a");
    expect(part(mine, "01.entry")).toBeNull();
    expect(part(mine, "01.send_button")?.textContent).toBe(copy.send);
    expect(mine).not.toContain(matchWithLabel(locale, "Sam"));
  });

  it.each(LOCALES)("%s: 닉네임이 없는 결과의 제목은 받은 사람에게 「나의」 라고 하지 않는다", async (locale) => {
    const { ui } = getMessages(locale);
    const h1 = (html: string) => new JSDOM(html).window.document.querySelector("h1")?.textContent;

    expect(h1(await resultHtml(locale, "r-a"))).toBe(ui.og.resultAlt);
    held.cookie = await ownerCookieHeader(["r-a"]);
    expect(h1(await resultHtml(locale, "r-a"))).toBe(ui.result.title);
  });

  it.each(LOCALES)("%s: 궁합은 만든 쪽에 초대 링크를, 링크만 받은 쪽에 생년월일 화면을 권한다", async (locale) => {
    const match = await pageOf("match");
    const prefix = locale === "ko" ? "" : `/${locale}`;
    const share = "ux.epic_20261104.07.share_box";
    const resultLink = `${prefix}/result/r-a`;

    const visitor = await pageHtml(match, locale, "m-1");
    for (const key of ["02.visitor_button", "02.visitor_button_end"]) {
      expect(part(visitor, key)?.getAttribute("href"), key).toBe(`${prefix}/birth?start=match`);
    }
    expect(part(visitor, "02.maker_invite")).toBeNull();
    expect(
      orderOf(visitor, ["ux.recipient_screens.02.visitor_button_end", resultLink, share, "ux.recipient_screens.02.visitor_match"]),
    ).toEqual(["ux.recipient_screens.02.visitor_match", share, resultLink, "ux.recipient_screens.02.visitor_button_end"]);

    for (const own of ["r-a", "r-b"]) {
      held.cookie = await ownerCookieHeader([own]);
      const maker = await pageHtml(match, locale, "m-1");
      expect(part(maker, "02.maker_button")?.getAttribute("href"), own).toBe(`${prefix}/invite/${own}`);
      expect(part(maker, "02.visitor_match"), own).toBeNull();
      expect(part(maker, "02.visitor_button_end"), own).toBeNull();
      expect(orderOf(maker, [resultLink, "ux.recipient_screens.02.maker_invite", share]), own).toEqual([
        share,
        "ux.recipient_screens.02.maker_invite",
        resultLink,
      ]);
    }
  });

  it.each(LOCALES)("%s: 초대 화면의 이름 칸은 받은 사람에게 자기 닉네임을 묻는다", async (locale) => {
    const invite = await pageOf("invite");
    const { ui } = getMessages(locale);
    const label = (html: string) => new JSDOM(html).window.document.querySelector('label[for="nickname"]')?.textContent;

    expect(label(await pageHtml(invite, locale, "r-a"))).toBe(`${ui.birthForm.nickname} ${ui.birthForm.optional}`);
    held.cookie = await ownerCookieHeader(["r-a"]);
    expect(label(await pageHtml(invite, locale, "r-a"))).toBe(`${ui.invite.partnerNickname} ${ui.birthForm.optional}`);
  });
});

describe("궁합 공유 상자의 제목과 안내", () => {
  it.each(LOCALES)("%s: 초대받은 사람에게만 초대한 사람에게 보내라고 한다", async (locale) => {
    const match = await pageOf("match");
    const { ui } = getMessages(locale);
    const { sendBackTitle, sendBackNote } = recipientCopy(locale);
    const usual = [ui.share.match.title, ui.share.match.freeNote];
    // 초대한 사람은 r-a, 초대받은 사람은 r-b 다. 둘 다 가진 브라우저는 초대한 사람이 상대 생년월일까지 넣은 경우다.
    const cases = [
      { owned: ["r-b"], texts: [sendBackTitle, sendBackNote] },
      { owned: ["r-a"], texts: usual },
      { owned: ["r-a", "r-b"], texts: usual },
      { owned: [], texts: usual },
    ];
    for (const { owned, texts } of cases) {
      held.cookie = await ownerCookieHeader(owned);
      const html = await pageHtml(match, locale, "m-1");
      const box = new JSDOM(html).window.document.querySelector('[data-ux-key="ux.epic_20261104.07.share_box"]');
      const note = box?.querySelector('[data-ux-key="ux.epic_20261220_i2.03.free_notice"]');
      expect([box?.querySelector("h2")?.textContent, note?.textContent], `쿠키 ${owned.join() || "없음"}`).toEqual(texts);
    }
  });
});

describe("초대 화면의 첫머리 안내", () => {
  it.each(LOCALES)("%s: 받은 사람에게는 결과 링크를 보내라 하고 만든 사람에게는 돌려받으라 한다", async (locale) => {
    const invite = await pageOf("invite");
    const { lead, ownerLead } = getMessages(locale).ui.invite;
    const textOf = async () => new JSDOM(await pageHtml(invite, locale, "r-a")).window.document.body.textContent ?? "";
    expect(ownerLead).not.toBe(lead);

    const guest = await textOf();
    expect(guest).toContain(lead);
    expect(guest).not.toContain(ownerLead);

    held.cookie = await ownerCookieHeader(["r-a"]);
    const owner = await textOf();
    expect(owner).toContain(ownerLead);
    expect(owner).not.toContain(lead);
  });
});

describe("메신저 미리보기 카드의 제목과 설명", () => {
  type Meta = { title?: unknown; description?: unknown; openGraph?: unknown; robots?: unknown };
  type Head = (props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<object> }) => Promise<Meta>;
  const PAGES: Readonly<Record<string, { id: string; load: () => Promise<unknown> }>> = {
    invite: { id: "r-a", load: () => import("@/app/[locale]/invite/[id]/page") },
    result: { id: "r-a", load: () => import("@/app/[locale]/result/[id]/page") },
    match: { id: "m-1", load: () => import("@/app/[locale]/match/[id]/page") },
    group: { id: "g-1", load: () => import("@/app/[locale]/group/[id]/page") },
    join: { id: "g-1", load: () => import("@/app/[locale]/group/[id]/join/page") },
  };
  const headOf = async (name: string, locale: AppLocale) => {
    const { id, load } = PAGES[name]!;
    const { generateMetadata } = (await load()) as { generateMetadata: Head };
    return generateMetadata({ params: Promise.resolve({ locale, id }), searchParams: Promise.resolve({}) });
  };

  it("한국어 카드는 받은 사람이 할 일을 말한다", async () => {
    const group = {
      title: "친구, 동료와 함께 보는 그룹 운세예요",
      description: "이 링크를 열고 생년월일을 넣으면 우리 그룹에 들어와요.",
    };
    expect(await headOf("invite", "ko")).toMatchObject({
      title: "우리 둘의 궁합, 같이 볼까요?",
      description: "생년월일만 넣으면 바로 나와요. 가입은 필요 없어요.",
    });
    expect(await headOf("result", "ko")).toMatchObject({
      description: "생년월일을 넣으면 보낸 사람과의 궁합과 내 유형이 함께 나와요.",
    });
    expect(await headOf("match", "ko")).toMatchObject({ description: "생년월일로 본 우리 둘 궁합이에요." });
    expect(await headOf("group", "ko")).toMatchObject(group);
    expect(await headOf("join", "ko")).toMatchObject(group);
  });

  it.each(LOCALES)("%s: 설명이 있고 색인을 막고 닉네임과 생년월일을 싣지 않고 그림을 가리지 않는다", async (locale) => {
    held.readings.set("r-a", { ...(held.readings.get("r-a") as StoredReading), nickname: "Zebulon" });
    for (const name of Object.keys(PAGES)) {
      const head = await headOf(name, locale);
      expect(head.title, name).toBeTruthy();
      expect(String(head.description).length, name).toBeGreaterThan(8);
      if (locale !== "ko") expect(`${JSON.stringify(head.title)} ${head.description}`, name).not.toMatch(/[가-힣{}]/);
      expect(head.robots, name).toEqual({ index: false, follow: false });
      // 직접 적으면 `opengraph-image` 파일이 붙이는 그림이 빠질 수 있다.
      expect(head.openGraph, name).toBeUndefined();
      const text = JSON.stringify(head);
      expect(text, name).not.toContain("Zebulon");
      expect(found(text, rawTraces("r-a")), name).toEqual([]);
    }
  });
});

describe("결과를 함께 쓰는 다른 화면", () => {
  it.each(LOCALES)("%s: 궁합은 두 사람의 계산값을 누구에게도 싣지 않는다", async (locale) => {
    const match = (await import("@/app/[locale]/match/[id]/page")).default as unknown as Page;
    for (const owned of [[], ["r-a"], ["r-b"]]) {
      held.cookie = await ownerCookieHeader(owned);
      const html = await pageHtml(match, locale, "m-1");
      expect(found(html, tracesOf(["r-a", "r-b"], locale)), `쿠키 ${owned.join() || "없음"}`).toEqual([]);
      for (const id of ["r-a", "r-b"]) expect(ageTraces(html, id, locale), `쿠키 ${owned.join() || "없음"}`).toEqual([]);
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

  it.each(LOCALES)("%s: 공유 미리보기 그림은 계산값과 태어난 해·요일을 싣지 않는다", async (locale) => {
    const result = (await import("@/app/[locale]/result/[id]/opengraph-image")).default as unknown as Og;
    const match = (await import("@/app/[locale]/match/[id]/opengraph-image")).default as unknown as Og;
    // 월일·띠를 말하는 별명에 요일이 붙으면 태어난 해가 하나로 정해진다. 수요일의 낮밤은 시각까지 좁힌다. 괄호를 떼고 찾아 둘 다 본다.
    const weekdays = thaiDayTable(locale).map((d) => d.name.replace(/\s*[(（].*$/u, ""));
    expect(new Set(weekdays).size).toBe(7);
    for (const id of IDS) {
      const html = await (await result({ params: Promise.resolve({ locale, id }) })).text();
      const { keyword } = luckyItems(computeAll(personOf(id).input, FIXED_READING_REFERENCE_TIME), locale);
      expect(found(html, [...tracesOf([id], locale), ...weekdays, keyword]), personOf(id).label).toEqual([]);
      expect(ageTraces(html, id, locale), personOf(id).label).toEqual([]);
    }
    const pair = await (await match({ params: Promise.resolve({ locale, id: "m-1" }) })).text();
    expect(found(pair, tracesOf(["r-a", "r-b"], locale))).toEqual([]);
    for (const id of ["r-a", "r-b"]) expect(ageTraces(pair, id, locale)).toEqual([]);
  });
});

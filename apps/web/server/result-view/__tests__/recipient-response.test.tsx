// @vitest-environment node
/**
 * 링크를 받은 사람의 응답에 계산값이 실리지 않는지 본다(개인정보처리방침 3절).
 *
 * 네 기둥을 알면 생년월일과 태어난 시각이 두 시간 폭으로 정해진다. 그래서 네 기둥·별자리·생명수·태어난 곳은
 * 결과를 만든 브라우저의 응답에만 싣는다. 접힌 구획도 응답 본문에 들어가므로 화면이 아니라 HTML 전체를 본다.
 */
import { createRequire } from "node:module";
import type { ReactElement } from "react";

import { crossRead } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";
import { birthCellSeasonView, buildLuckReport, buildProfile, honor, luckyItems, systemSummaries, thaiDayTable } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { StoredReading } from "@/lib/db/types";
import type { GroupStore } from "@/server/groups/group-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

const held = vi.hoisted(() => ({
  cookie: "",
  readings: new Map<string, unknown>(),
  groups: null as unknown,
  /** 저장된 궁합이다. 앞에 적은 것이 더 최근이다. */
  matches: [] as { id: string; a: string; b: string }[],
  listMatchesOf: vi.fn(),
  userAgent: "",
  /** 이번 주 상세를 산 기록이다. */
  purchases: [] as unknown[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ ...(held.cookie === "" ? {} : { cookie: held.cookie }), "user-agent": held.userAgent }),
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
    getMatch: async (id: string) => {
      const match = held.matches.find((m) => m.id === id);
      return match ? { ...match, createdAt: "2026-11-02T01:00:00.000Z" } : null;
    },
    listMatchesOf: held.listMatchesOf,
    findPurchase: async () => null,
  }),
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => {
  const { createMemoryPurchaseStore } = await import("@/server/purchases/memory-purchase-store");
  return { ...(await importOriginal<object>()), getPurchaseStore: () => createMemoryPurchaseStore(held.purchases as PurchaseRecord[]) };
});
vi.mock("@/server/groups/group-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getGroupStore: () => held.groups,
}));

import { splitNoticeSentences } from "@/components/forms/PrivacySummary";
import { InviteLink } from "@/components/InviteLink";
import { matchWithLabel, recipientCopy, typeOfLabel } from "@/components/recipient/copy";
import { I18nProvider } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { friendBoardCopy } from "@/i18n/friend-board";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { typeFaceSrc } from "@/lib/design/type-face";
import { ownerCookieHeader } from "@/lib/ownership";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { inviteShareImage } from "@/server/invite/invite-send";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { defaultShareCard, shareCardMetadata } from "@/server/seo/share-card";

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
const profileOf = (id: string, locale: AppLocale = "ko") =>
  buildProfile(crossRead(computeAll(personOf(id).input, FIXED_READING_REFERENCE_TIME)), undefined, locale);
const artOf = (id: string) => profileOf(id).typeArt;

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
  held.userAgent = "";
  held.purchases = [];
  held.groups = createMemoryGroupStore();
  held.matches = [{ id: "m-1", a: "r-a", b: "r-b" }];
  held.listMatchesOf.mockReset().mockImplementation(async (id: string, limit: number) =>
    held.matches
      .filter((m) => m.a === id || m.b === id)
      .slice(0, limit)
      .map((m, i) => ({
        id: m.id,
        createdAt: new Date(Date.UTC(2026, 10, 2) - i * 60_000).toISOString(),
        a: held.readings.get(m.a),
        b: held.readings.get(m.b),
      })),
  );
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

/** 화면이 `component` 에 넘긴 값이다. 브라우저 부품이 받는 값은 HTML 에 나오지 않아 요소 나무에서 찾는다. */
function propsOf<P>(node: unknown, component: (props: P) => unknown): P {
  const walk = (value: unknown): P | undefined => {
    if (typeof value !== "object" || value === null) return undefined;
    if (Array.isArray(value)) return value.map(walk).find((found) => found !== undefined);
    const { type, props } = value as { type?: unknown; props?: object };
    if (type === component) return props as P;
    return props && walk(Object.values(props));
  };
  const props = walk(node);
  if (props === undefined) throw new Error("화면에 그 부품이 없다");
  return props;
}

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

  it.each(LOCALES)("%s: 궁합은 만든 쪽에 모인 화면을, 초대받은 쪽에 자기 링크를, 링크만 받은 쪽에 생년월일 화면을 권한다", async (locale) => {
    named("r-a", "Sam");
    const match = await pageOf("match");
    const prefix = locale === "ko" ? "" : `/${locale}`;
    const link = (id: string) => `${prefix}/result/${id}`;
    const [visitorMatch, visitorEnd, maker, share, guest, remove, people, weekFront, weekLine, weekNotice, weekDeep, report] = [
      "ux.recipient_screens.02.visitor_match",
      "ux.recipient_screens.02.visitor_button_end",
      "ux.recipient_screens.02.maker_invite",
      "ux.epic_20261104.07.share_box",
      "ux.friend_board.02.guest_link",
      "ux.friend_board.02.delete_match",
      "season-basis",
      "ux.fortune_calendar.01.week_area",
      "ux.fortune_calendar.01.weekly_line",
      "ux.fortune_calendar.01.next_change_notice",
      "ux.fortune_calendar.01.deep_area",
      "ux.open_to_unlock.01.report_area",
    ] as const;
    const keys = [
      visitorMatch, visitorEnd, maker, share, guest, remove, people, weekFront, weekLine, weekNotice, weekDeep, report, link("r-a"), link("r-b"),
    ];
    const open = async (...own: string[]) => {
      held.cookie = await ownerCookieHeader(own);
      const html = await pageHtml(match, locale, "m-1");
      const doc = new JSDOM(html).window.document;
      const filled = [...doc.querySelectorAll('[data-ui="button-primary"]')];
      for (const b of filled) {
        // 화면 끝의 단추는 조각 밖 바탕에 놓인다.
        const patch = b.closest('[data-ui="patch"]');
        if (patch) expect(patch.className).toMatch(/kr-saemosi|kr-yeonchija/);
      }
      // 이번 주 자리는 글이 있는 언어에만 있다.
      const week = html.includes(`"${weekFront}"`);
      return { html, order: orderOf(html, keys), filled: filled.map((b) => b.textContent), week };
    };
    const front = (week: boolean) => (week ? [weekFront, weekLine] : []);
    const back = (week: boolean) => (week ? [weekNotice, weekDeep] : []);

    const visitor = await open();
    for (const key of ["02.visitor_button", "02.visitor_button_end"]) {
      expect(part(visitor.html, key)?.getAttribute("href"), key).toBe(`${prefix}/birth?start=match`);
    }
    expect(visitor.order).toEqual([...front(visitor.week), visitorMatch, people, report, ...back(visitor.week), share, visitorEnd]);
    expect(visitor.filled, "채운 단추는 위쪽 하나다").toHaveLength(1);
    expect(part(visitor.html, "02.visitor_button_end")?.getAttribute("data-ui")).toBe("button-secondary");

    const invited = await open("r-b");
    expect(invited.order).toEqual([...front(invited.week), guest, people, report, ...back(invited.week), share, link("r-b"), remove]);
    expect(invited.filled).toEqual([friendBoardCopy(locale).send]);

    for (const own of [["r-a"], ["r-a", "r-b"]]) {
      const made = await open(...own);
      expect(part(made.html, "02.maker_button")?.getAttribute("href"), own.join()).toBe(`${prefix}/invite/r-a`);
      expect(made.order, own.join()).toEqual([
        ...front(made.week), people, share, report, ...back(made.week), maker, ...own.map(link), remove,
      ]);
      expect(made.filled, own.join()).toHaveLength(1);
    }
  });

  it.each(LOCALES)("%s: 초대받은 사람의 링크 조각은 자기 초대 주소와 이 궁합을 보낸다", async (locale) => {
    const match = await pageOf("match");
    const copy = friendBoardCopy(locale);
    held.cookie = await ownerCookieHeader(["r-b"]);
    const patch = async () =>
      new JSDOM(await pageHtml(match, locale, "m-1")).window.document.querySelector('[data-ux-key="ux.friend_board.02.guest_link"]')!;

    const unnamed = await patch();
    expect([...unnamed.querySelectorAll("button")].map((b) => b.textContent)).toEqual([copy.send, copy.guestTellUnnamed]);
    expect(unnamed.textContent).toContain(fmt(copy.guestBody, { name: copy.inviter }));

    named("r-a", "Sam");
    const known = await patch();
    const name = honor("Sam", locale);
    expect([...known.querySelectorAll("button")].map((b) => b.textContent)).toEqual([copy.send, fmt(copy.guestTell, { name })]);
    expect(known.textContent).toContain(fmt(copy.guestNote, { name }));
    expect(known.querySelector("a")?.getAttribute("href")).toBe(`${locale === "ko" ? "" : `/${locale}`}/invite/r-b`);
  });

  it.each(LOCALES)("%s: 궁합 화면의 응답에 자기가 만들지 않은 결과의 아이디가 없다", async (locale) => {
    const match = await pageOf("match");
    for (const own of [[], ["r-a"], ["r-b"]]) {
      held.cookie = await ownerCookieHeader(own);
      const html = await pageHtml(match, locale, "m-1");
      for (const id of ["r-a", "r-b"]) {
        const shown = new RegExp(`(?<![a-z])${id}(?![a-z-])`).test(html);
        expect(shown, `쿠키 ${own.join() || "없음"} 의 ${id}`).toBe(own.includes(id));
      }
      expect(found(html, rawTraces("r-a").concat(rawTraces("r-b")))).toEqual([]);
    }
  });

  it("자기 링크를 시험한 브라우저에는 초대받은 사람의 조각 대신 만든 사람과 같은 차례로 보인다", async () => {
    const match = await pageOf("match");
    const keys = ["ux.friend_board.02.guest_link", "season-basis", "ux.epic_20261104.07.share_box", "ux.recipient_screens.02.maker_invite"];
    const order = async () => orderOf(await pageHtml(match, "ko", "m-1"), keys);
    held.cookie = await ownerCookieHeader(["r-b"]);
    expect(await order()).toEqual([keys[0], keys[1], keys[2]]);

    held.readings.set("r-b", { ...(held.readings.get("r-a") as StoredReading), id: "r-b", nickname: "지민" });
    expect(await order()).toEqual([keys[1], keys[2], keys[3]]);
  });

  it.each(LOCALES)("%s: 궁합 화면의 결과 지우기는 이 궁합만 지우기와 이름이 갈린다", async (locale) => {
    const { deleteMatch, deleteMine } = friendBoardCopy(locale);
    const summaries = (html: string) => [...new JSDOM(html).window.document.querySelectorAll("summary")].map((s) => s.textContent);
    const usual = getMessages(locale).ui.deleteReading.summary;
    held.cookie = await ownerCookieHeader(["r-a"]);
    const onMatch = summaries(await pageHtml(await pageOf("match"), locale, "m-1"));
    expect(onMatch.slice(-2)).toEqual([deleteMatch.summary, deleteMine.summary]);
    expect(onMatch).not.toContain(usual);
    expect(summaries(await resultHtml(locale, "r-a"))).toContain(usual);
  });

  it("지난 주를 산 궁합은 그 주의 링크가 고른 주의 자리로 가고 이 궁합만 지우는 칸이 없다", async () => {
    const at = new Date("2026-11-09T01:00:00.000Z");
    const record: PurchaseRecord = {
      id: "p-1", product: "week-deep", subjectId: "m-1", periodKey: "2026-11-09", viewerResultId: null, amount: 1000, paymentKey: "k-1",
      paymentConfirmedAt: at, openedAt: at, refundedAt: null, refundInquiryAt: null, refundClaimedAt: null, currency: "KRW",
      payChannel: "domestic", settleFailure: null, settleCheckedAt: null,
    };
    held.purchases = [record];
    held.cookie = await ownerCookieHeader(["r-a"]);
    const match = await pageOf("match");
    const html = await pageHtml(match, "ko", "m-1");
    const doc = new JSDOM(html).window.document;
    const links = [...doc.querySelectorAll('[data-ux-key="ux.fortune_calendar.01.past_week_item"]')].map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/match/m-1?week=2026-11-09#week-picked"]);
    expect(html).not.toContain("ux.friend_board.02.delete_match");
    expect(doc.querySelector("#week-picked")).toBeNull();

    const picked = await match({ params: Promise.resolve({ locale: "ko", id: "m-1" }), searchParams: Promise.resolve({ week: "2026-11-09" }) });
    const area = new JSDOM(await htmlOf("ko", picked)).window.document.querySelector("#week-picked + [data-ux-key]");
    expect(area?.getAttribute("data-ux-key")).toBe("ux.fortune_calendar.01.deep_area");
  });

  it.each(LOCALES)("%s: 결과 화면의 「친구들과 궁합 보기」 는 만든 사람에게만 있다", async (locale) => {
    const button = (html: string) => new JSDOM(html).window.document.querySelector('[data-ux-key="ux.friend_board.03.match_button"]');
    expect(button(await resultHtml(locale, "r-a"))).toBeNull();
    held.cookie = await ownerCookieHeader(["r-a"]);
    const mine = button(await resultHtml(locale, "r-a"));
    expect(mine?.textContent).toBe(friendBoardCopy(locale).resultButton);
    expect(mine?.getAttribute("href")).toBe(`${locale === "ko" ? "" : `/${locale}`}/invite/r-a`);
  });

  it.each(LOCALES)("%s: 초대받은 사람에게는 모인 사람을 읽지도 보이지도 않고 보관과 허락을 알린다", async (locale) => {
    named("r-b", "Haneul");
    const copy = friendBoardCopy(locale);
    const html = await pageHtml(await pageOf("invite"), locale, "r-a");
    expect(held.listMatchesOf).not.toHaveBeenCalled();
    expect(html).not.toContain("Haneul");
    const doc = new JSDOM(html).window.document;
    for (const key of ["slots", "people"]) expect(doc.querySelector(`[data-ux-key="ux.friend_board.01.${key}"]`), key).toBeNull();
    const notice = [...doc.querySelectorAll('[data-ux-key="ux.epic_20261104.06.privacy_notice"] li')].map((li) => li.textContent);
    expect(notice, "제출 단추 위 안내").toEqual(splitNoticeSentences(copy.guestNotice));
    const hint = doc.querySelector("#nickname")?.getAttribute("aria-describedby");
    expect(doc.getElementById(hint ?? "")?.textContent).toBe(copy.nicknameHint);
  });

  it("전에 결과를 만든 적이 있는 받은 사람에게는 바로 보기 단추가 폼 앞에 있고 초대한 사람의 생일은 없다", async () => {
    named("r-a", "Sam");
    named("r-b", "나래");
    const invite = await pageOf("invite");
    for (const locale of ["ko", "en", "ja"] as const) {
      const copy = friendBoardCopy(locale);
      held.cookie = await ownerCookieHeader(["r-b", "r-c"]);
      const html = await pageHtml(invite, locale, "r-a");
      const doc = new JSDOM(html).window.document;
      const taps = [...doc.querySelectorAll('[data-ux-key="ux.friend_board.01.one_tap"]')];
      expect(taps.map((b) => b.textContent)).toEqual([
        fmt(copy.oneTap.named, { name: "나래" }),
        fmt(copy.oneTap.unnamed, { month: 7, day: 7, date: "July 7" }),
      ]);
      const filled = [...doc.querySelectorAll('[data-ui="button-primary"]')];
      expect(filled, locale).toEqual([taps[0]]);
      expect(filled[0]!.closest('[data-ui="patch"]')?.className).toContain("kr-saemosi");
      expect(orderOf(html, ["ux.friend_board.01.one_tap", "ux.epic_20261104.06.invite_form"])).toEqual([
        "ux.friend_board.01.one_tap",
        "ux.epic_20261104.06.invite_form",
      ]);
      expect(doc.body.textContent).toContain(copy.oneTap.notice);
      expect(doc.body.textContent).toContain(copy.oneTap.other);
      expect(doc.body.textContent).not.toContain(getMessages(locale).ui.invite.lead);
      expect(found(html, tracesOf(["r-a"], locale)), locale).toEqual([]);
    }
  });

  it("바로 볼 수 없는 브라우저의 초대 화면은 쿠키가 없을 때와 글자 하나까지 같다", async () => {
    named("r-a", "Sam");
    const invite = await pageOf("invite");
    const child: StoredReading = { id: "r-child", input: { date: "2020-01-02" }, createdAt: "2026-11-02T01:00:00.000Z" };
    const self: StoredReading = { id: "r-self", nickname: "Sam", input: { date: personOf("r-a").input.date }, createdAt: "2026-11-02T01:00:00.000Z" };
    held.readings.set(child.id, child).set(self.id, self);
    const wrong = (await ownerCookieHeader(["r-b"])).replace("own_r-b=", "own_r-c=");
    const cases: [string, AppLocale, string][] = [
      ["서명이 틀린 쿠키", "ko", wrong],
      ["지워진 결과", "ko", await ownerCookieHeader(["r-gone"])],
      ["초대한 사람과 같은 사람", "ko", await ownerCookieHeader([self.id])],
      ["나이 미달", "en", await ownerCookieHeader([child.id])],
      ["동의를 받는 언어", "zh-hant", await ownerCookieHeader(["r-b"])],
      ["동의를 받는 언어", "vi", await ownerCookieHeader(["r-b"])],
    ];
    for (const [name, locale, cookie] of cases) {
      held.cookie = "";
      const plain = await pageHtml(invite, locale, "r-a");
      expect(plain).not.toContain("ux.friend_board.01.one_tap");
      held.cookie = cookie;
      expect(await pageHtml(invite, locale, "r-a"), `${name} ${locale}`).toBe(plain);
    }
  });

  it("카카오톡 안에서 연 받은 사람에게만 바깥 브라우저로 가는 길을 보인다", async () => {
    const invite = await pageOf("invite");
    const ask = async () =>
      new JSDOM(await pageHtml(invite, "ko", "r-a")).window.document.querySelector('[data-ux-key="ux.friend_board.01.own_link"]');
    expect(await ask()).toBeNull();
    held.userAgent = "Mozilla/5.0 (Linux; Android 16) KAKAOTALK 11.0.0";
    const line = await ask();
    expect(line?.textContent).toBe(`${friendBoardCopy("ko").ownLinkAsk}${friendBoardCopy("ko").openOutside}`);
    expect(new URL(line!.querySelector("a")!.href).searchParams.get("url")).toMatch(/\/invite\/r-a$/);
    held.cookie = await ownerCookieHeader(["r-a"]);
    expect(await ask()).toBeNull();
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

describe("궁합 점수 옆의 두 사람 그림", () => {
  it.each(LOCALES)("%s: 초대한 사람이 왼쪽이고 받은 사람이 오른쪽이다. 누가 열어도 같다", async (locale) => {
    const { art } = getMessages(locale).ui;
    const expected = ["r-a", "r-b"].map((id) => [typeFaceSrc(artOf(id)), fmt(art.imageAlt, { name: profileOf(id, locale).typeName })]);
    for (const owned of ["r-a", "r-b", null]) {
      held.cookie = owned === null ? "" : await ownerCookieHeader([owned]);
      const { document } = new JSDOM(await pageHtml(await pageOf("match"), locale, "m-1")).window;
      const faces = [...document.querySelectorAll("img")].filter((img) => img.getAttribute("src")?.startsWith("/type-faces/"));
      expect(faces.map((img) => [img.getAttribute("src"), img.getAttribute("alt")]), String(owned)).toEqual(expected);
      // React 는 늦게 부르지 않는 그림마다 미리 불러오기를 저절로 넣는다. 글꼴과 다투지 않게 막아 둔 것을 지킨다.
      expect(document.querySelectorAll('link[rel="preload"][as="image"]')).toHaveLength(0);
    }
  });
});

describe("궁합 공유 상자의 제목과 안내", () => {
  it.each(LOCALES)("%s: 누가 열어도 같은 제목과 무료 안내다", async (locale) => {
    const match = await pageOf("match");
    const { ui } = getMessages(locale);
    // 초대한 사람은 r-a, 초대받은 사람은 r-b 다. 둘 다 가진 브라우저는 초대한 사람이 상대 생년월일까지 넣은 경우다.
    for (const owned of [["r-b"], ["r-a"], ["r-a", "r-b"], []]) {
      held.cookie = await ownerCookieHeader(owned);
      const html = await pageHtml(match, locale, "m-1");
      const box = new JSDOM(html).window.document.querySelector('[data-ux-key="ux.epic_20261104.07.share_box"]');
      const note = box?.querySelector('[data-ux-key="ux.epic_20261220_i2.03.free_notice"]');
      expect([box?.querySelector("h2")?.textContent, note?.textContent], `쿠키 ${owned.join() || "없음"}`).toEqual([
        ui.share.match.title,
        ui.share.match.freeNote,
      ]);
    }
  });
});

describe("초대를 만든 사람의 화면", () => {
  const SEND = "ux.epic_20261104.06.send_link_box";
  const SLOTS = "ux.friend_board.01.slots";
  const PEOPLE = "ux.friend_board.01.people";
  const FORM = "ux.epic_20261104.06.invite_form";
  const ALL = [FORM, PEOPLE, SLOTS, SEND];

  const setName = (id: string, nickname: string) => held.readings.set(id, { ...(held.readings.get(id) as StoredReading), nickname });
  async function ownerDoc(locale: AppLocale): Promise<{ html: string; doc: Document }> {
    held.cookie = await ownerCookieHeader(["r-a"]);
    const html = await pageHtml(await pageOf("invite"), locale, "r-a");
    return { html, doc: new JSDOM(html).window.document };
  }
  const at = (doc: Document, key: string) => doc.querySelector(`[data-ux-key="${key}"]`);
  const slotRows = (doc: Document) => [...at(doc, SLOTS)!.querySelectorAll("dl > div")].map((row) => row.querySelector("dd")?.textContent);
  /** 채운 단추와 그 단추가 얹힌 조각이다. */
  const filled = (doc: Document) =>
    [...doc.querySelectorAll('[data-ui="button-primary"]')].map((b) => [b.textContent, b.closest('[data-ui="patch"]')?.className ?? ""] as const);

  it.each(LOCALES)("%s: 아무도 없으면 장면 이름만 보이고 보내기, 자리, 폼 차례다", async (locale) => {
    held.matches = [];
    const copy = friendBoardCopy(locale);
    const { html, doc } = await ownerDoc(locale);
    expect(doc.querySelector("h1")?.textContent).toBe(copy.title);
    expect(html).toContain(copy.leadNone.replaceAll("'", "&#x27;"));
    expect(orderOf(html, ALL)).toEqual([SEND, SLOTS, FORM]);
    expect(slotRows(doc)).toEqual(["", "", "", "", ""]);
    expect(html).not.toContain(copy.slotEmpty);
  });

  it.each(LOCALES)("%s: 한 명이면 그 사람의 이름이 든 자리만 있다", async (locale) => {
    setName("r-b", "Sam");
    const copy = friendBoardCopy(locale);
    const { html, doc } = await ownerDoc(locale);
    expect(orderOf(html, ALL)).toEqual([SEND, SLOTS, PEOPLE, FORM]);
    expect(slotRows(doc).length).toBeGreaterThan(0);
    for (const names of slotRows(doc)) expect(names).toContain("Sam");
    expect(doc.body.textContent).toContain(copy.slotNoteOne);
    expect(doc.body.textContent).toContain(fmt(copy.leadOne, { name: honor("Sam", locale) }));
  });

  it("두 명부터 다섯 자리를 모두 그리고 최근에 본 사람부터 둘의 궁합 화면으로 잇는다", async () => {
    held.matches = [{ id: "m-3", a: "r-d", b: "r-a" }, { id: "m-2", a: "r-a", b: "r-c" }, ...held.matches];
    setName("r-b", "현우");
    setName("r-c", "민지");
    const { html, doc } = await ownerDoc("ko");
    expect(orderOf(html, ALL)).toEqual([SEND, SLOTS, PEOPLE, FORM]);
    expect(slotRows(doc)).toHaveLength(5);
    expect(doc.body.textContent).toContain("지금까지 3명과 궁합을 봤어요. 최근에 본 사람: 초대한 사람");
    const links = [...at(doc, PEOPLE)!.querySelectorAll("a")];
    expect(links.map((a) => [a.getAttribute("href"), a.querySelector("span > span")?.textContent])).toEqual([
      ["/match/m-3", "초대한 사람"],
      ["/match/m-2", "민지님"],
      ["/match/m-1", "현우님"],
    ]);
  });

  const facesIn = (el: Element) => [...el.querySelectorAll("img")].map((img) => img.getAttribute("src"));

  it("그림은 사람마다 하나, 자리마다 적은 이름 수만큼이고 비어 있는 자리에는 없다", async () => {
    // 같은 생일 넷이 한 자리에 함께 들고 다른 하나가 몇 자리를 나눠 가진다.
    held.matches = [
      { id: "m-2", a: "r-a", b: "r-c" },
      ...Array.from({ length: 4 }, (_, i) => {
        const id = `r-same-${i}`;
        held.readings.set(id, { id, nickname: `친구${i}`, input: personOf("r-b").input, createdAt: "2026-11-02T01:00:00.000Z" });
        return { id: `m-same-${i}`, a: "r-a", b: id };
      }),
    ];
    const { doc } = await ownerDoc("ko");
    const rows = [...at(doc, PEOPLE)!.querySelectorAll("li")];
    expect(rows.map(facesIn)).toEqual(["r-c", "r-b", "r-b", "r-b", "r-b"].map((id) => [typeFaceSrc(artOf(id))]));
    for (const img of at(doc, PEOPLE)!.querySelectorAll("img")) expect([img.getAttribute("alt"), img.getAttribute("loading")]).toEqual(["", "lazy"]);

    const slots = [...at(doc, SLOTS)!.querySelectorAll("dd")];
    const counts = slots.map((dd) => [dd.textContent === friendBoardCopy("ko").slotEmpty ? 0 : dd.textContent!.split(", ").length, facesIn(dd).length]);
    for (const [names, faces] of counts) expect(faces).toBe(names);
    expect(counts.map(([, faces]) => faces)).toContain(3);
    for (const img of at(doc, SLOTS)!.querySelectorAll("img")) expect(img.getAttribute("alt")).toBe("");
  });

  it("아무도 없으면 그림도 없다", async () => {
    held.matches = [];
    expect(facesIn(at((await ownerDoc("ko")).doc, SLOTS)!)).toEqual([]);
  });

  it("열두 명까지 펼치고 나머지는 접는다", async () => {
    held.matches = Array.from({ length: 15 }, (_, i) => {
      const id = `r-many-${i}`;
      held.readings.set(id, { id, nickname: `친구${i}`, input: { date: `19${80 + i}-03-0${(i % 9) + 1}` }, createdAt: "2026-11-02T01:00:00.000Z" });
      return { id: `m-many-${i}`, a: "r-a", b: id };
    });
    const { doc } = await ownerDoc("ko");
    const details = at(doc, PEOPLE)!.querySelector("details")!;
    expect(details.querySelector("summary")?.textContent).toBe("3명 더 보기");
    expect(details.querySelectorAll("a")).toHaveLength(3);
    expect(at(doc, PEOPLE)!.querySelectorAll("a")).toHaveLength(15);
  });

  it("같은 자리에 넷이 들면 셋까지 적고 나머지는 수로 적는다", async () => {
    held.matches = Array.from({ length: 4 }, (_, i) => {
      const id = `r-same-${i}`;
      held.readings.set(id, { id, nickname: `친구${i}`, input: personOf("r-b").input, createdAt: "2026-11-02T01:00:00.000Z" });
      return { id: `m-same-${i}`, a: "r-a", b: id };
    });
    const { doc } = await ownerDoc("ko");
    const full = "친구0님, 친구1님, 친구2님 외 1명";
    for (const names of slotRows(doc)) expect([full, "아직 비어 있어요"]).toContain(names);
    expect(slotRows(doc)).toContain(full);
  });

  it.each(LOCALES)("%s: 상대의 결과 아이디와 생일과 태어난 계절 별명이 응답에 없다", async (locale) => {
    held.matches = [{ id: "m-3", a: "r-d", b: "r-a" }, { id: "m-2", a: "r-a", b: "r-c" }, ...held.matches];
    const { html } = await ownerDoc(locale);
    for (const id of ["r-b", "r-c", "r-d"]) expect(html, id).not.toMatch(new RegExp(`(?<![a-z])${id}(?![a-z-])`));
    expect(found(html, tracesOf(["r-b", "r-c", "r-d"], locale))).toEqual([]);
    const seasons = ["r-b", "r-c", "r-d"].flatMap((id) => birthCellSeasonView(personOf(id).input, locale)?.name ?? []);
    expect(found(html, seasons)).toEqual([]);
  });

  it("목록을 읽지 못해도 보내기와 폼이 있고 모인 사람 자리만 빠진다", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    held.listMatchesOf.mockRejectedValue(new Error("읽기 실패"));
    const { html, doc } = await ownerDoc("ko");
    expect(orderOf(html, ALL)).toEqual([SEND, FORM]);
    expect(doc.body.textContent).toContain(friendBoardCopy("ko").leadNone);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("남의 링크에 넣은 내 시험만 있으면 처음 만든 브라우저를 알려 주고 카카오톡 안에서만 여는 링크를 둔다", async () => {
    held.readings.set("r-first", { ...(held.readings.get("r-a") as StoredReading), id: "r-first" });
    held.matches = [{ id: "m-9", a: "r-first", b: "r-a" }];
    const copy = friendBoardCopy("ko");
    const outside = (doc: Document) => at(doc, "ux.friend_board.01.open_outside")?.getAttribute("href");

    const usual = (await ownerDoc("ko")).doc;
    expect(usual.body.textContent).toContain(copy.elsewhere);
    expect(outside(usual)).toBeUndefined();

    held.userAgent = "Mozilla/5.0 (iPhone) KAKAOTALK 11.0.0";
    const url = new URL(outside((await ownerDoc("ko")).doc)!);
    expect(url.protocol).toBe("kakaotalk:");
    expect(url.searchParams.get("url")).toMatch(/\/invite\/r-first$/);
  });

  it("남의 링크에 넣은 내 시험만 있으면 친구들이 모인 처음 링크를 보낸다", async () => {
    const sent = async () => {
      const { doc } = await ownerDoc("ko");
      const box = at(doc, SEND)!;
      const page = await (await pageOf("invite"))({ params: Promise.resolve({ locale: "ko", id: "r-a" }), searchParams: Promise.resolve({}) });
      return {
        shown: box.querySelector('[data-ux-key$="invite_url"]')?.textContent?.replace(/^.*\/invite\//, ""),
        button: propsOf(page, InviteLink).readingId,
        note: box.textContent?.includes(friendBoardCopy("ko").sendNote),
      };
    };
    expect(await sent()).toEqual({ shown: "r-a", button: "r-a", note: true });

    held.readings.set("r-first", { ...(held.readings.get("r-a") as StoredReading), id: "r-first" });
    held.matches = [{ id: "m-9", a: "r-first", b: "r-a" }];
    expect(await sent()).toEqual({ shown: "r-first", button: "r-first", note: false });
  });

  it.each(LOCALES)("%s: 채운 단추는 보내기 하나이고 어두운 판에서도 갈라져 보이는 조각에 있다", async (locale) => {
    for (const matches of [[], held.matches]) {
      held.matches = matches;
      const buttons = filled((await ownerDoc(locale)).doc);
      expect(buttons.map(([label]) => label)).toEqual([friendBoardCopy(locale).send]);
      expect(buttons[0]![1]).toMatch(/kr-saemosi|kr-yeonchija/);
    }
  });

  it("친구의 생년월일까지 넣어 준 브라우저여도 자기 화면에는 바로 보기가 없다", async () => {
    held.cookie = await ownerCookieHeader(["r-a", "r-b"]);
    const { document } = new JSDOM(await pageHtml(await pageOf("invite"), "ko", "r-a")).window;
    expect(at(document, "ux.friend_board.01.one_tap")).toBeNull();
    expect(filled(document)).toHaveLength(1);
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
      title: "나랑 얼마나 맞는지 볼래요?",
      description: "생년월일만 넣으면 바로 나와요. 가입은 필요 없어요.",
    });
    expect(await headOf("result", "ko")).toMatchObject({
      description: "생년월일을 넣으면 보낸 사람과의 궁합과 내 유형이 함께 나와요.",
    });
    expect(await headOf("match", "ko")).toMatchObject({ description: "생년월일로 본 우리 둘 궁합이에요." });
    expect(await headOf("group", "ko")).toMatchObject(group);
    expect(await headOf("join", "ko")).toMatchObject(group);
  });

  it("초대를 만든 브라우저에서만 화면 제목이 만든 사람의 것이고 카드의 나머지는 같다", async () => {
    const guest = await headOf("invite", "ko");
    held.cookie = await ownerCookieHeader(["r-b"]);
    expect(await headOf("invite", "ko")).toEqual(guest);
    held.cookie = await ownerCookieHeader(["r-a"]);
    expect(await headOf("invite", "ko")).toEqual({ ...guest, title: friendBoardCopy("ko").title });
  });

  it.each(LOCALES)("%s: 설명이 있고 색인을 막고 닉네임과 생년월일을 싣지 않고 그림을 가리지 않는다", async (locale) => {
    held.readings.set("r-a", { ...(held.readings.get("r-a") as StoredReading), nickname: "Zebulon" });
    for (const name of Object.keys(PAGES)) {
      const head = await headOf(name, locale);
      expect(head.title, name).toBeTruthy();
      expect(String(head.description).length, name).toBeGreaterThan(8);
      if (locale !== "ko") expect(`${JSON.stringify(head.title)} ${head.description}`, name).not.toMatch(/[가-힣{}]/);
      expect(head.robots, name).toEqual({ index: false, follow: false });
      // 직접 적으면 `opengraph-image` 파일이 붙이는 그림이 빠질 수 있다. 초대 화면에는 그 파일이 없어 정해진 그림을 적는다.
      if (name !== "invite") expect(head.openGraph, name).toBeUndefined();
      const text = JSON.stringify(head);
      expect(text, name).not.toContain("Zebulon");
      expect(found(text, rawTraces("r-a")), name).toEqual([]);
    }
  });

  it.each(LOCALES)("%s: 초대 카드의 그림은 누가 보내도 같은 한 장이고 카카오톡 말풍선과 같다", async (locale) => {
    const head = await headOf("invite", locale);
    const { openGraph } = head as { openGraph: { images: { url: string }[] } };
    const [image] = openGraph.images;
    // 닫힌 언어는 카드에 쓸 글이 없어 서비스 기본 그림이다.
    const file = ["ko", "en", "ja"].includes(locale) ? "invite" : "home";
    expect(image?.url).toMatch(new RegExp(`^/og/${locale}/${file}\\.jpg\\?v=[0-9a-f]{8}$`));
    expect(inviteShareImage(locale)).toBe(image?.url);
    // 루트 레이아웃이 다는 값에서 그림만 바꾼다. 제목을 적으면 화면의 제목 대신 그 글이 나간다.
    expect(openGraph).toEqual({ ...shareCardMetadata(defaultShareCard(locale), locale).openGraph, images: openGraph.images });

    const { typeName, typeArt } = profileOf("r-a", locale);
    expect(found(JSON.stringify(head), [typeName, typeArt.replace(/\.webp$/, "")])).toEqual([]);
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

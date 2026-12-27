// @vitest-environment node
/** 궁합 링크의 미리보기 그림이 무엇을 싣는지 본다. 그림 대신 요소를 HTML 로 바꿔 글을 읽는다. */
import type { ReactElement } from "react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { crossRead } from "@crossfate/axes";
import { computeBirthReadings } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, pack, type Locale } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";
import { jaPhrases } from "@/lib/copy/ja-phrases";
import { thaiOgText } from "@/server/newyear/thai-og-text";

const world = vi.hoisted(() => ({ freeOpen: true, view: "unchanged", bought: false, dates: ["1986-06-05", "1994-08-27"] as [string, string], asked: 0 }));

vi.mock("server-only", () => ({}));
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
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => ({ id, input: { date: world.dates[id === "a" ? 0 : 1] }, nickname: undefined, createdAt: "" }),
  getMatch: async (id: string) => ({ id, a: "a", b: "b", createdAt: "" }),
}));
vi.mock("@/lib/purchase", () => ({ findUnlockedPurchase: async () => (world.asked++, world.bought ? { settled: true } : null) }));
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: true, isFreeOpen: () => world.freeOpen }));
vi.mock("@/server/open-step/report-view", () => ({ getReportView: async () => ({ kind: world.view }) }));

async function cardHtml(locale: Locale): Promise<string> {
  const image = (await import("@/app/[locale]/match/[id]/opengraph-image")).default;
  return await (await image({ params: Promise.resolve({ locale, id: "m" }) })).text();
}

/** 줄을 나누려고 쪼갠 조각까지 이어 붙인 글이다. */
const cardText = async (locale: Locale) => (await cardHtml(locale)).replace(/<[^>]+>/g, "");

function profileOf(locale: Locale) {
  const [a, b] = world.dates.map((date) => crossRead(computeBirthReadings({ date })));
  return buildMatchProfile(matchRead(a!, b!), { name: "A", profile: buildProfile(a!, undefined, locale) }, { name: "B", profile: buildProfile(b!, undefined, locale) }, locale);
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  Object.assign(world, { freeOpen: true, view: "unchanged", bought: false, asked: 0 });
});

describe("궁합 링크의 미리보기 그림", () => {
  it.each(["ko", "en", "ja", "zh-hant", "th", "vi"] as const)("%s: 무료로 여는 동안에는 산 기록이 없어도 점수와 등급과 두 줄을 싣는다", async (locale) => {
    const text = await cardText(locale);
    const { score, grade, card } = profileOf(locale);
    expect(card).toHaveLength(2);
    // 태국어 그림의 글은 부호를 제자리에 놓은 글자로 바뀌어 있다. 다른 언어의 글은 그대로다.
    for (const line of [String(score), grade, ...card]) expect(text).toContain(thaiOgText(line));
    expect(text).not.toContain("??");
    expect(text).not.toContain(thaiOgText(getMessages(locale).ui.og.matchLockedChip));
    expect(world.asked, "구매 기록을 읽지 않는다").toBe(0);
  });

  it("유료로 돌아가면 사지 않은 궁합의 점수와 등급과 두 줄이 새지 않는다", async () => {
    world.freeOpen = false;
    const text = await cardText("ko");
    const { score, grade, card } = profileOf("ko");
    expect(text).toContain("??");
    for (const line of [String(score), grade, ...card]) expect(text).not.toContain(line);
  });

  it("유료일 때 연 궁합은 모두 싣고 열기 전 궁합은 등급만 싣는다", async () => {
    Object.assign(world, { freeOpen: false, bought: true, view: "opened" });
    const { grade, card } = profileOf("ko");
    expect(await cardText("ko")).toContain(card[0]);
    world.view = "pre_open";
    const text = await cardText("ko");
    expect(text).toContain("??");
    expect(text).toContain(grade);
    expect(text).not.toContain(card[0]);
  });

  it("태국어의 줄은 너비를 묶거나 고르게 나누지 않는다", async () => {
    // 그림 도구가 태국어를 나누지 못해 둘 다 글을 오른쪽으로 밀어낸다.
    const squeezed = /max-width:440px|text-wrap:balance/;
    expect(await cardHtml("ko")).toMatch(squeezed);
    expect(await cardHtml("th")).not.toMatch(squeezed);
  });

  it("생년월일을 싣지 않는다", async () => {
    const text = await cardText("ko");
    for (const date of world.dates) for (const part of [date, date.slice(0, 4), date.replaceAll("-", ".")]) expect(text).not.toContain(part);
  });
});

describe("일본어 말마디", () => {
  it("나눈 조각을 이으면 처음 글이다", () => {
    const { grades, card } = pack("ja").match;
    const lines = Object.values(card).flatMap((group) => Object.values(group));
    for (const text of [...Object.values(grades), ...lines, "", "잘 맞는 사이"]) expect(jaPhrases(text).join("")).toBe(text);
    expect(jaPhrases("잘 맞는 사이")).toEqual(["잘 맞는 사이"]);
  });
});

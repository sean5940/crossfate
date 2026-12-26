// @vitest-environment node
/**
 * 공유 이미지를 그릴 때 바깥 호스트로 나가는 요청이 없는지 본다. 경로 넷과 언어 여섯을 모두 그린다.
 *
 * `next/og` 는 글꼴에 없는 글자를 주소에 실어 구글 글꼴 서버에 묻는다. 2026-12-25 까지 별명이 그렇게 나갔다.
 * 정해진 글을 고쳐 글자가 빠지면 `corepack pnpm --filter @crossfate/web og:fonts` 로 글꼴을 다시 만든다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fallbackTexts, newyearOgTexts, sheetTexts } from "@/scripts/og-fonts/texts";

import { fontCodes } from "../font-codes";
import { newyearOgFonts, OG_BODY_LANG, ogNames, ogTitleFonts, type OgFont } from "../og-fonts";

vi.setConfig({ testTimeout: 120_000 });

const world = vi.hoisted(() => ({
  nickname: undefined as string | undefined,
  matchFound: true,
  view: "opened" as "opened" | "ready" | "unconfirmed",
  freeOpen: true,
}));

vi.mock("next/headers", () => ({
  headers: async () => {
    throw new Error("요청 문맥이 없다");
  },
}));
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => ({ id, input: { date: id === "a" ? "1990-05-17" : "1993-11-02" }, nickname: world.nickname, createdAt: "" }),
  getMatch: async (id: string) => (world.matchFound ? { id, a: "a", b: "b", createdAt: "" } : null),
}));
vi.mock("@/lib/purchase", () => ({ findUnlockedPurchase: async () => null }));
// 무료로 여는 동안에는 구매 기록을 보지 않는다. 유료 갈래의 글은 끄고 그린다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: true, isFreeOpen: () => world.freeOpen }));
vi.mock("@/server/open-step/report-view", () => ({ getReportView: async () => ({ kind: world.view }) }));

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
const ROUTES = ["result", "match", "group", "newyear"] as const;

/** 지어낸 별명이다. 열쇠는 무엇을 보는 별명인지다. */
const NICKNAMES = {
  "흔한 한글": "지우",
  "드문 한글": "똠방이",
  영어: "Olivia",
  일본어: "さくら",
  "일본어 한자": "\u967d\u83dc",
  "드문 한자": "\u{20bb7}\u91ce",
  "이모지 섞임": "지우\u{1f338}",
  "이모지뿐": "\u{1f468}\u200d\u{1f469}\u200d\u{1f467}\u{1f1f0}\u{1f1f7}",
  "열두 자": "별빛아래춤추는고래한마리",
  "아랍 글자": "\u0646\u0648\u0631",
  베트남어: "Nguy\u1ec5n",
  태국어: "\u0e19\u0e49\u0e33\u0e1d\u0e19",
  "풀어 쓴 한글": "지우".normalize("NFD"),
  "합쳐지지 않는 부호": "x\u0301y",
} as const;

type Route = (props: { params: Promise<Record<string, string>> }) => Promise<Response>;

/** `import()` 는 시험이 모듈을 비운 뒤에도 새로 읽히게 부를 때마다 한다. */
async function routeOf(name: (typeof ROUTES)[number]): Promise<Route> {
  const modules = {
    result: () => import("@/app/[locale]/result/[id]/opengraph-image"),
    match: () => import("@/app/[locale]/match/[id]/opengraph-image"),
    group: () => import("@/app/[locale]/group/[id]/opengraph-image"),
    newyear: () => import("@/app/[locale]/newyear/r/[token]/opengraph-image"),
  };
  return (await modules[name]()).default as unknown as Route;
}

let asked: string[] = [];

/** 그림이 PNG 로 나왔는지 보고 그동안 바깥에 물은 주소를 낸다. */
async function outsideRequests(name: (typeof ROUTES)[number], locale: string): Promise<string[]> {
  asked = [];
  const response = await (await routeOf(name))({ params: Promise.resolve({ locale, id: "a", token: "811-goat" }) });
  const bytes = new Uint8Array(await response.arrayBuffer());
  expect([response.status, ...bytes.slice(1, 4)], `${name} ${locale}`).toEqual([200, 0x50, 0x4e, 0x47]);
  return asked.map((url) => `${name} ${locale}: ${url}`);
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", LOCALES.join(","));
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  Object.assign(world, { nickname: undefined, matchFound: true, view: "opened", freeOpen: true });
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", async (target: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const url = String(target instanceof Request ? target.url : target);
    // `next/og` 는 wasm 을 `data:` 주소로 읽는다. 기기 밖으로 나가지 않는다.
    if (!/^https?:/.test(url)) return real(target, init);
    asked.push(url);
    return new Response("", { status: 404 });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.doUnmock("node:fs/promises");
  vi.resetModules();
});

describe("공유 이미지의 바깥 요청", () => {
  it.each(LOCALES)("%s 그림은 어느 경로에서도 바깥에 묻지 않는다", async (locale) => {
    const outside: string[] = [];
    for (const name of ROUTES) outside.push(...(await outsideRequests(name, locale)));
    world.freeOpen = false;
    for (const view of ["opened", "ready", "unconfirmed"] as const) {
      world.view = view;
      outside.push(...(await outsideRequests("match", locale)));
    }
    world.matchFound = false;
    outside.push(...(await outsideRequests("match", locale)));
    expect(outside).toEqual([]);
  });

  it.each(LOCALES)("%s 궁합 그림은 어떤 별명이 와도 바깥에 묻지 않는다", async (locale) => {
    const outside: string[] = [];
    for (const nickname of Object.values(NICKNAMES)) {
      world.nickname = nickname;
      outside.push(...(await outsideRequests("match", locale)));
    }
    expect(outside).toEqual([]);
  });

  it("글꼴 파일을 받지 못해도 200 으로 그림을 내고 바깥에 묻지 않는다", async () => {
    vi.resetModules();
    vi.doMock("node:fs/promises", async (original) => {
      const real = await original<typeof import("node:fs/promises")>();
      const readFile = (path: string, ...rest: []) =>
        String(path).includes("og-fonts") ? Promise.reject(new Error("없는 파일")) : real.readFile(path, ...rest);
      return { ...real, default: { ...real, readFile }, readFile };
    });
    world.nickname = NICKNAMES["흔한 한글"];
    const { ogTitleFonts: titlesWithoutFiles } = await import("../og-fonts");
    expect(await titlesWithoutFiles("ja"), "대역이 걸렸다").toBeNull();
    const outside: string[] = [];
    for (const locale of LOCALES) for (const name of ROUTES) outside.push(...(await outsideRequests(name, locale)));
    // 자기 주소는 요청 문맥이 없어 묻지 않는다.
    expect(outside).toEqual([]);
  });
});

/** 앞 글꼴부터 보아 한 글자 묶음을 통째로 가진 글꼴이 없는 것만 남긴다. */
function missing(texts: readonly string[], fonts: readonly OgFont[]): string[] {
  const covers = fonts.map(({ data }) => fontCodes(data));
  const letters = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(texts.join("\n"))].map(({ segment }) => segment);
  return [...new Set(letters)].filter((letter) => !/^\s+$/.test(letter)).filter((letter) => {
    const codes = [...letter].map((char) => char.codePointAt(0) ?? 0);
    return !covers.find((cover) => cover.has(codes[0]!)) || !codes.every((code) => covers.find((cover) => cover.has(codes[0]!))!.has(code));
  });
}

describe("공유 이미지의 정해진 글", () => {
  it.each(LOCALES)("%s 글자가 우리 글꼴에 모두 있다", async (locale) => {
    const sheet = sheetTexts(locale);
    const newyear = await newyearOgTexts(locale);
    expect(sheet.length).toBeGreaterThan(30);
    expect(newyear.body.length).toBeGreaterThan(100);

    const titleFonts = (await ogTitleFonts(locale)) ?? [];
    expect(missing(sheet, titleFonts), "결과·궁합·그룹").toEqual([]);
    expect(missing(newyear.title, titleFonts), "신년 제목").toEqual([]);
    // 한국어 본문은 본문 표식이 붙은 글꼴로만 그린다.
    const fonts = (await newyearOgFonts(locale)) ?? [];
    expect(missing(newyear.body, locale === "ko" ? fonts.filter(({ lang }) => lang === OG_BODY_LANG) : fonts), "신년 본문").toEqual([]);
    // 본문 글꼴을 받지 못한 날에는 기본 이름을 제목 글꼴로 그린다.
    expect(missing(fallbackTexts(locale), titleFonts), "기본 이름").toEqual([]);
  });
});

describe("그림에 쓰는 이름", () => {
  const nameOf = async (nickname: string | undefined) => (await ogNames([{ nickname, fallback: "초대한 사람" }], "ko")).names[0];

  it.each(["흔한 한글", "영어", "일본어", "일본어 한자", "열두 자", "베트남어", "태국어"] as const)("%s 별명은 그대로 쓴다", async (kind) => {
    expect(await nameOf(NICKNAMES[kind])).toBe(NICKNAMES[kind]);
  });

  it("이모지는 빼고 남은 이름을 쓴다", async () => {
    expect(await nameOf(NICKNAMES["이모지 섞임"])).toBe("지우");
    expect(await nameOf("\u2764\ufe0f 지우 1\ufe0f\u20e3")).toBe("지우 1");
    // 별과 하트는 우리 글꼴에 있다.
    expect(await nameOf("\u2605지우\u2665\ufe0f")).toBe("\u2605지우\u2665");
  });

  it("풀어 쓴 한글은 모아 쓴다", async () => {
    expect(await nameOf(NICKNAMES["풀어 쓴 한글"])).toBe("지우");
  });

  it.each(["드문 한글", "드문 한자", "이모지뿐", "아랍 글자", "합쳐지지 않는 부호"] as const)("%s 별명은 기본 이름으로 바꾼다", async (kind) => {
    expect(await nameOf(NICKNAMES[kind])).toBe("초대한 사람");
  });

  it("별명이 없으면 기본 이름이고 한 사람의 이름을 바꿔도 다른 사람은 그대로다", async () => {
    expect(await nameOf(undefined)).toBe("초대한 사람");
    const people = [
      { nickname: NICKNAMES["드문 한글"], fallback: "초대한 사람" },
      { nickname: NICKNAMES.일본어, fallback: "초대받은 사람" },
    ];
    expect((await ogNames(people, "ko")).names).toEqual(["초대한 사람", NICKNAMES.일본어]);
  });

  it("한글이나 영어뿐이면 1MB 인 일본어 글꼴을 받지 않는다", async () => {
    const { fonts } = await ogNames([{ nickname: NICKNAMES["흔한 한글"], fallback: "초대한 사람" }], "ko");
    expect(fonts.map(({ name }) => name)).toEqual(["Gothic A1", "Hahmlet"]);
  });
});

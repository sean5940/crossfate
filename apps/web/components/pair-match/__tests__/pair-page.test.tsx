// @vitest-environment jsdom
// 두 생일 궁합 쪽이다. 생일이 요청, 저장소, 주소, 분석 이벤트에 실리지 않는지도 여기서 본다. 화면의 「이 브라우저 밖으로 나가지 않아요」 가 기대는 시험이다.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pairCopy } from "@/content/pair-match";
import { I18nProvider } from "@/i18n/client";
import { MATCH_PAGE_LOCALES, type MatchPageLocale } from "@/i18n/match-page-locales";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { loadPairReader } from "@/lib/pair-match/load";
import { pairMatchJsonLd, pairMatchMetadata } from "@/server/seo/match-head";

import { PairPage } from "../PairPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/match",
}));
vi.mock("@/lib/pair-match/load", async (original) => {
  const actual = await original<typeof import("@/lib/pair-match/load")>();
  return { loadPairReader: vi.fn(actual.loadPairReader) };
});

vi.setConfig({ testTimeout: 60_000 });

const COPY = pairCopy("ko").tool;
/** 73점이 나오는 두 생일이다. */
const [MINE, OTHER] = ["19900207", "19911025"];
const NOW = Date.UTC(2026, 11, 25, 3);

const page = (locale: MatchPageLocale = "ko", country = "US") => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    <PairPage locale={locale} minAge={locale === "ko" ? 14 : null} country={country} />
  </I18nProvider>
);
const find = (name: string) => document.querySelector<HTMLInputElement>(`[data-ux-key="ux.pair_match.01.${name}"]`);
const byKey = (name: string): HTMLInputElement => {
  const found = find(name);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};
const type = (name: string, value: string) => fireEvent.change(byKey(name), { target: { value } });
const answered = () => waitFor(() => byKey("answer"));

async function submit() {
  await act(async () => void fireEvent.click(byKey("submit")));
}

/** 앞 시험이 탭 메모리에 남긴 값을 비운다. 새로 고친 것과 같다. */
function reset() {
  if (find("edit") !== null) fireEvent.click(byKey("edit"));
  if (find("times")?.getAttribute("aria-expanded") === "true") fireEvent.click(byKey("times"));
  for (const seat of ["me", "other"]) {
    if (byKey(`${seat}_solar`).getAttribute("aria-pressed") === "false") fireEvent.click(byKey(`${seat}_solar`));
    type(`${seat}_date`, "");
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/match");
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** 정적 자산을 디스크에서 읽어 주고 나간 주소를 적는다. */
function geo(): string[] {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    return new Response(await readFile(join(import.meta.dirname, "../../../public", url), "utf8"));
  });
  return asked;
}

describe("생일은 브라우저를 떠나지 않는다", () => {
  it("넣고 보고 보내는 동안 나간 요청과 저장소와 주소와 분석 이벤트에 생일이 없다", async () => {
    const sent = vi.fn();
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    const layer: unknown[] = [];
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", layer);
    vi.stubGlobal("XMLHttpRequest", class { open = heard("xhr"); send = heard("xhr"); });
    const copied = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    // 진짜 `userAgent` 는 진짜 `navigator` 에서만 읽힌다.
    const fake = Object.create(navigator, { userAgent: { value: navigator.userAgent } }) as Navigator;
    vi.stubGlobal("navigator", Object.assign(fake, { sendBeacon: heard("beacon"), clipboard: { writeText: copied }, share: undefined }));
    const [pushed, replaced] = [vi.spyOn(history, "pushState"), vi.spyOn(history, "replaceState")];

    render(page());
    reset();
    type("me_date", MINE);
    type("other_date", OTHER);
    await submit();
    await answered();
    expect(byKey("answer").textContent).toContain("73점");
    await act(async () => void fireEvent.click(byKey("share")));

    const out = [sent.mock.calls, layer, pushed.mock.calls.map(([, , url]) => url), replaced.mock.calls.map(([, , url]) => url), Object.entries(localStorage), Object.entries(sessionStorage), document.cookie, location.href];
    const said = JSON.stringify(out);
    for (const secret of [/1990\D?0?2\D?0?7/, /1991\D?10\D?25/, /계묘|무진/, /73점/]) expect(said).not.toMatch(secret);

    const message = copied.mock.calls[0]?.[0] ?? "";
    expect(message).toContain("쉬는 날과 돈이 잘 맞고 크게 부딪히는 데는 없대요.");
    expect(message).toContain("https://crossfate.app/match?utm_source=pair_share&utm_medium=share");
    expect(message.replace(/https\S+/, "")).not.toMatch(/\d|계묘|무진/);
  });

  it("칸에 `name` 이 없고 `form` 이 없고 아이디가 겹치지 않는다", () => {
    render(page());
    reset();
    fireEvent.click(byKey("times"));
    const main = document.querySelector("main");
    expect(main?.querySelectorAll("input")).toHaveLength(4);
    expect(main?.querySelectorAll("form, [name]")).toHaveLength(0);
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const input of main?.querySelectorAll("input") ?? []) expect(input.labels?.length).toBe(1);
  });
});

describe("답", () => {
  it("첫 칸을 다 채우면 둘째 칸으로 넘어가고 엔터로 답을 연다", async () => {
    render(page());
    reset();
    cleanup();
    render(page());
    byKey("me_date").focus();
    type("me_date", MINE);
    expect(document.activeElement).toBe(byKey("other_date"));
    expect(byKey("me_date").value).toBe("1990.02.07");
    type("other_date", OTHER);
    await act(async () => void fireEvent.keyDown(byKey("other_date"), { key: "Enter" }));
    await answered();
    expect(document.activeElement?.textContent).toBe("나는 계묘일, 그 사람은 무진일, 궁합 73점");
    expect(byKey("day").textContent).toBe("위 글자는 짝이고 아래 글자는 서먹한 이웃이에요.");
  });

  it("다른 쪽에 다녀오면 답이 그대로 있고 고치기를 누르면 생일이 남아 있다", async () => {
    render(page());
    reset();
    type("me_date", MINE);
    type("other_date", OTHER);
    await submit();
    await answered();
    cleanup();
    render(page());
    expect(byKey("answer").textContent).toContain("73점");
    fireEvent.click(byKey("edit"));
    expect([byKey("me_date").value, byKey("other_date").value].map((date) => date.replaceAll(".", ""))).toEqual([MINE, OTHER]);
  });

  it("다른 사람과도 보기는 내 생일만 남긴다", async () => {
    render(page());
    reset();
    type("me_date", MINE);
    type("other_date", OTHER);
    await submit();
    await answered();
    fireEvent.click(byKey("another"));
    expect(byKey("me_date").value.replaceAll(".", "")).toBe(MINE);
    expect(byKey("other_date").value).toBe("");
    expect(document.activeElement).toBe(byKey("other_date"));
  });

  it("한국어 화면은 여섯 자리로 넣은 두 생일을 네 자리 해로 바꿔 셈한다", async () => {
    render(page());
    reset();
    type("me_date", "900207");
    type("other_date", "911025");
    await submit();
    await answered();
    expect(byKey("births").textContent).toContain("1990.02.07");
    expect(byKey("births").textContent).toContain("1991.10.25");
  });

  it("영어 화면은 여섯 자리를 바꾸지 않고 틀렸다고 알린다", async () => {
    render(page("en"));
    // 영어 화면에는 음력을 고르는 단추가 없다. 앞 시험의 값은 언어가 바뀌면 이어지지 않는다.
    type("me_date", "900207");
    type("other_date", OTHER);
    await submit();
    expect(byKey("me_date_error").textContent).not.toBe("");
    expect(byKey("me_date").value).toBe("900207");
  });

  it("부딪히는 줄은 펼쳐 두고 나머지는 접는다", async () => {
    render(page());
    reset();
    type("me_date", "19860605");
    type("other_date", "19940827");
    await submit();
    await answered();
    const open = ["m1", "m2", "m3", "m4", "m5"].map((id) => byKey(`axis_${id}`).hasAttribute("open"));
    expect(open).toEqual([false, true, true, true, true]);
  });

  it("음력과 윤달을 양력으로 바꿔 셈하고 답 위에 음력이라고 적는다", async () => {
    render(page());
    reset();
    fireEvent.click(byKey("me_lunar"));
    type("me_date", "19900112");
    type("other_date", OTHER);
    await submit();
    await answered();
    expect(byKey("births").textContent).toContain("음력 1990.01.12");
    expect(byKey("answer").textContent).toContain("73점");
  });
});

describe("틀린 입력", () => {
  it.each([
    ["빈 칸", "", COPY.form.errors.shape],
    ["일곱 자리", "1990207", COPY.form.errors.shape],
    ["없는 날", "20010229", COPY.form.errors.noDay],
    ["앞으로 올 날", "20270101", COPY.form.errors.future],
    ["1900년 앞", "18991231", COPY.form.errors.tooEarly],
  ])("%s: 글이 칸에 이어지고 넣은 값이 남는다", async (_, value, message) => {
    render(page());
    reset();
    type("other_date", OTHER);
    type("me_date", value);
    await submit();
    expect(byKey("me_date_error").textContent).toBe(message);
    expect(byKey("me_date").getAttribute("aria-describedby")).toBe(byKey("me_date_error").id);
    expect(byKey("me_date").value.replaceAll(".", "")).toBe(value);
    expect(byKey("other_date").value.replaceAll(".", "")).toBe(OTHER);
    expect(document.activeElement).toBe(byKey("me_date"));
  });

  it("그 사람 칸만 비면 그 칸을 알린다", async () => {
    render(page());
    reset();
    type("me_date", MINE);
    await submit();
    expect(byKey("other_date_error").textContent).toBe(COPY.form.errors.emptyOther);
    expect(find("me_date_error")).toBeNull();
  });

  it("기준 나이 아래면 나이 안내를 보인다", async () => {
    render(page());
    reset();
    type("me_date", "20150101");
    type("other_date", OTHER);
    await submit();
    expect(byKey("me_date_error").textContent).toContain("14");
  });

  it("계산 묶음을 못 받으면 까닭을 알리고 다시 누를 수 있다", async () => {
    render(page());
    reset();
    type("me_date", MINE);
    type("other_date", OTHER);
    vi.mocked(loadPairReader).mockRejectedValueOnce(new Error("끊김"));
    await submit();
    expect(document.querySelector('main [role="status"]')?.textContent).toBe(COPY.form.errors.load);
    expect(byKey("submit").textContent).toBe(COPY.form.retry);
    await submit();
    await answered();
  });
});

describe("태어난 곳", () => {
  const fill = async () => {
    type("me_date", MINE);
    type("other_date", OTHER);
    await submit();
    await answered();
  };

  it("영어는 접속한 나라 한 줄로 시작하고 그 나라에서 가장 큰 도시로 셈하며 나라만 묻는다", async () => {
    const asked = geo();
    render(page("en", "US"));
    expect(byKey("born").textContent).toBe("Born in: United States");
    expect(find("me_country")).toBeNull();
    await fill();
    expect(new Set(asked)).toEqual(new Set(["/geo/base/US.json"]));
    expect(byKey("answer").textContent).not.toMatch(/[가-힣]/);
  });

  it("바꾸기를 누르면 사람마다 나라와 도시를 고르고 되돌리면 처음 나라로 돌아간다", async () => {
    const asked = geo();
    render(page("en", "US"));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    const change = byKey("places");
    fireEvent.click(change);
    await waitFor(() => expect(byKey("other_city").value).toBe("New York City"));
    fireEvent.change(byKey("other_country"), { target: { value: "KR" } });
    await waitFor(() => expect(byKey("other_city").value).toBe("Seoul"));
    expect(byKey("me_city").value).toBe("New York City");
    const labels = [...document.querySelectorAll<HTMLInputElement>("main :is(input, select)")].map(({ labels }) => labels?.length);
    expect(new Set(labels)).toEqual(new Set([1]));
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    await fill();
    expect(asked).toContain("/geo/base/KR.json");
    fireEvent.click(byKey("edit"));
    fireEvent.click(byKey("places"));
    expect(find("other_country")).toBeNull();
    fireEvent.click(byKey("places"));
    await waitFor(() => expect(byKey("other_city").value).toBe("New York City"));
    fireEvent.click(byKey("places"));
  });

  it("도시 목록을 못 받으면 까닭을 알리고 넣은 생일을 지킨다", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));
    render(page("en", "GB"));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    type("me_date", MINE);
    type("other_date", OTHER);
    // 앞 시험이 남긴 나라가 아니라 이 화면의 나라로 셈한다.
    await submit();
    expect(document.querySelector('main [role="status"]')?.textContent).toBe(pairCopy("en").tool.form.errors.load);
    expect(byKey("me_date").value.replaceAll(".", "")).toBe(MINE);
  });

  it("일본어는 시각을 넣은 사람에게만 묻고 도쿄에서 시작한다", async () => {
    const asked = geo();
    render(page("ja", "US"));
    await fill();
    expect(asked).toEqual([]);
    fireEvent.click(byKey("edit"));
    fireEvent.click(byKey("times"));
    expect(find("me_country")).toBeNull();
    type("me_time", "0930");
    expect(byKey("me_country").value).toBe("JP");
    expect(find("other_country")).toBeNull();
    await waitFor(() => expect(byKey("me_city").value).toBe("\u6771\u4eac\u90fd"));
  });

  it("언어를 바꾸면 앞 언어에서 넣은 값을 잇지 않는다", async () => {
    geo();
    render(page("ja"));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    type("me_date", MINE);
    cleanup();
    render(page("en"));
    expect(byKey("me_date").value).toBe("");
  });
});

describe("번체와 태국어 화면", () => {
  /** 두 생일을 넣은 답이다. */
  const read = async (locale: "zh-hant" | "th", country: string, mine: string, theirs: string) => {
    render(page(locale, country));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    type("other_date", theirs);
    type("me_date", mine);
    await submit();
    await answered();
    return { births: byKey("births").textContent, answer: byKey("answer").textContent };
  };

  it.each([
    ["태국어는 불기", "th", "TH", "25330207", "25341025"],
    ["번체는 민국 해", "zh-hant", "TW", "0790207", "0801025"],
  ] as const)("%s로 넣은 두 생일을 서기로 넣은 것과 같게 셈한다", async (_, locale, country, mine, theirs) => {
    geo();
    const own = await read(locale, country, mine, theirs);
    cleanup();
    expect(await read(locale, country, MINE, OTHER)).toEqual(own);
    expect(own.births).toContain("1990.02.07");
    expect(own.births).toContain("1991.10.25");
  });

  it.each([
    ["th", "25330207", "1990.02.07"],
    ["zh-hant", "0790207", "1990.02.07"],
    ["zh-hant", "19900207", "1990.02.07"],
    // 일곱째 글자까지는 민국 80년 12월 1일로도 읽힌다.
    ["zh-hant", "08012010", "2010.01.08"],
    // 날의 첫 글자까지는 1일로도 읽힌다.
    ["ko", "1990/2/15", "1990.02.15"],
  ] as const)("%s 에서 %s 를 다 치면 서기로 보이고 다음 칸으로 넘어간다", (locale, value, shown) => {
    render(page(locale, "TW"));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    type("me_date", "");
    type("other_date", "");
    cleanup();
    render(page(locale, "TW"));
    byKey("me_date").focus();
    for (let end = 1; end < value.length; end += 1) {
      type("me_date", value.slice(0, end));
      expect(document.activeElement, value.slice(0, end)).toBe(byKey("me_date"));
    }
    type("me_date", value);
    expect(document.activeElement).toBe(byKey("other_date"));
    expect(byKey("me_date").value).toBe(shown);
  });

  it("태국어 낱말 사전이 가운데를 끊는 말은 본문 어디서나 한 줄에 붙든다", async () => {
    geo();
    await read("th", "TH", MINE, OTHER);
    const split = /บันทึก|กาอน|นูรี|มารู|แฮโซล/;
    const loose = [...document.querySelectorAll("main p")].flatMap((line) => {
      const rest = line.cloneNode(true) as HTMLElement;
      for (const held of rest.querySelectorAll(".whitespace-nowrap, .sr-only")) held.remove();
      return !line.classList.contains("sr-only") && split.test(rest.textContent ?? "") ? [rest.textContent] : [];
    });
    expect(loose).toEqual([]);
  });

  it("번체는 음력을 태어난 나라의 달력으로 읽고 태국어에는 음력 칸이 없다", async () => {
    geo();
    render(page("zh-hant", "TW"));
    if (find("edit") !== null) fireEvent.click(byKey("edit"));
    fireEvent.click(byKey("me_lunar"));
    // 대만의 1997년 정월 초하루는 2월 7일이고 한국은 2월 8일이다.
    type("me_date", "0860101");
    type("other_date", "19970207");
    await submit();
    await answered();
    expect(byKey("births").textContent).toContain("\u8fb2\u66c61997.01.01");
    // 같은 날이라 99점이고 띠도 같다.
    expect(byKey("answer").textContent).toContain("99\u5206");
    expect(byKey("saju").textContent).toContain("\u5169\u500b\u4eba\u90fd\u5c6c\u725b");
    fireEvent.click(byKey("edit"));
    fireEvent.click(byKey("me_solar"));
    cleanup();
    render(page("th", "TH"));
    expect(find("me_lunar")).toBeNull();
  });

  it.each(["zh-hant", "th"] as const)("%s 본문의 한글은 언어를 단 자리에만 있고 보기 두 쌍의 점수가 한국어와 같다", async (locale) => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(page(locale)), "text/html");
    expect(doc.querySelector(`[data-ux-key="ux.pair_match.01.example_1"]`)?.textContent).toContain("46");
    expect(doc.querySelector(`[data-ux-key="ux.pair_match.01.example_2"]`)?.textContent).toContain("87");
    geo();
    await read(locale, locale === "th" ? "TH" : "TW", MINE, "19850214");
    const main = document.querySelector("main")?.cloneNode(true) as HTMLElement;
    expect(main.querySelectorAll('[lang="ko"]').length).toBeGreaterThan(0);
    for (const code of main.querySelectorAll('script, style, [lang="ko"]')) code.remove();
    expect(main.textContent).not.toMatch(/[가-힣]/);
  });
});

describe("영어와 일본어 화면", () => {
  it.each(["en", "ja"] as const)("%s 본문에 한글이 없고 보기 두 쌍의 점수가 한국어와 같다", (locale) => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(page(locale)), "text/html");
    const main = doc.querySelector("main");
    for (const code of main?.querySelectorAll("script, style") ?? []) code.remove();
    expect(main?.textContent).not.toMatch(/[가-힣]/);
    const score = (name: string) => doc.querySelector(`[data-ux-key="ux.pair_match.01.${name}"]`)?.textContent ?? "";
    expect(score("example_1")).toContain("46");
    expect(score("example_2")).toContain("87");
  });
});

describe("서버가 그리는 글", () => {
  const html = () => new DOMParser().parseFromString(renderToStaticMarkup(page()), "text/html");

  it("보기 두 쌍의 점수와 날이 글과 같고 이어서 볼 곳 다섯 줄이 모두 있다", () => {
    const doc = html();
    const [first, second] = ["example_1", "example_2"].map((name) => doc.querySelector(`[data-ux-key="ux.pair_match.01.${name}"]`)?.textContent ?? "");
    expect(first).toContain("가온은 경진일, 누리는 을유일, 궁합 46점");
    expect(second).toContain("마루는 갑자일, 해솔은 경오일, 궁합 87점");
    const hrefs = ["zodiac", "wonjin", "method", "manse", "guide"].map((name) => doc.querySelector(`[data-ux-key="ux.pair_match.01.to_${name}"]`)?.getAttribute("href"));
    expect(hrefs).toEqual(["/zodiac-match", "/sinsal/wonjinsal", "/method", "/manse", "/guides/compatibility"]);
  });

  it("h1 이 하나고 제목 단계를 건너뛰지 않는다", () => {
    const levels = [...html().querySelectorAll("main :is(h1, h2, h3, h4)")].map(({ tagName }) => Number(tagName[1]));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.forEach((level, index) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1));
  });
});

describe.each(MATCH_PAGE_LOCALES)("%s 머리말", (locale) => {
  it("색인을 막지 않고 자기 주소를 대표로 적고 자주 묻는 것은 구조화 데이터로 내지 않는다", () => {
    const { alternates, robots, openGraph } = pairMatchMetadata(locale);
    expect(robots).toBeUndefined();
    expect(String(alternates?.canonical)).toMatch(/\/match$/);
    expect(JSON.stringify(openGraph)).toContain(locale === "zh-hant" ? "home.jpg" : "pair_match.jpg");
    const types = pairMatchJsonLd(locale).map((block) => (JSON.parse(block) as { "@type": string })["@type"]);
    expect(types).toEqual(["WebPage", "BreadcrumbList"]);
  });
});

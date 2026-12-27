// @vitest-environment jsdom
// 윷놀이 쪽의 화면이다. 그려진 배의 수와 결과 글이 늘 같은지를 가장 먼저 본다.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DaeboreumPage } from "@/components/daeboreum/DaeboreumPage";
import { SangPage } from "@/components/jesa/SangPage";
import { SeollalPage } from "@/components/seollal/SeollalPage";
import { YUT_COPY } from "@/content/yut";
import { I18nProvider } from "@/i18n/client";
import { koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { FLIGHT_MS } from "@/lib/yut/flight";
import { BELLY_UP } from "@/lib/yut/throw";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { yutJsonLd, yutMetadata } from "@/server/seo/yut-head";

import { YutPage } from "../YutPage";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/yut",
}));

vi.setConfig({ testTimeout: 60_000 });

const at = (day: string): Date => new Date(`${day}T12:00:00+09:00`);
const NOW = at("2026-12-29");
const DAYS = ["2026-12-29", "2027-02-07", "2027-02-10", "2027-03-02"];

const wrap = (element: JSX.Element) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {element}
  </I18nProvider>
);
const page = (now = NOW) => wrap(<YutPage locale="ko" now={now} />);
const documentOf = (element: JSX.Element): Document => new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
const byKey = (name: string): HTMLElement => {
  const found = document.querySelector<HTMLElement>(`[data-ux-key="ux.yut.01.${name}"]`);
  if (found === null) throw new Error(`${name} 이 화면에 없다`);
  return found;
};

/** 멍석 위에서 배의 색으로 칠한 가락을 센다. 면의 이름표가 아니라 칠한 색을 본다. */
const paintedBellies = (): number => byKey("mat").querySelectorAll('[data-yut-stick] path[fill="var(--kr-saemosi)"]').length;
const marks = (): number => byKey("mat").querySelectorAll('[stroke="var(--kr-hongwha)"]').length;
const word = (): string | undefined => byKey("result").querySelector("[data-yut-word]")?.textContent ?? undefined;
const moves = (): string | undefined => byKey("result").querySelector("[data-yut-moves]")?.textContent ?? undefined;
const live = (): string => byKey("live").textContent ?? "";
const recent = (): readonly (string | null)[] => [...byKey("recent").querySelectorAll("li")].map((item) => item.textContent);

let bits: readonly number[] = [];
let clock = 0;
let frames: FrameRequestCallback[] = [];
let calm = true;

/** 시계를 돌리며 밀린 그림을 그린다. */
function pass(ms: number): void {
  clock += ms;
  act(() => {
    const due = frames;
    frames = [];
    for (const frame of due) frame?.(clock);
  });
}
const press = () => {
  clock += 1000;
  fireEvent.click(byKey("throw"));
};
const setBits = (up: readonly boolean[]) => (bits = up.map((belly) => (belly ? BELLY_UP - 1 : BELLY_UP)));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/yut");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("KAKAO_JS_KEY", "");
  clock = 0;
  frames = [];
  calm = true;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
    (array as unknown as Uint16Array).set(bits);
    return array;
  });
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => void delete frames[id - 1]);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: calm && query.includes("reduced-motion"), media: query, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const SIXTEEN = Array.from({ length: 16 }, (_, mask) => [0, 1, 2, 3].map((index) => (mask & (1 << index)) !== 0));
const WORDS = ["모", "도", "개", "걸", "윷"];
const MOVES = ["다섯 칸 가고 한 번 더 던져요", "한 칸 가요", "두 칸 가요", "세 칸 가요", "네 칸 가고 한 번 더 던져요"];

describe("그림과 글", () => {
  for (const motion of ["움직임을 끄면", "움직임을 켜면"] as const) {
    it(`${motion} 열여섯 가지 모두 그려진 배의 수가 결과 글과 같다`, () => {
      calm = motion === "움직임을 끄면";
      render(page());
      for (const [round, up] of SIXTEEN.entries()) {
        setBits(up);
        press();
        if (!calm) {
          expect(word(), "떠 있는 동안에는 글이 없다").toBeUndefined();
          pass(FLIGHT_MS / 2);
          expect(word()).toBeUndefined();
          pass(FLIGHT_MS);
        }
        const count = up.filter(Boolean).length;
        const back = count === 1 && up[0] === true;
        expect(paintedBellies(), String(up)).toBe(count);
        expect([word(), moves()], String(up)).toEqual(back ? ["빽도", "한 칸 물러나요"] : [WORDS[count], MOVES[count]]);
        expect(marks(), String(up)).toBe(up[0] ? 1 : 0);
        expect(live(), `${round}`).toContain(` 번째, ${word()}. ${moves()}`);
      }
    });
  }

  it("표의 작은 가락도 글에 적은 수만큼 배다", () => {
    const counts = [...documentOf(page()).querySelectorAll('[data-ux-key="ux.yut.01.score"] tbody tr')].map((row) => [
      row.querySelector("td")?.textContent,
      row.querySelectorAll('path[fill="var(--kr-saemosi)"]').length,
    ]);
    expect(counts).toEqual([["하나", 1], ["둘", 2], ["셋", 3], ["넷", 4], ["없음", 0]]);
  });

  it("빽도를 끄면 가위표와 물러난다는 글이 함께 사라진다", () => {
    render(page());
    setBits([true, false, false, false]);
    press();
    expect([word(), marks(), recent()]).toEqual(["빽도", 1, ["빽도"]]);
    fireEvent.click(screen.getByRole("switch", { name: "빽도" }));
    expect([word(), moves(), marks(), recent()]).toEqual(["도", "한 칸 가요", 0, ["도 1"]]);
    for (const up of SIXTEEN) {
      setBits(up);
      press();
      expect(`${word()} ${moves()} ${live()}`).not.toMatch(/빽도|물러/);
    }
  });
});

describe("누르기", () => {
  it("떠 있을 때 누르면 끝 모습이 되고 0.3초 안에 두 번 누른 것은 한 번이다", () => {
    calm = false;
    render(page());
    setBits([true, true, true, false]);
    press();
    clock += 200;
    fireEvent.click(byKey("throw"));
    expect(word(), "두 번 누른 것은 건너뛰기도 아니다").toBeUndefined();
    clock += 200;
    fireEvent.click(byKey("throw"));
    expect([word(), paintedBellies()]).toEqual(["걸", 3]);
    clock += 100;
    fireEvent.click(byKey("throw"));
    expect(word()).toBe("걸");
    clock += 300;
    fireEvent.click(byKey("mat"));
    expect(word(), "멍석을 눌러도 던져진다").toBeUndefined();
    pass(FLIGHT_MS + 20);
    expect(live()).toContain("두 번째, 걸.");
    expect(frames.filter(Boolean), "멈춘 뒤에 도는 움직임이 없다").toEqual([]);
  });

  it("윷과 모 뒤는 이어 적고 최근 다섯 차례만 남긴다", () => {
    render(page());
    const throwing = (count: number) => {
      setBits([0, 1, 2, 3].map((index) => index >= 4 - count));
      press();
    };
    throwing(0);
    throwing(3);
    expect(byKey("result").querySelector("[data-yut-chain]")?.textContent).toBe("모 5 + 걸 3");
    expect(recent()).toEqual(["모 5 + 걸 3"]);
    throwing(2);
    expect(byKey("result").querySelector("[data-yut-chain]")).toBeNull();
    for (const count of [1, 2, 3, 2]) throwing(count);
    expect(recent()).toEqual(["개 2", "걸 3", "개 2", "도 1", "개 2"]);
    expect(live()).toBe("일곱 번째, 개. 두 칸 가요");
  });

  it("던져도 요청·주소·저장소·쿠키·분석이 없고 보내는 주소에는 utm 두 가지만 있다", async () => {
    const sent = vi.fn();
    const copied = vi.fn();
    render(page());
    const heard = (way: string) => (...args: unknown[]) => void sent(way, JSON.stringify(args));
    vi.stubGlobal("fetch", async (...args: unknown[]) => {
      heard("fetch")(...args);
      return new Response("{}");
    });
    vi.stubGlobal("gtag", heard("gtag"));
    vi.stubGlobal("dataLayer", { push: heard("dataLayer") });
    vi.stubGlobal("navigator", { userAgent: window.navigator.userAgent, maxTouchPoints: 0, sendBeacon: heard("beacon"), clipboard: { writeText: async (text: string) => void copied(text) } });
    vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(heard("xhr") as never);
    vi.spyOn(window.history, "pushState").mockImplementation(heard("pushState"));
    vi.spyOn(window.history, "replaceState").mockImplementation(heard("replaceState"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(heard("storage"));

    setBits([true, true, true, true]);
    press();
    expect(word()).toBe("윷");
    fireEvent.click(byKey("send"));
    await screen.findByText(YUT_COPY.send.copied);
    expect(copied.mock.calls).toEqual([[`${YUT_COPY.send.text}\nhttps://crossfate.app/yut?utm_source=yut_share&utm_medium=share`]]);
    expect(sent.mock.calls).toEqual([]);
    expect(document.cookie).toBe("");
    // 엿듣는 길이 살아 있는지 확인한다.
    await fetch("/check");
    expect(sent).toHaveBeenCalledTimes(1);
  });
});

describe("스크립트가 없어도", () => {
  it("규칙과 표와 윷판이 다 있고 동전으로 던지는 법을 알린다", () => {
    const doc = documentOf(page());
    const text = doc.body.textContent ?? "";
    expect([...doc.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["윷놀이"]);
    for (const line of [...YUT_COPY.rules.items, ...YUT_COPY.board.items, ...YUT_COPY.homes.rows.flat(), ...YUT_COPY.homes.notes, ...YUT_COPY.draw.steps]) expect(text).toContain(line);
    expect(doc.querySelectorAll("[data-field]")).toHaveLength(29);
    expect([...doc.querySelectorAll('[data-ux-key="ux.yut.01.routes"] li')].map((item) => item.textContent?.match(/\d+칸/)?.[0])).toEqual(["11칸", "16칸", "16칸", "20칸"]);
    expect(doc.querySelector("noscript")?.innerHTML).toContain(YUT_COPY.tool.noScript);
  });

  it("id 가 겹치지 않고 제목과 쪽 안 링크가 가리키는 자리가 모두 있다", () => {
    const doc = documentOf(page());
    const ids = [...doc.querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    for (const node of doc.querySelectorAll("main [aria-labelledby]")) expect(doc.getElementById(node.getAttribute("aria-labelledby") ?? "")).not.toBeNull();
    for (const node of doc.querySelectorAll('main a[href^="#"]')) expect(doc.getElementById(node.getAttribute("href")?.slice(1) ?? "")).not.toBeNull();
  });
});

describe("글", () => {
  it("언제 열어도 빈 자리, 금지어, 합쇼체, 연결어미 뒤 쉼표가 없다", () => {
    const { banned, aiTone } = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const problems = new Set<string>();
    for (const day of DAYS) {
      for (const node of documentOf(page(at(day))).querySelectorAll("main h1, main h2, main h3, main p, main a, main label, main li, main button, main th, main td")) {
        const text = node.textContent?.trim() ?? "";
        if (/[{}*]|undefined|null|NaN/.test(text)) problems.add(`빈 자리: ${text}`);
        if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`쉼표: ${text}`);
        if (findFormalEndings(text).length > 0) problems.add(`합쇼체: ${text}`);
        for (const word of [...banned, ...aiTone]) if (text.includes(word)) problems.add(`금지어 ${word}: ${text}`);
      }
    }
    expect([...problems]).toEqual([]);
  });

  it("화면과 검색 글에 게임, 점수, 승패, 내기를 말하지 않는다", () => {
    const { title, description } = yutMetadata("ko");
    const main = documentOf(page()).querySelector("main")?.textContent ?? "";
    for (const text of [main, String(title), String(description), yutJsonLd("ko").join("")]) expect(text).not.toMatch(/게임|점수|이겼|졌어요|승리|패배|(?<!보)내기|벌칙|상금/);
  });
});

describe("검색과 링크", () => {
  it("대표 주소가 있고 구조화 자료는 두 가지다", () => {
    const head = yutMetadata("ko");
    expect(head.robots).toBeUndefined();
    expect(String(head.alternates?.canonical)).toBe("https://crossfate.app/yut");
    expect(head.title).toContain("윷놀이 규칙과 도개걸윷모, 바로 던지는 윷");
    expect(yutJsonLd("ko").map((block) => (JSON.parse(block) as Record<string, unknown>)["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });

  it("다른 언어로 온 방문자를 없는 주소로 보내지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"] as const) expect(koreanOnlyPage("/yut", locale), locale).toBe(true);
  });

  it("때마다 이어지는 쪽이 셋이다", () => {
    const hrefs = (day: string) => [...documentOf(page(at(day))).querySelectorAll('[data-ux-key="ux.yut.01.more"] a')].map((link) => link.getAttribute("href"));
    expect(hrefs("2026-12-29")).toEqual(["/seollal", "/jesa/sang#seol", "/newyear/greetings#seollal"]);
    expect(hrefs("2027-02-10")).toEqual(["/daeboreum", "/jeolgi", "/newyear/ddi"]);
    expect(hrefs("2027-03-02")).toEqual(["/jeolgi", "/lunar", "/calendar/2027"]);
  });

  it("설날과 정월대보름과 제사상 쪽에서 한 번씩 온다", () => {
    for (const element of [<SeollalPage key="s" locale="ko" now={NOW} />, <DaeboreumPage key="d" locale="ko" now={NOW} />, <SangPage key="j" locale="ko" now={NOW} />]) {
      const links = [...documentOf(wrap(element)).querySelectorAll('main a[href="/yut"]')];
      expect(links.map((link) => link.textContent)).toEqual(["윷이 없으면 휴대폰으로 던지기"]);
    }
  });
});

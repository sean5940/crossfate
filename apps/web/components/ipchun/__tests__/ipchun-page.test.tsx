// @vitest-environment jsdom
/** 입춘 쪽의 서버 HTML 과 글귀 고르기다. 한자 글씨가 아직 없는 지금(한 벌)과 다 갖춘 뒤(네 벌)를 함께 본다. */
import { act, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DaeboreumPage } from "@/components/daeboreum/DaeboreumPage";
import { GanjiPage } from "@/components/ganji/GanjiPage";
import { IpchunPage } from "@/components/ipchun/IpchunPage";
import { JeolgiPage } from "@/components/jeolgi/JeolgiPage";
import { SeollalPage } from "@/components/seollal/SeollalPage";
import { MEANING, PAPER, SEND } from "@/content/ipchun/ko";
import { PHRASE_IDS, PHRASES } from "@/content/ipchun/phrases";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { ipchunShareUrl } from "@/lib/ipchun/paths";
import { IPCHUN_GLYPHS, sheetsOf } from "@/lib/ipchun/sheets";
import { ipchunSeo } from "@/server/ipchun/seo";
import { ipchunMetadata } from "@/server/seo/ipchun-head";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jeolgi/ipchun",
}));
vi.setConfig({ testTimeout: 60_000 });
vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");

const kst = (at: string) => new Date(`${at}:00+09:00`);
const NOW = kst("2026-12-26T12:00");
const ALL = PHRASE_IDS.map((id) => PHRASES[id]);
const wrap = (page: ReactElement) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {page}
  </I18nProvider>
);
const doc = (page: ReactElement) => new DOMParser().parseFromString(renderToStaticMarkup(wrap(page)), "text/html");
const part = (root: ParentNode, name: string) => root.querySelector(`[data-ux-key="ux.ipchun.01.${name}"]`);
const textOf = (node: Element | null | undefined) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
const body = (page: Document) => page.querySelector("[data-cf-body]");

describe("한 벌만 있을 때", () => {
  const page = doc(<IpchunPage locale="ko" now={NOW} sheets={[PHRASES.hangul]} />);

  it("답과 종이와 단추가 차례로 있고 고르는 칸이 없다", () => {
    expect(textOf(part(page, "answer"))).toBe("2027년 입춘은 2월 4일 목요일 오전 10시 46분");
    expect(textOf(page.querySelector("[data-state]"))).toBe("40일 남았어요. 설날보다 사흘 먼저 들어요.");
    expect(page.querySelector('[data-sheet="hangul"] img')?.getAttribute("src")).toBe("/ipchun/v1/hangul.svg");
    expect(textOf(part(page, "send"))).toBe(SEND.label);
    expect(part(page, "pdf")?.getAttribute("href")).toBe("/ipchun/v1/ipchun-hangul-a4.pdf");
    expect(part(page, "save")?.getAttribute("href")).toBe("/ipchun/v1/ipchun-hangul-2027.png");
    expect(part(page, "pick")).toBeNull();
    expect(page.querySelector("input[type=radio]")).toBeNull();
  });

  it("한자 네 글귀의 뜻은 글로 모두 있고 고르는 자리 이야기는 없다", () => {
    for (const { sound, hanja, text } of MEANING.items) for (const word of [sound, hanja, text]) expect(textOf(part(page, "meaning"))).toContain(word);
    expect(textOf(page.body)).not.toContain(MEANING.places);
  });

  it("1분 차이로 해와 달만 바뀐다", () => {
    const rows = [...(part(page, "minute")?.querySelectorAll("tbody tr") ?? [])].map((row) => [...row.children].map(textOf));
    expect(rows).toEqual([
      ["해", "병오", "정미"],
      ["달", "신축", "임인"],
      ["날", "갑인", "갑인"],
      ["시", "기사", "기사"],
    ]);
  });

  it("어느 때에도 빈자리가 남지 않고 금지한 말이 없다", () => {
    for (const at of ["2026-12-26T12:00", "2027-02-03T12:00", "2027-02-04T10:45", "2027-02-04T10:46", "2027-02-05T09:00", "2027-11-01T09:00", "2028-12-01T09:00"]) {
      const text = textOf(body(doc(<IpchunPage locale="ko" now={kst(at)} />)));
      expect(text, at).not.toMatch(/[{}]|undefined|NaN/);
      expect(text, at).not.toMatch(/효험|액운|기운|소용없|안 좋|진짜 띠|정해진 법|사기를/);
    }
  });

  it("날짜가 적힌 그림은 그해에만 내놓는다", () => {
    const next = doc(<IpchunPage locale="ko" now={kst("2027-11-01T09:00")} />);
    expect(textOf(part(next, "answer"))).toBe("2028년 입춘은 2월 4일 금요일 오후 4시 31분");
    expect(part(next, "save")).toBeNull();
    expect(part(next, "pdf")).not.toBeNull();
    expect(part(next, "minute")).toBeNull();
  });
});

describe("네 벌이 있을 때", () => {
  let unmount = () => {};
  afterEach(() => {
    unmount();
    window.location.hash = "";
  });
  const open = (hash: string) => {
    window.location.hash = hash;
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    act(() => root.render(wrap(<IpchunPage locale="ko" now={NOW} sheets={ALL} />)));
    unmount = () => {
      act(() => root.unmount());
      host.remove();
    };
    return host;
  };
  const shown = (host: Element) => part(host, "door")?.getAttribute("data-sheet");

  it("글씨가 갖춰지면 저절로 네 벌이 된다", () => {
    const [letter] = Object.values(IPCHUN_GLYPHS);
    if (letter === undefined) throw new Error("윤곽선이 하나도 없다");
    const glyphs = Object.fromEntries(ALL.flatMap(({ columns }) => columns.flatMap(({ chars }) => [...chars].map((char) => [char, letter]))));
    expect(sheetsOf(glyphs).map(({ id }) => id)).toEqual([...PHRASE_IDS]);
  });

  it("처음에는 첫 글귀이고 고르면 종이와 인쇄 파일이 함께 바뀐다", () => {
    const host = open("");
    expect(shown(host)).toBe("daegil");
    expect(host.querySelectorAll("input[type=radio]")).toHaveLength(4);
    act(() => host.querySelectorAll<HTMLInputElement>("input[type=radio]")[2]?.click());
    expect(shown(host)).toBe("bumo");
    expect(part(host, "pdf")?.getAttribute("href")).toBe("/ipchun/v1/ipchun-bumo-a4.pdf");
    expect(window.location.hash).toBe("");
    expect(textOf(host)).toContain(MEANING.places);
  });

  it("받은 주소의 글귀로 열리고 모르는 값이면 첫 글귀다", () => {
    const host = open("#san");
    expect(shown(host)).toBe("san");
    expect(textOf(part(host, "pick"))).toContain(`이 글귀로 열었어요. ${PHRASES.san.meaning}.`);
    unmount();
    const unknown = open("#nothing");
    expect(shown(unknown)).toBe("daegil");
    expect(textOf(part(unknown, "pick"))).not.toContain("이 글귀로 열었어요");
  });

  it("그림을 저장하면 안내가 보이는 데까지 올라온다", () => {
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = scrolled;
    const host = open("");
    const save = part(host, "save");
    save?.addEventListener("click", (event) => event.preventDefault());
    const note = save?.parentElement?.nextElementSibling;
    expect(note?.getAttribute("role")).toBe("status");
    expect(textOf(note)).toBe("");
    act(() => (save as HTMLElement).click());
    expect(textOf(note)).toBe(PAPER.saved);
    expect(scrolled.mock.contexts).toContain(note);
    expect(scrolled).toHaveBeenCalledWith({ block: "nearest" });
  });

  it("보내는 주소에는 표지와 글귀 이름만 있다", () => {
    expect(ipchunShareUrl("https://crossfate.app/jeolgi/ipchun", "san")).toBe("https://crossfate.app/jeolgi/ipchun?utm_source=ipchun_share&utm_medium=share#san");
  });
});

it("검색에 나가는 글에 그해의 날짜와 시각이 있다", () => {
  expect(ipchunSeo(NOW)).toEqual({
    title: "2027년 입춘 날짜와 시간, 입춘대길 입춘첩 인쇄",
    heading: "2027년 입춘 날짜와 입춘첩",
    description: "2027년 입춘은 2월 4일 목요일 오전 10시 46분이에요. 대문에 붙이는 입춘대길 건양다경을 A4로 뽑거나 가족에게 보내요. 글귀의 뜻과 붙이는 법도 적었어요.",
    sentTitle: "입춘대길 건양다경, 2027년 입춘은 2월 4일",
  });
});

it("대화방 카드의 제목만 받은 사람이 읽을 글이다", () => {
  const { title, openGraph } = ipchunMetadata("ko", NOW);
  expect(title).toContain("2027년 입춘 날짜와 시간, 입춘대길 입춘첩 인쇄");
  expect(openGraph?.title).toBe("입춘대길 건양다경, 2027년 입춘은 2월 4일");
});

it("이웃한 쪽들이 입춘 쪽으로 오고 같은 문장을 쓰지 않는다", () => {
  const sentences = (page: Document) => new Set([...(body(page) ?? page.body).querySelectorAll("p, dd, li")].flatMap((node) => textOf(node).split(/(?<=[.?]) /)).filter((text) => text.length >= 12 && text.endsWith(".")));
  const own = sentences(doc(<IpchunPage locale="ko" now={NOW} />));
  expect(own.size).toBeGreaterThan(20);
  for (const page of [<JeolgiPage key="jeolgi" locale="ko" now={NOW} />, <GanjiPage key="ganji" locale="ko" now={NOW} />, <SeollalPage key="seollal" locale="ko" now={NOW} />, <DaeboreumPage key="daeboreum" locale="ko" now={NOW} />]) {
    const other = doc(page);
    expect(other.querySelector('main a[href="/jeolgi/ipchun"], [data-cf-body] a[href="/jeolgi/ipchun"], a[href="/jeolgi/ipchun"]')).not.toBeNull();
    expect([...sentences(other)].filter((text) => own.has(text))).toEqual([]);
  }
});

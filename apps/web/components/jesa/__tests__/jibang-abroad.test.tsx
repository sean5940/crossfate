// @vitest-environment jsdom
// 지방 쓰는 법의 한국 밖 네 판이다. 성을 로마자나 한자로 넣고 본관을 목록에서 골라 본다.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLANS, hangulLine, hanjaLine, JIBANG_KINS } from "@crossfate/engines/jibang";

import { JibangDesk } from "@/components/jesa/JibangDesk";
import { JibangPage } from "@/components/jesa/JibangPage";
import { jibangCopy } from "@/content/jesa/jibang-copy";
import { JESA_SOURCES } from "@/content/jesa/sources";
import { I18nProvider } from "@/i18n/client";
import { JIBANG_LOCALES } from "@/i18n/jesa-locales";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { readAloud, readChar } from "@/lib/jibang/reading";
import { WHO_ROWS } from "@/lib/jibang/who";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jesa/jibang",
}));

const ABROAD = ["en", "ja", "zh-hant", "th"] as const;
/** 김, 김해, 김해김, 김해김씨의 한자다. */
const KIM = "\u91d1";
const GIMHAE = "\u91d1\u6d77";
const GIMHAE_KIM = GIMHAE + KIM;
const GIMHAE_KIM_SSI = `${GIMHAE_KIM}\u6c0f`;
const SURNAME = "Her family name";
const PLACE = "Clan place, if you know it";

const desk = (locale: (typeof ABROAD)[number]) => render(<JibangDesk id="make" className="" pageUrl={`https://crossfate.app/${locale}/jesa/jibang`} copy={jibangCopy(locale).tool} locale={locale} />);
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const paper = async (script: "hangul" | "hanja") => within(await waitFor(() => {
  const found = document.querySelector<HTMLElement>(`[data-script="${script}"]`);
  if (found === null) throw new Error("아직 없다");
  return found;
}));
const rows = () => [...document.querySelectorAll('[data-ux-key="ux.jesa.03.clan"] label:has(input)')].map((label) => label.textContent ?? "");

beforeEach(() => {
  window.print = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("한국 밖 언어의 글", () => {
  it.each(ABROAD)("%s 도구의 칸마다 이름과 뜻이 있고 낭독기가 읽는 이름이 겹치지 않는다", (locale) => {
    const { tool } = jibangCopy(locale);
    const shown = WHO_ROWS.flat().filter((who) => tool.labels[who] !== undefined);
    // 형과 형수만 도구에 없다.
    expect(shown).toHaveLength(WHO_ROWS.flat().length - 2);
    for (const who of shown) expect([tool.names[who], tool.meanings[who]], who).toEqual([expect.stringMatching(/\S/), expect.stringMatching(/\S/)]);
    desk(locale);
    const names = screen.getAllByRole("radio").map((radio) => radio.closest("label")?.textContent);
    expect(new Set(names).size).toBe(shown.length);
  });

  it.each(ABROAD)("%s 의 출처 이름은 모두 주소가 있다", (locale) => {
    const { sourceNames } = jibangCopy(locale).page;
    for (const key of Object.keys(sourceNames)) expect(JESA_SOURCES, key).toHaveProperty(key);
  });

  it.each(ABROAD)("%s 의 글귀마다 읽는 소리가 있고 한글이 섞이지 않는다", (locale) => {
    const { reading } = jibangCopy(locale).tool;
    for (const kin of JIBANG_KINS) {
      for (const line of [hanjaLine(kin, null), hanjaLine(kin, CLANS[0] ?? null), hangulLine(kin)]) expect(readAloud(line, reading, "X"), kin).not.toMatch(/[가-힣]/);
    }
    for (const who of ["maternal_grandfather", "maternal_grandmother"] as const) expect(readAloud(hangulLine(who), reading, null)).not.toMatch(/[가-힣]/);
  });

  it("본관을 고르기 전에는 그 자리를 말로 적는다", () => {
    expect(readAloud(hanjaLine("mother", null), jibangCopy("en").tool.reading, null)).toBe("hyeonbi yuin (clan and family name)-ssi sinwi");
  });

  it("한 글자의 소리는 한글을 못 읽는 판에만 로마자를 붙인다", () => {
    expect(JIBANG_LOCALES.map((locale) => readChar("현", jibangCopy(locale).tool.reading))).toEqual(["현", "현 hyeon", "현", "현 hyeon", "현 hyeon"]);
  });

  it.each(ABROAD)("%s 쪽은 스크립트가 없어도 글귀 열둘과 글자의 뜻을 보이고 한국어 글이 남지 않는다", (locale) => {
    // 이어 볼 쪽은 켜진 언어의 주소만 낸다.
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    render(<I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}><JibangPage locale={locale} /></I18nProvider>);
    expect(document.querySelectorAll("table tbody tr")).toHaveLength(12);
    expect(document.querySelectorAll("dl dt")).toHaveLength(12);
    const main = document.querySelector("main") ?? document.body;
    expect(main.textContent).not.toMatch(/[가-힣](요|다)\.|본관|근거/);
    // 지방 말고 다른 제사 쪽은 한국어에만 있다.
    for (const link of main.querySelectorAll("a")) expect(link.getAttribute("href")).not.toMatch(/\/jesa(\/sang|\/49jae)?$/);
    // 한자 글귀 안에 든 빈칸 말은 그 화면의 언어로 읽힌다.
    const slotLangs = [...main.querySelectorAll("table [lang='ko-Hani'] .border-dashed")].map((slot) => slot.getAttribute("lang"));
    expect(new Set(slotLangs)).toEqual(new Set([{ en: null, ja: null, "zh-hant": "zh-Hant", th: "th" }[locale]]));
    expect(main.querySelector(`a[href="/${locale}/lunar"]`)?.textContent).toContain(jibangCopy(locale).common.toLunar);
  });
});

describe("성을 넣고 본관 고르기", () => {
  it("영어판은 그 성의 본관을 모두 알파벳순으로 보이고 미리 고르지 않는다", async () => {
    desk("en");
    choose("Mother");
    const hanja = await paper("hanja");
    expect(document.querySelectorAll('[data-script="hanja"] [data-gap]')).toHaveLength(1);
    type(SURNAME, "Kim");
    const all = CLANS.filter(({ surname }) => surname === "김").length + 1;
    expect(rows()).toHaveLength(all);
    expect(rows()[0]).toMatch(/^Andong Kim/);
    expect(rows().at(-1)).toBe("I don't know, or it isn't here");
    expect(document.querySelectorAll('[data-ux-key="ux.jesa.03.clan"] input:checked')).toHaveLength(0);

    // 땅 이름은 줄을 위로 올리기만 한다.
    type(PLACE, "Kimhae");
    expect(rows()).toHaveLength(all);
    expect(rows()[0]).toContain("Gimhae Kimalso Kimhae · 김해 김씨");
    expect(hanja.queryAllByRole("button")).toHaveLength(0);
    fireEvent.click(screen.getByRole("radio", { name: /^Gimhae Kim/ }));
    expect(hanja.getByText("hyeonbi yuin Gimhae Kim-ssi sinwi")).toBeTruthy();
    fireEvent.click(hanja.getByRole("button", { name: "Print, Hanja" }));
    expect(document.querySelector("[data-print-area]")?.textContent).toContain("Jibang: Motherhyeonbi yuin Gimhae Kim-ssi sinwi");

    // 성을 고치면 다시 고르게 한다.
    type(SURNAME, "Kang");
    expect(hanja.queryAllByRole("button")).toHaveLength(0);
  });

  it("넣은 철자를 그대로 쓰고 본관이 적으면 땅 이름을 묻지 않는다", async () => {
    desk("en");
    choose("Mother");
    const hanja = await paper("hanja");
    type(SURNAME, "Shim");
    expect(screen.queryByLabelText(PLACE)).toBeNull();
    type(SURNAME, "Rhee");
    fireEvent.click(screen.getByRole("radio", { name: /^Jeonju Rhee/ }));
    expect(hanja.getByText("hyeonbi yuin Jeonju Rhee-ssi sinwi")).toBeTruthy();
  });

  it.each(["zh-hant", "th"] as const)("%s 는 읽는 소리의 성과 「-ssi」 사이에서 줄을 바꾸지 않는다", async (locale) => {
    desk(locale);
    fireEvent.click(document.querySelector('input[value="mother"]') ?? document.body);
    const hanja = await paper("hanja");
    type(jibangCopy(locale).tool.clan.surname, "Kim");
    fireEvent.click(screen.getByRole("radio", { name: /^Gimhae Kim/ }));
    expect(hanja.getByText("Kim-ssi").className).toBe("whitespace-nowrap");
  });

  it("일본어판은 한자로 넣은 성을 찾고 고른 본관을 한자로 읽어 준다", async () => {
    const { tool } = jibangCopy("ja");
    desk("ja");
    choose(tool.labels.mother ?? "");
    const hanja = await paper("hanja");
    type(tool.clan.surname, KIM);
    type(tool.byList?.place ?? "", GIMHAE);
    expect(rows()[0]).toBe(`김해 김씨 ${GIMHAE_KIM}`);
    fireEvent.click(screen.getByRole("radio", { name: /^김해 김씨/ }));
    expect(hanja.getByText(`ヒョンビ ユイン ${GIMHAE_KIM_SSI} シヌィ`)).toBeTruthy();
  });

  it("못 찾은 성은 칸을 떠난 뒤에만 말하고 한글 지방을 권한다", async () => {
    desk("en");
    choose("Mother");
    await paper("hanja");
    type(SURNAME, "Smith");
    expect(screen.queryByText(/We couldn't match that name/)).toBeNull();
    fireEvent.blur(screen.getByLabelText(SURNAME));
    expect(screen.getByText(/We couldn't match that name.*use the Hangul version/)).toBeTruthy();
    type(SURNAME, "Lee");
    fireEvent.click(screen.getByRole("radio", { name: "I don't know, or it isn't here" }));
    expect(screen.getByText("Use the Hangul version. It is complete without a clan.")).toBeTruthy();
    expect(document.querySelectorAll('[data-script="hanja"] [data-gap]')).toHaveLength(1);
  });

  it("넣은 성을 남기는 곳이 없고 다른 분으로 바꾸면 지운다", async () => {
    desk("en");
    choose("Mother");
    await paper("hanja");
    type(SURNAME, "Kim");
    fireEvent.click(screen.getByRole("radio", { name: /^Gimhae Kim/ }));
    const left = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie, decodeURIComponent(location.href), document.title];
    for (const place of left) expect(place).not.toMatch(/Kim|Gimhae|\u91d1/);
    for (const input of screen.getAllByRole("textbox")) expect([input.getAttribute("name"), input.getAttribute("autocomplete")]).toEqual([null, "off"]);
    choose("Both parents");
    expect(screen.getByLabelText<HTMLInputElement>(SURNAME).value).toBe("Kim");
    choose("Your father's side Grandmother");
    expect(screen.getByLabelText<HTMLInputElement>(SURNAME).value).toBe("");
    expect(document.querySelectorAll('[data-script="hanja"] [data-gap]')).toHaveLength(1);
  });

  it("외조부모님은 영어판에서도 한글 종이만 나온다", async () => {
    desk("en");
    choose("Your mother's side Both");
    const hangul = await paper("hangul");
    expect([hangul.getByText("oeharabeoji sinwi"), hangul.getByText("oehalmeoni sinwi")]).toHaveLength(2);
    expect(document.querySelector('[data-script="hanja"]')).toBeNull();
    expect(screen.queryByLabelText(SURNAME)).toBeNull();
  });
});

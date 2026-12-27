// @vitest-environment jsdom
// 지방 만드는 도구를 고르고 넣고 눌러 본다. 덜 채운 지방이 종이로 나가지 않는지가 이 시험의 까닭이다.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { JibangDesk } from "@/components/jesa/JibangDesk";
import { JibangPage } from "@/components/jesa/JibangPage";
import { SeeJibang } from "@/components/jesa/parts";
import { jibangCopy } from "@/content/jesa/jibang-copy";
import { HUSBANDS, WHO_NAMES } from "@/content/jesa/jibang-tool";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { clanKin, JIBANG_WHO, WHO_ROWS } from "@/lib/jibang/who";

const load = vi.hoisted(() => vi.fn());
const loadClans = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/jesa/jibang",
}));
vi.mock("@/lib/jibang/glyphs", async (original) => {
  const real = await original<typeof import("@/lib/jibang/glyphs")>();
  load.mockImplementation(real.loadGlyphs);
  loadClans.mockImplementation(real.loadClanGlyphs);
  return { ...real, loadGlyphs: load, loadClanGlyphs: loadClans };
});

const URL_HERE = "https://crossfate.app/jesa/jibang";
const KO = jibangCopy("ko").tool;
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const printed = () => document.querySelector("[data-print-area]");
const paper = async (script: "hangul" | "hanja") => within(await waitFor(() => {
  const found = document.querySelector<HTMLElement>(`[data-script="${script}"]`);
  if (found === null) throw new Error("아직 없다");
  return found;
}));
const buttons = (scope: ReturnType<typeof within>) => scope.queryAllByRole("button").map((button: HTMLElement) => button.getAttribute("aria-label"));

beforeEach(() => {
  window.print = vi.fn();
  HTMLDialogElement.prototype.showModal = function open(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
  render(<JibangDesk id="make" className="" pageUrl={URL_HERE} copy={KO} />);
});
afterEach(cleanup);

describe("지방 만들기", () => {
  it("처음에는 아무도 고르지 않고 종이도 인쇄할 것도 없다", () => {
    expect(screen.getAllByRole("radio").filter((radio) => (radio as HTMLInputElement).checked)).toEqual([]);
    expect(document.querySelector("[data-script]")).toBeNull();
    expect(printed()).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it("남자분은 묻는 것 없이 두 종이가 나오고 누른 종이만 인쇄한다", async () => {
    choose("아버지");
    const hanja = await paper("hanja");
    expect(hanja.getByText("현고학생부군신위")).toBeTruthy();
    expect(screen.queryByLabelText("성(한글)")).toBeNull();
    expect(printed()?.querySelectorAll("svg[viewBox='0 0 60 220']")).toHaveLength(2);
    fireEvent.click(hanja.getByRole("button", { name: "한자 지방 인쇄" }));
    expect(window.print).toHaveBeenCalledTimes(1);
    expect(printed()?.querySelectorAll("svg[viewBox='0 0 60 220']")).toHaveLength(1);
    expect(printed()?.textContent).toContain("현고학생부군신위");
    expect(printed()?.textContent).not.toContain("아버지신위");
  });

  it("여자분의 한자 종이는 본관을 고르기 전에는 빈 띠이고 보고 쓸 수도 인쇄할 수도 없다", async () => {
    choose("어머니");
    const hanja = await paper("hanja");
    expect(document.querySelectorAll('[data-script="hanja"] [data-gap]')).toHaveLength(1);
    expect(buttons(hanja)).toEqual([]);
    expect(buttons(await paper("hangul"))).toEqual(["한글 지방 보고 쓰기", "한글 지방 인쇄"]);
    // 메뉴로 인쇄해도 한글 종이 한 장만 나간다.
    expect(printed()?.querySelectorAll("svg[viewBox='0 0 60 220']")).toHaveLength(1);
    expect(printed()?.querySelector("[data-gap]")).toBeNull();

    type("본관(한글)", "김해");
    type("성(한글)", "김");
    const candidate = screen.getByRole<HTMLInputElement>("radio", { name: "김해 김씨" });
    expect(candidate.checked).toBe(false);
    expect(buttons(hanja)).toEqual([]);
    fireEvent.click(candidate);
    expect(buttons(hanja)).toEqual(["한자 지방 보고 쓰기", "한자 지방 인쇄"]);
    expect(hanja.getByText("현비유인김해김씨신위")).toBeTruthy();

    // 고친 뒤에는 다시 고르게 한다.
    type("성(한글)", "이");
    expect(buttons(hanja)).toEqual([]);
  });

  it("외조부모님은 한글 종이만 나오고 까닭을 적으며 본관을 묻지 않는다", async () => {
    loadClans.mockClear();
    choose("외조부모님 함께");
    const hangul = await paper("hangul");
    expect([hangul.getByText("외할아버지신위"), hangul.getByText("외할머니신위")]).toHaveLength(2);
    expect(document.querySelector('[data-script="hanja"]')).toBeNull();
    expect(screen.getByText(/외가 어른의 한자 글귀는 두 백과사전에 없고/)).toBeTruthy();
    expect(screen.queryByLabelText("성(한글)")).toBeNull();
    expect(loadClans).not.toHaveBeenCalled();
    fireEvent.click(hangul.getByRole("button", { name: "한글 지방 인쇄" }));
    expect(printed()?.querySelectorAll("svg[viewBox='0 0 60 220']")).toHaveLength(1);
  });

  it("「이 한자가 아니에요」 를 고르면 빈 띠로 남는다", async () => {
    choose("어머니");
    const hanja = await paper("hanja");
    type("본관(한글)", "김해");
    type("성(한글)", "김");
    fireEvent.click(screen.getByRole("radio", { name: "이 한자가 아니에요" }));
    expect(buttons(hanja)).toEqual([]);
    expect(document.querySelectorAll('[data-script="hanja"] [data-gap]')).toHaveLength(1);
  });

  it("한글이 같은 본관이 둘이면 땅 이름과 함께 둘 다 보인다", async () => {
    choose("할머니");
    await paper("hanja");
    type("본관(한글)", "광주");
    type("성(한글)", "이");
    expect(screen.getAllByRole("radio", { name: /^광주 이씨/ }).map((radio) => radio.closest("label")?.textContent)).toEqual([
      "광주 이씨본관이 전라도 광주예요",
      "광주 이씨본관이 경기도 광주예요",
    ]);
  });

  it("한글로 읽는 소리가 같은 후보도 이름이 서로 다르다", async () => {
    choose("어머니");
    await paper("hanja");
    type("본관(한글)", "나주");
    type("성(한글)", "정");
    expect(screen.getAllByRole("radio", { name: /정씨/ }).map((radio) => radio.closest("label")?.textContent)).toEqual(["나주 정씨 \u7f85\u5dde\u912d", "나주 정씨 \u7f85\u5dde\u4e01"]);
  });

  it("다른 분으로 바꾸면 넣은 본관이 남지 않고 부모님으로 바꾸면 어머니의 것이 남는다", async () => {
    choose("어머니");
    await paper("hanja");
    type("본관(한글)", "김해");
    choose("부모님 함께");
    expect(screen.getByLabelText<HTMLInputElement>("본관(한글)").value).toBe("김해");
    choose("할머니");
    expect(screen.getByLabelText<HTMLInputElement>("본관(한글)").value).toBe("");
  });

  it("표에 없는 본관과 잘못 넣은 칸을 말로 알려 준다", async () => {
    choose("어머니");
    await paper("hanja");
    type("본관(한글)", "없는곳");
    type("성(한글)", "김");
    expect(screen.getByText(/이 본관의 한자는 저희 표에 없어요/)).toBeTruthy();
    type("본관(한글)", "김해김씨");
    expect(screen.getByText("본관만 넣어 주세요. 예: 김해")).toBeTruthy();
    type("본관(한글)", "Kimhae");
    expect(screen.getByText(/한글로 넣어 주세요/)).toBeTruthy();
  });

  it("보고 쓰기는 글자를 하나씩 넘기고 끝에서 멈춘다", async () => {
    choose("아버지");
    fireEvent.click((await paper("hanja")).getByRole("button", { name: "한자 지방 보고 쓰기" }));
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText(/1 \/ 8 · 현/)).toBeTruthy();
    for (let step = 0; step < 7; step += 1) fireEvent.click(dialog.getByRole("button", { name: "다음 글자" }));
    expect(dialog.getByText(/8 \/ 8 · 위/)).toBeTruthy();
    expect(dialog.getByRole<HTMLButtonElement>("button", { name: "다음 글자" }).disabled).toBe(true);
    fireEvent.click(dialog.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("넣은 성과 본관을 저장소와 쿠키와 주소와 문서 제목에 남기지 않는다", async () => {
    choose("어머니");
    await paper("hanja");
    type("본관(한글)", "김해");
    type("성(한글)", "김");
    fireEvent.click(screen.getByRole("radio", { name: "김해 김씨" }));
    const left = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie, decodeURIComponent(location.href), document.title];
    for (const place of left) expect(place).not.toMatch(/김해|\u91d1\u6d77/);
    expect(document.querySelector("form")).toBeNull();
    for (const input of screen.getAllByRole("textbox")) expect([input.getAttribute("name"), input.getAttribute("autocomplete")]).toEqual([null, "off"]);
    for (const node of document.querySelectorAll("[data-ux-key]")) expect(node.getAttribute("data-ux-key")).toMatch(/^[a-z0-9._]+$/);
  });

  it("글자를 받지 못하면 종이 대신 다시 받는 단추를 보인다", async () => {
    load.mockRejectedValueOnce(new Error("끊김"));
    choose("아버지");
    expect(document.querySelector("[data-script]")).toBeNull();
    fireEvent.click(await screen.findByRole("button", { name: "글자 다시 불러오기" }));
    expect((await paper("hanja")).getByText("현고학생부군신위")).toBeTruthy();
  });

  it("본관 글자는 여자분을 고른 때만 한 번에 모두 받고 본관을 넣어도 더 받지 않는다", async () => {
    loadClans.mockClear();
    choose("아버지");
    await paper("hanja");
    expect(loadClans).not.toHaveBeenCalled();
    choose("어머니");
    await paper("hanja");
    type("본관(한글)", "김해");
    type("성(한글)", "김");
    fireEvent.click(screen.getByRole("radio", { name: "김해 김씨" }));
    choose("할머니");
    expect(loadClans.mock.calls).toEqual([[]]);
  });

  it("본관 글자만 받지 못해도 다시 받을 수 있다", async () => {
    loadClans.mockRejectedValueOnce(new Error("끊김"));
    choose("어머니");
    fireEvent.click(await screen.findByRole("button", { name: "글자 다시 불러오기" }));
    expect(await paper("hanja")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "글자 다시 불러오기" })).toBeNull();
  });
});

describe("앱 안 브라우저", () => {
  it("카카오톡에서는 인쇄 단추 대신 브라우저로 여는 길을 보이고 넣은 값은 주소에 싣지 않는다", async () => {
    cleanup();
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Linux; Android 14) KAKAOTALK 11.0");
    render(<JibangDesk id="make" className="" pageUrl={URL_HERE} copy={KO} />);
    choose("아버지");
    expect(buttons(await paper("hanja"))).toEqual(["한자 지방 보고 쓰기"]);
    expect(screen.getByRole("link", { name: "브라우저로 열기" }).getAttribute("href")).toBe(`kakaotalk://web/openExternal?url=${encodeURIComponent(URL_HERE)}`);
    vi.restoreAllMocks();
  });
});

describe("고르는 칸과 글", () => {
  it("고를 수 있는 분이 모두 칸에 한 번씩 있고 여자분마다 헷갈릴 쪽의 이름이 있다", () => {
    expect(WHO_ROWS.flat().sort()).toEqual(Object.keys(JIBANG_WHO).sort());
    expect(new Set(Object.values(WHO_NAMES)).size).toBe(WHO_ROWS.flat().length);
    for (const who of WHO_ROWS.flat()) if (clanKin(who) !== null) expect(HUSBANDS[clanKin(who)!], who).toBeTruthy();
  });

  it("글귀 표와 글에 남의 본관이 든 완성 글귀가 없다", () => {
    cleanup();
    render(<I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}><JibangPage locale="ko" /></I18nProvider>);
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/유인[가-힣]{2,4}씨신위|○|\u6d77\u91d1\u6c0f/);
    expect(document.querySelectorAll("table tbody tr")).toHaveLength(14);
    expect(text).not.toMatch(/장인신위|현빙|전통 규격|접어서/);
  });

  it("제사상과 제사 순서에서 오는 링크에 아무 값도 싣지 않는다", () => {
    cleanup();
    render(<SeeJibang page="order" locale="ko" className="" />);
    expect(screen.getByRole("link", { name: "지방 쓰는 법과 글귀 보기" }).getAttribute("href")).toBe("/jesa/jibang");
  });
});

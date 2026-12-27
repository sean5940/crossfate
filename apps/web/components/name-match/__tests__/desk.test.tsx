// @vitest-environment jsdom
/** 네 상태의 화면과 이름이 밖으로 나가지 않는지 본다. */
import { act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { nameMatchCopy } from "@/content/name-match";
import { SENT_ATTR } from "@/lib/name-match/link";

import { NameMatchDesk } from "../NameMatchDesk";
import { NameMatchPage } from "../NameMatchPage";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), usePathname: () => "/name-match", useRouter: () => ({ push: () => undefined, prefetch: () => undefined }) }));
vi.setConfig({ testTimeout: 60_000 });

const PAGE = "https://crossfate.app/name-match";
const copy = nameMatchCopy("ko");
const share = vi.fn<(data: ShareData) => Promise<void>>();
const written = vi.fn<(text: string) => Promise<void>>();
let host: HTMLElement;
let root: Root | undefined;

const desk = () => <NameMatchDesk locale="ko" copy={copy} pageUrl={PAGE} path="/name-match" birthHref="/birth" example={["이몽룡", "성춘향"]} />;
const by = (key: string): HTMLElement | null => host.querySelector(`[data-ux-key="ux.name_match.01.${key}"]`);
const text = () => host.textContent ?? "";
const filled = () => [...host.querySelectorAll("a, button")].filter((one) => one.className.includes("bg-(--kr-hongwha)"));

async function open(hash = "") {
  window.location.hash = hash;
  root = createRoot(host);
  await act(async () => root?.render(desk()));
}

async function write(key: "mine" | "yours", value: string) {
  const input = by(key) as HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

const press = (key: string) => act(async () => by(key)!.click());

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  share.mockReset().mockResolvedValue(undefined);
  written.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "share", { configurable: true, value: share });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: written } });
  host = document.createElement("div");
  document.body.append(host);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  window.location.hash = "";
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("서버가 그린 쪽", () => {
  it("스크립트 없이 보기 판과 설명 글이 다 있고 이름이 주소로 나갈 길이 없다", () => {
    const html = renderToString(<NameMatchPage locale="ko" />);
    const page = new DOMParser().parseFromString(html, "text/html");
    expect(page.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toBe("이몽룡 먼저 54퍼센트, 성춘향 먼저 63퍼센트");
    for (const heading of [copy.guide.how.title, copy.guide.why.title, copy.guide.chart.title, copy.guide.faq.title, copy.ways.title, copy.guide.more.title]) {
      expect([...page.querySelectorAll("h2")].map((one) => one.textContent)).toContain(heading);
    }
    for (const { q, a } of copy.guide.faq.items) expect(page.body.textContent).toContain(q + a);
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.querySelectorAll("form")).toHaveLength(0);
    const inputs = [...page.querySelectorAll("input")];
    expect(inputs).toHaveLength(2);
    for (const input of inputs) {
      expect(input.hasAttribute("name")).toBe(false);
      expect(input.getAttribute("autocomplete")).toBe("off");
      expect(input.getAttribute("spellcheck")).toBe("false");
    }
  });

  it("받은 화면을 그린 뒤에 표시를 떼고 서버가 그린 판과 어긋나지 않는다", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    window.location.hash = "#7.5.8";
    host.innerHTML = `<div ${SENT_ATTR}=""><div id="app">${renderToString(desk())}</div></div>`;
    await act(async () => {
      root = hydrateRoot(host.querySelector("#app")!, desk());
    });
    expect(text()).toContain(copy.desk.sentTitle);
    expect(host.querySelector(`[${SENT_ATTR}]`)).toBeNull();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe("두 이름을 넣으면", () => {
  it("판과 문장과 답 넷이 나오고 채운 단추는 하나다", async () => {
    await open();
    expect(filled().map((one) => one.textContent)).toEqual([copy.desk.go]);
    await write("mine", "김하늘");
    await write("yours", " 박 도윤 ");
    await press("go");
    expect(host.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toBe("김하늘 먼저 76퍼센트, 박도윤 먼저 29퍼센트");
    expect(text()).toContain("76%. 공책 귀퉁이를 접어 두게 돼요.");
    expect(by("ways")?.textContent).toMatch(/76%지금 점수29%.*46%66%/);
    expect(filled().map((one) => one.textContent)).toEqual([copy.result.send]);
    expect(document.activeElement?.getAttribute("role")).toBe("group");
    for (const word of ["김하늘", "박도윤"]) {
      const holders = [...host.querySelectorAll("*")].filter((one) => one.children.length === 0 && one.textContent?.includes(word));
      expect(holders.length).toBeGreaterThan(0);
      for (const one of holders) expect(one.closest('[translate="no"]'), one.outerHTML).not.toBeNull();
      expect([...host.querySelectorAll("*")].flatMap((one) => [...one.attributes]).filter(({ name, value }) => name.startsWith("data-") && value.includes(word))).toEqual([]);
    }
  });

  it("차례를 바꾸면 판과 문장이 바뀌고 보내는 획수는 그대로 내 이름이다", async () => {
    await open();
    await write("mine", "김하늘");
    await write("yours", "박도윤");
    await press("go");
    await press("send");
    await press("swap");
    expect(host.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toBe("박도윤 먼저 29퍼센트, 김하늘 먼저 76퍼센트");
    expect(text()).toContain("별명으로 한 번 더 써 보게 돼요.");
    expect(by("ways")?.textContent).toContain("29%지금 점수");
    await press("send");
    const [before, after] = share.mock.calls.map(([data]) => data);
    expect(after).toEqual(before);
    expect(after?.url).toBe(`${PAGE}?utm_source=name_share&utm_medium=share#7.5.8`);
    expect(JSON.stringify(after)).not.toMatch(/김하늘|박도윤|76|29/);
  });

  it("고치기를 누르면 넣은 이름이 남아 있다", async () => {
    await open();
    await write("mine", "하늘");
    await write("yours", "윤");
    await press("go");
    await press("edit");
    expect([by("mine"), by("yours")].map((one) => (one as HTMLInputElement).value)).toEqual(["하늘", "윤"]);
  });

  it("셀 수 없는 글은 그 칸에 까닭을 적고 포커스를 옮긴다", async () => {
    await open();
    const { empty, letters, long, short } = copy.desk.faults;
    for (const [a, b, fault, seat] of [
      ["", "", empty, "mine"],
      ["김하늘", "", empty, "yours"],
      ["ㄱ", "윤", letters, "mine"],
      ["김하늘", "Emma", letters, "yours"],
      ["김1", "윤", letters, "mine"],
      ["가나다라마바사", "윤", long, "mine"],
      ["준", "윤", short, "mine"],
    ] as const) {
      await write("mine", a);
      await write("yours", b);
      await press("go");
      expect(by("hint")?.textContent, `${a}/${b}`).toBe(fault);
      expect(document.activeElement).toBe(by(seat));
      expect(by(seat)?.getAttribute("aria-invalid")).toBe("true");
    }
  });

  it("한글을 조합하는 중의 엔터는 넘어가지 않는다", async () => {
    await open();
    await write("mine", "김하늘");
    await write("yours", "박도윤");
    const enter = (more: KeyboardEventInit) => act(async () => void by("yours")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, ...more })));
    await enter({ isComposing: true });
    await enter({ keyCode: 229 });
    expect(by("go")).not.toBeNull();
    await enter({});
    expect(by("go")).toBeNull();
  });

  it("공유 창이 없으면 글과 주소를 복사하고 이름을 바꾸기 전까지 복사했다고 알린다", async () => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    await open();
    await write("mine", "김하늘");
    await press("blank");
    expect(written).toHaveBeenCalledWith(`${copy.result.shareText}\n${PAGE}?utm_source=name_share&utm_medium=share#7.5.8`);
    expect(text()).toContain(copy.result.copied);
    await write("mine", "박도윤");
    expect(text(), "이름을 바꾸면 앞 이름의 안내를 내린다").not.toContain(copy.result.copied);
  });
});

describe("해외 화면", () => {
  const abroad = async (locale: "en" | "ja" | "zh-hant" | "th", hash = "") => {
    window.location.hash = hash;
    root = createRoot(host);
    const page = <NameMatchDesk locale={locale} copy={nameMatchCopy(locale)} pageUrl={`https://crossfate.app/${locale}/name-match`} path={`/${locale}/name-match`} birthHref="/birth" example={["이몽룡", "성춘향"]} />;
    await act(async () => root?.render(page));
    await act(async () => void (await vi.dynamicImportSettled()));
  };
  const board = () => host.querySelector(`svg[role="img"]`)?.getAttribute("aria-label");

  it("고른 한글로 풀고 점수를 본 뒤에는 후보를 내밀지 않는다", async () => {
    await abroad("en");
    await write("mine", "Sarah");
    await write("yours", "Noah");
    expect([...by("mine_hangul")!.querySelectorAll("button")].map((one) => [one.textContent, one.getAttribute("aria-pressed")])).toEqual([["세라", "true"], ["사라", "false"]]);
    expect(by("yours_hangul")?.textContent).toBe("노아");
    await act(async () => by("mine_hangul")!.querySelectorAll("button")[1]!.click());
    await press("go");
    expect(board()).toBe("Sarah first, 91 percent. Noah first, 57 percent");
    expect(text()).toContain("Sarah 사라 × Noah 노아");
    expect(text()).toContain("4 + 4 = 8");
    expect(by("mine_hangul")).toBeNull();
    await press("send");
    expect(share.mock.calls[0]?.[0].url).toBe("https://crossfate.app/en/name-match?utm_source=name_share&utm_medium=share#4.7");
    expect(JSON.stringify(share.mock.calls)).not.toMatch(/Sarah|Noah|사라|노아/);
    await press("edit");
    expect(by("mine_hangul")!.querySelector("[aria-pressed=true]")?.textContent).toBe("사라");
    await write("mine", "Hannah");
    expect(by("mine_hangul")!.querySelector("[aria-pressed=true]")?.textContent).toBe("해나");
  });

  it("목록에 없는 이름은 소리대로 적었다고 밝힌다", async () => {
    await abroad("en");
    await write("mine", "Marlow");
    expect(text()).toContain(nameMatchCopy("en").desk.abroad!.sounded);
    await write("mine", "Emma");
    expect(text()).not.toContain(nameMatchCopy("en").desk.abroad!.sounded);
  });

  it("한국 이름으로 읽은 후보를 고르면 그렇게 밝힌다", async () => {
    await abroad("en");
    const { korean } = nameMatchCopy("en").desk.abroad!;
    await write("mine", "Kim");
    expect(by("mine_hangul")!.querySelector("[aria-pressed=true]")?.textContent).toBe("김");
    expect(text()).toContain(korean);
    await act(async () => by("mine_hangul")!.querySelectorAll("button")[1]!.click());
    expect(text()).not.toContain(korean);
    await write("mine", "Minji Kim");
    expect(by("mine_hangul")?.textContent).toBe("김민지");
    expect(text()).toContain(korean);
  });

  it("일본어 화면도 겹치는 이름은 고르게 하고 한국 이름이면 밝힌다", async () => {
    await abroad("ja");
    await write("mine", "ジョングク");
    expect(by("mine_hangul")!.querySelector("[aria-pressed=true]")?.textContent).toBe("정국");
    expect(text()).toContain(nameMatchCopy("ja").desk.abroad!.korean);
  });

  it("일본어 화면은 한자를 넣으면 읽는 소리를 묻는다", async () => {
    await abroad("ja");
    await write("mine", "\u592a\u90ce");
    expect(text()).toContain(nameMatchCopy("ja").desk.faults.letters);
    await write("mine", "さくら");
    await write("yours", "はると");
    await press("go");
    expect(text()).toContain("さくら 사쿠라 × はると 하루토");
  });

  it("번체 화면은 한자를 한국 한자음으로 읽었다고 밝히고 소리가 둘이면 고르게 한다", async () => {
    await abroad("zh-hant");
    const { hanja, sounded } = nameMatchCopy("zh-hant").desk.abroad!;
    await write("mine", "\u9673\u6021\u541b");
    await write("yours", "\u6797\u5fd7\u660e");
    expect([by("mine_hangul")?.textContent, by("yours_hangul")?.textContent]).toEqual(["진이군", "임지명"]);
    expect(text()).toContain(hanja);
    expect(text()).not.toContain(sounded);
    await press("go");
    expect(board()).toBe("\u9673\u6021\u541b\u5728\u524d\u662f\u767e\u5206\u4e4b40\uff0c\u6797\u5fd7\u660e\u5728\u524d\u662f\u767e\u5206\u4e4b2");
    await press("edit");
    await write("mine", "\u9e97\u541b");
    expect([...by("mine_hangul")!.querySelectorAll("button")].map((one) => one.textContent)).toEqual(["여군", "려군"]);
  });

  it("번체 화면은 받은 획수를 모점으로 잇는다", async () => {
    await abroad("zh-hant", "#7.5.8");
    expect(board()).toContain("7\u30015\u30018");
  });

  it("태국어 화면은 별명을 풀고 두 별명이 한 글자씩이면 본명을 권한다", async () => {
    await abroad("th");
    await write("mine", "ฝน");
    await write("yours", "ต้น");
    await press("go");
    expect(text()).toContain(nameMatchCopy("th").desk.faults.short);
    await write("yours", "กอล์ฟ");
    await press("go");
    expect(text()).toContain("ฝน 폰 × กอล์ฟ 골프");
    expect(board()).toContain("เริ่มที่ ฝน ได้ 74 เปอร์เซ็นต์");
  });

  it.each(["zh-hant", "th"] as const)("%s 쪽의 한글에 한국어라고 달고 한국 판의 글꼴을 쓴다", (locale) => {
    const page = new DOMParser().parseFromString(renderToString(<NameMatchPage locale={locale} />), "text/html");
    expect(page.querySelector("[data-cf-body]")?.className).toContain("name-match-hangul");
    const walker = page.createTreeWalker(page.querySelector("[data-cf-body]")!, NodeFilter.SHOW_TEXT);
    // 판의 숫자를 읽어 주는 표는 다섯 언어가 같은 부품이라 언어를 달지 않는다.
    const bare: string[] = [];
    while (walker.nextNode()) {
      const { parentElement, textContent } = walker.currentNode;
      if (parentElement!.tagName !== "SCRIPT" && /[\u3131-\u318e\uac00-\ud7a3]/.test(textContent!) && parentElement!.closest('[lang="ko"], svg, table') === null) bare.push(textContent!);
    }
    expect(bare).toEqual([]);
  });

  it("일본어 판과 표의 이름은 한 덩어리이고 칸보다 길면 가운뎃점 뒤에서 먼저 나뉜다", async () => {
    await abroad("ja");
    const [mongryong] = nameMatchCopy("ja").desk.exampleNames;
    const heads = [...host.querySelectorAll('[class*="line-clamp"], [data-ux-key="ux.name_match.01.ways"] th')].filter((one) => one.textContent === `${mongryong}\u304c\u5148`);
    expect(heads).toHaveLength(2);
    for (const head of heads) {
      const [name, first] = [...head.children];
      expect([name!.textContent, first!.textContent]).toEqual([mongryong, "\u304c\u5148"]);
      expect([...name!.children].map((one) => one.textContent)).toEqual([mongryong!.slice(0, 2), mongryong!.slice(2)]);
      for (const one of [name!, first!, ...name!.children]) expect(one.className).toBe("inline-block max-w-full");
    }
  });

  it("자음표의 머리 칸은 영어만 넓다", () => {
    const width = (locale: "ko" | "en" | "ja" | "zh-hant" | "th") => {
      const page = new DOMParser().parseFromString(renderToString(<NameMatchPage locale={locale} />), "text/html");
      return [...page.querySelectorAll('[data-ux-key="ux.name_match.01.chart"] thead th:first-child')].map((one) => /w-\[\d+px\]/.exec(one.className)?.[0]);
    };
    expect(width("en")).toEqual(["w-[80px]", "w-[80px]"]);
    for (const locale of ["ko", "ja", "zh-hant", "th"] as const) expect(width(locale), locale).toEqual(["w-[52px]", "w-[52px]"]);
  });

  it("빈 칸을 받은 채 언어를 바꾸면 획수를 이어 붙인다", async () => {
    await abroad("en", "#7.5.8");
    const nav = document.createElement("nav");
    nav.dataset["languageLinks"] = "";
    nav.innerHTML = `<a href="/ja/name-match">ja</a>`;
    nav.addEventListener("click", (event) => event.preventDefault());
    document.body.append(nav);
    const link = nav.querySelector("a")!;
    link.click();
    expect(link.getAttribute("href")).toMatch(/\/ja\/name-match#7\.5\.8$/);
    nav.remove();
  });
});

describe("빈 칸을 받으면", () => {
  it("내 이름만 묻고 답장 글과 내 빈 칸을 보낸다", async () => {
    await open("#7.5.8");
    expect(by("yours")).toBeNull();
    expect(host.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toContain("7, 5, 8");
    expect(filled().map((one) => one.textContent)).toEqual([copy.desk.go]);
    expect(by("restart")?.getAttribute("href")).toBe("/name-match");
    await write("mine", "박도윤");
    await press("go");
    expect(host.querySelector('svg[role="img"]')?.getAttribute("aria-label")).toBe("보낸 사람 먼저 76퍼센트, 박도윤 먼저 29퍼센트");
    expect(by("ways")).toBeNull();
    expect(by("strokes")?.textContent).not.toContain("7 =");
    expect(filled().map((one) => one.textContent)).toEqual([copy.result.sendBack]);
    await press("reply");
    expect(written).toHaveBeenCalledWith("이름 궁합 76% 나왔어요. 순서를 바꾸면 29%예요.");
    await press("send");
    expect(share.mock.calls[0]?.[0].url).toMatch(/#8\.5\.6$/);
  });

  it("새로 하기로 표시가 사라지면 두 칸이 열린다", async () => {
    await open("#7.5.8");
    await act(async () => {
      window.location.hash = "";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(by("yours")).not.toBeNull();
  });
});

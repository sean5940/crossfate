// @vitest-environment jsdom
// 32가지 유형 목록의 줄 수·순서·주소와 줄 안 내용을 본다(TASK-2).
import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TypeIndexList } from "@/components/type-pages/TypeIndexList";

const TITLE_KEY = "ux.type_intro_pages_32.02.page_title";
const LIST_KEY = "ux.type_intro_pages_32.02.type_list";
const LINK_KEY = "ux.type_intro_pages_32.02.type_link";
const NAME_KEY = "ux.type_intro_pages_32.02.type_name";

function renderList(): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<TypeIndexList locale="ko" />);
  return root;
}

function typeLinks(root: HTMLElement): HTMLAnchorElement[] {
  return [...root.querySelectorAll<HTMLAnchorElement>(`[data-ux-key="${LIST_KEY}"] [data-ux-key="${LINK_KEY}"]`)];
}

const KO_NAMES = typeNames("ko");

describe("유형 목록 허브", () => {
  it("목록을 그리면 허브 제목이 맨 위 제목 하나로 나온다", () => {
    const titles = renderList().querySelectorAll(`[data-ux-key="${TITLE_KEY}"]`);
    expect(titles).toHaveLength(1);
    expect(titles[0]!.tagName).toBe("H1");
    expect(titles[0]!.textContent).toBe("사주·별자리·수비학·태국 점성술로 본 32가지 유형");
  });

  it("목록을 그리면 유형 링크 32개가 유형 키 순서대로 각 한국어 유형 페이지를 가리킨다", () => {
    const hrefs = typeLinks(renderList()).map((a) => a.getAttribute("href"));
    // 주소는 등록표 함수를 거치지 않고 이름에서 바로 만든다. 공백은 하이픈으로 바꾸고 인코딩한다.
    const expected = TYPE_KEYS.map((key) => `/type/${encodeURIComponent(KO_NAMES[key]!.name.replace(/\s+/g, "-"))}`);
    expect(hrefs).toHaveLength(32);
    expect(hrefs).toEqual(expected);
    expect(new Set(hrefs).size).toBe(32);
  });

  it("줄마다 그 유형의 이름과 비어 있지 않은 한 줄 소개가 이름 뒤에 나온다", () => {
    const links = typeLinks(renderList());
    expect(links).toHaveLength(32);
    links.forEach((link, index) => {
      const type = KO_NAMES[TYPE_KEYS[index]!]!;
      const names = link.querySelectorAll(`[data-ux-key="${NAME_KEY}"]`);
      expect(names).toHaveLength(1);
      expect(names[0]!.textContent).toBe(type.name);
      expect(type.blurb.length).toBeGreaterThan(0);
      expect(names[0]!.nextElementSibling?.textContent).toBe(type.blurb);
    });
  });

  it("줄 끝 꺾쇠는 화면 읽기에서 빠지고 목록 안에 버튼이 없다", () => {
    const root = renderList();
    for (const link of typeLinks(root)) {
      expect(link.querySelectorAll("svg")).toHaveLength(1);
      expect(link.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    }
    const list = root.querySelector(`[data-ux-key="${LIST_KEY}"]`)!;
    expect(list.querySelectorAll("button")).toHaveLength(0);
  });

  it("줄마다 서로 다른 유형 그림이 있고 이름과 겹쳐 읽히지 않는다", () => {
    const images = typeLinks(renderList()).map((link) => link.querySelector("img"));
    expect(new Set(images.map((image) => image?.getAttribute("src"))).size).toBe(images.length);
    expect(images.every((image) => image?.getAttribute("alt") === "")).toBe(true);
  });
});

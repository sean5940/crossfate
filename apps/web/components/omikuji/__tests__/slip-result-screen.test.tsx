// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import Loading from "@/app/[locale]/santong/result/[day]/[n]/loading";
import type { OmikujiSlipResultView } from "@/server/omikuji/result-view";

import { OMIKUJI_HEAD_COPY_KO } from "../copy";
import { OmikujiResultNotFound } from "../OmikujiResultNotFound";
import { OmikujiSlipResult } from "../OmikujiSlipResult";

const NEW_ITEMS = ["wish", "business", "love", "waiting", "study", "travel", "move", "lost", "gossip", "health"] as const;
const OLD_ITEMS = ["wish", "waiting", "lost", "travel", "business", "study", "love", "health"] as const;

function itemsOf(names: readonly string[]): OmikujiSlipResultView["items"] {
  return names.map((item) => ({
    item,
    label: `${item} 이름`,
    line: `${item} 글`,
    uxKey: `ux.epic_20261220.02.item_${item}`,
  })) as unknown as OmikujiSlipResultView["items"];
}

function viewOf(over: Partial<OmikujiSlipResultView> = {}): OmikujiSlipResultView {
  return {
    grade: "daikichi",
    stickNo: 17,
    stickLine: "산가지 17번",
    gradeName: "대길",
    gradeHanja: "\u5927\u5409",
    art: { src: "/omikuji/art/daikichi-1.svg", alt: "옛 그림" },
    poem: ["첫 줄", "둘째 줄", "셋째 줄"],
    items: itemsOf(NEW_ITEMS),
    kstDay: "2026-12-19",
    drawIndex: 1,
    remainingToday: 2,
    shareId: "abc",
    isPast: false,
    ...over,
  } as OmikujiSlipResultView;
}

const show = (view: OmikujiSlipResultView) =>
  render(<OmikujiSlipResult view={view} shareUrl="https://crossfate.app/ko/santong" sajuHref="/ko#birth" redrawHref="/ko/santong" />).container;

const at = (root: Element, key: string) => {
  const found = root.querySelector(`[data-ux-key="${key}"]`);
  expect(found, key).not.toBeNull();
  return found!;
};

afterEach(cleanup);

describe("뽑기 결과 화면", () => {
  it("번호 줄, 그림, 등급, 시조, 항목, 본편, 저장, 다시 뽑기 차례로 놓는다", () => {
    const root = show(viewOf());
    const keys = [
      "ux.epic_20261220.02.stick_line",
      "ux.epic_20261119_i2.02.result_art",
      "ux.epic_20261119_i2.02.grade_name",
      "ux.epic_20261220.02.grade_hanja",
      "ux.omikuji_draw_i3.02.sijo_chojang",
      "ux.omikuji_draw_i3.02.sijo_jungjang",
      "ux.omikuji_draw_i3.02.sijo_jongjang",
      "ux.epic_20261220.02.item_list",
      "ux.epic_20261119_i2.02.main_path",
      "ux.epic_20261119_i2.02.save_image",
      "ux.omikuji_draw_i3.02.share_box",
      "ux.epic_20261119_i2.02.redraw",
    ];
    const nodes = keys.map((key) => at(root, key));
    for (let i = 1; i < nodes.length; i += 1) {
      const order = nodes[i - 1]!.compareDocumentPosition(nodes[i]!);
      expect(order & Node.DOCUMENT_POSITION_FOLLOWING, `${keys[i - 1]} → ${keys[i]}`).toBeTruthy();
    }
  });

  it("등급 그림은 등급에서 고르고 대체 텍스트는 등급 이름으로 시작한다", () => {
    const image = at(show(viewOf({ grade: "kyo", gradeName: "흉" })), "ux.epic_20261119_i2.02.result_art").querySelector("img")!;
    expect(image.getAttribute("src")).toBe("/omikuji/grade/kyo.svg");
    expect(image.getAttribute("alt")).toMatch(/^흉 그림: /);
  });

  it("채운 버튼은 본편 버튼 하나다", () => {
    const filled = [...show(viewOf()).querySelectorAll("a, button")].filter((el) => el.className.includes("bg-(--kr-hongwha)"));
    expect(filled.map((el) => el.getAttribute("data-ux-key"))).toEqual(["ux.epic_20261119_i2.02.main_path"]);
  });

  it("새 결과는 열 항목 머리와 몇 번째 뽑기를 적는다", () => {
    show(viewOf());
    expect(screen.getByRole("heading", { name: "열 항목 풀이" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "시조 한 수" })).toBeTruthy();
    expect(screen.getByText("오늘 첫 번째 뽑기")).toBeTruthy();
  });

  it("첫 문구 판 기록은 여덟 항목이고 뽑은 날짜를 적는다", () => {
    const root = show(viewOf({ items: itemsOf(OLD_ITEMS) }));
    expect(screen.getByRole("heading", { name: "여덟 항목 풀이" })).toBeTruthy();
    expect(screen.getByText("12월 19일에 뽑은 결과")).toBeTruthy();
    expect(screen.queryByText("오늘 첫 번째 뽑기")).toBeNull();
    expect(root.querySelectorAll("dt")).toHaveLength(8);
  });

  it("남은 뽑기가 없으면 다시 뽑기 자리에 다음 뽑기 안내를 둔다", () => {
    const root = show(viewOf({ remainingToday: 0, drawIndex: 3 }));
    expect(root.querySelector('[data-ux-key="ux.epic_20261119_i2.02.redraw"]')).toBeNull();
    expect(screen.getByText("다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.")).toBeTruthy();
  });

  it("지난 날짜 결과에는 오늘 뽑으러 가는 링크만 둔다", () => {
    const root = show(viewOf({ isPast: true, remainingToday: 0 }));
    expect(at(root, "ux.omikuji_draw_i4.02.redraw_past").getAttribute("href")).toBe("/ko/santong");
    expect(screen.queryByText("다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.")).toBeNull();
  });
});

describe("결과를 기다리는 화면", () => {
  it("기다림 문구를 화면 읽기 도구에 읽히고 그림은 두지 않는다", () => {
    const { container } = render(<Loading />);
    expect(screen.getByRole("status").textContent).toBe("결과를 여는 중이에요");
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelectorAll('[class*="--kr-skeleton"]').length).toBeGreaterThan(3);
  });

  it("머리줄에 돌아가기와 제목은 두고 언어 고르기는 두지 않는다", () => {
    const { container } = render(<Loading />);
    const chrome = container.querySelector("[data-frame-chrome]")!;
    expect(chrome.querySelector("a")?.getAttribute("aria-label")).toBe(OMIKUJI_HEAD_COPY_KO.resultBack);
    expect(chrome.textContent).toContain(OMIKUJI_HEAD_COPY_KO.resultTitle);
    expect(container.querySelector("[data-language-links]")).toBeNull();
  });
});

describe("결과를 열지 못한 화면", () => {
  it("실패 안내와 남은 횟수, 채운 다시 열기와 테두리 돌아가기를 둔다", () => {
    const { container } = render(<OmikujiResultNotFound drawHref="/ko/santong" />);
    expect(screen.getByRole("alert").textContent).toContain("결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.");
    expect(screen.getByText("오늘 남은 뽑기 횟수는 그대로예요.")).toBeTruthy();
    expect(at(container, "ux.epic_20261220_i2.02.open_retry").className).toContain("bg-(--kr-hongwha)");
    const back = at(container, "ux.epic_20261220_i2.02.back_to_draw");
    expect(back.className).not.toContain("bg-(--kr-hongwha)");
    expect(back.getAttribute("href")).toBe("/ko/santong");
  });
});

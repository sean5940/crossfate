// @vitest-environment jsdom

/**
 * 뽑기 결과 본문이 무엇을 그리고 본편 길을 누르면 어디로 가는지 본다.
 * 붓글씨 글꼴은 Next 빌드 때만 풀리므로 이름만 돌려주는 대역으로 바꾼다.
 * 이동은 링크를 따라간 주소로 센다.
 * 분석 이벤트를 보냈는지는 시험하지 않는다(test-conventions 「쓰지 않는 것」).
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import type { OmikujiGrade } from "@/server/omikuji/grades";
import type { OmikujiResultView } from "@/server/omikuji/result-view";
import { recordLinkMoves } from "@/test-support/link-moves";

import { OMIKUJI_RESULT_COPY_KO, formatPastRoundLine } from "../copy";
import { OmikujiDrawTracker } from "../OmikujiDrawTracker";
import { OmikujiResult } from "../OmikujiResult";
import { OmikujiResultActions } from "../OmikujiResultActions";
import { OmikujiSajuCta } from "../OmikujiSajuCta";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));

/** 이 에픽(epic-20261119-i2) 레지스트리로 옮긴 요소다. 지난 날짜 뽑기 링크는 i4, 시조 줄은 i3 Key 그대로다. */
const REGISTRY_KEYS = ["grade_name", "result_art", "ink_art", "reading", "today_task", "save_image", "redraw", "main_path"];
const KEY = (element: string) =>
  REGISTRY_KEYS.includes(element)
    ? `ux.epic_20261119_i2.02.${element}`
    : `ux.omikuji_draw_i${element === "redraw_past" ? 4 : 3}.02.${element}`;
/** 본편 안내 문단의 Key 다. 앞 레지스트리 목록에 들지 않는 이번 증분(i3) Key 다. */
const GUIDE_KEY = "ux.epic_20261119_i3.02.main_path_guide";
const DRAW_PATH = "/santong";
const BIRTH_PATH = "/birth";

const GRADE_NAMES: Readonly<Record<OmikujiGrade, string>> = {
  daeun: "대운",
  jungun: "중운",
  soun: "소운",
  botong: "보통",
  sohyung: "소흉",
  junghyung: "중흉",
  daehyung: "대흉",
};
const GRADES = Object.keys(GRADE_NAMES) as OmikujiGrade[];

const moved = vi.fn();
let stopMoves: () => void;

beforeEach(() => {
  stopMoves = recordLinkMoves(moved);
});

afterEach(() => {
  cleanup();
  stopMoves();
  vi.clearAllMocks();
});

/** 그 단계의 뽑을 수 있는 첫 글로 지은 결과 값이다. `burned` 칸은 다른 task 가 지우므로 짓지 않는다. */
function viewOf(grade: OmikujiGrade, overrides: Partial<Omit<OmikujiResultView, "burned">> = {}): OmikujiResultView {
  const verse = OMIKUJI_VERSES_KO[grade].find((candidate) => candidate.retired !== true);
  if (verse === undefined) throw new Error(`${grade} 단계에 뽑을 수 있는 글이 없다`);
  const view = {
    kstDay: "2026-12-01",
    drawIndex: 1,
    grade,
    gradeName: GRADE_NAMES[grade],
    verse,
    inkSrc: `/omikuji/ink/${grade}.webp`,
    inkAlt: OMIKUJI_RESULT_COPY_KO.inkAlt[grade],
    remainingToday: 2,
    shareId: "k7Qm2xPa9c",
    isPast: false,
    ...overrides,
  } satisfies Omit<OmikujiResultView, "burned">;
  return view as OmikujiResultView;
}

function renderResult(view: OmikujiResultView) {
  return render(
    <OmikujiResult view={view} shareUrl="https://crossfate.example/santong/s/k7Qm2xPa9c" sajuHref={BIRTH_PATH} redrawHref={DRAW_PATH} />,
  );
}

function byKey(root: ParentNode, element: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${KEY(element)}"]`)];
}

describe("결과 본문 구성", () => {
  it.each(GRADES)("%s 결과를 그리면 단계 이름·화선지 판·풀이·오늘 해 볼 일이 한 번씩 나온다", (grade) => {
    const view = viewOf(grade);
    const { container } = renderResult(view);

    const names = byKey(container, "grade_name");
    expect(names).toHaveLength(1);
    expect(names[0]?.tagName).toBe("H1");
    expect(names[0]?.textContent).toBe(GRADE_NAMES[grade]);

    const arts = byKey(container, "result_art");
    expect(arts).toHaveLength(1);
    const art = arts[0] as Element;
    const inks = byKey(art, "ink_art");
    expect(inks).toHaveLength(1);
    expect(inks[0]?.tagName).toBe("IMG");
    expect(inks[0]?.getAttribute("alt")).toBe(OMIKUJI_RESULT_COPY_KO.inkAlt[grade]);
    const lines = ["sijo_chojang", "sijo_jungjang", "sijo_jongjang"].map((name) => byKey(art, name));
    for (const line of lines) expect(line).toHaveLength(1);
    expect(lines.map((line) => line[0]?.textContent)).toEqual([view.verse.chojang, view.verse.jungjang, view.verse.jongjang]);
    const [first, second, third] = lines.map((line) => line[0] as Element);
    expect((first as Element).compareDocumentPosition(second as Element) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    expect((second as Element).compareDocumentPosition(third as Element) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    const seals = art.querySelectorAll('[aria-hidden="true"]');
    expect(seals).toHaveLength(1);
    expect(seals[0]?.textContent).toBe(GRADE_NAMES[grade]);

    expect(byKey(container, "reading").map((node) => node.textContent)).toEqual([view.verse.reading]);
    expect(byKey(container, "today_task").map((node) => node.textContent)).toEqual([`오늘 해 볼 일: ${view.verse.todo}`]);
  });

  it.each([
    [1, "오늘 첫 번째 뽑기"],
    [2, "오늘 두 번째 뽑기"],
    [3, "오늘 세 번째 뽑기"],
  ] as const)("%i회차 결과를 그리면 회차 줄이 「%s」 다", (drawIndex, line) => {
    const { container } = renderResult(viewOf("daeun", { drawIndex }));

    expect(container.querySelector("p")?.textContent).toBe(line);
  });

  it("그림은 2:1 틀 안의 img 하나이고 틀 안에 글이 없다", () => {
    const { container } = renderResult(viewOf("jungun"));

    const ink = byKey(container, "ink_art")[0] as Element;
    const frame = ink.parentElement as Element;
    expect(frame.className).toContain("aspect-[2/1]");
    expect(frame.className).toContain("w-full");
    expect(frame.textContent).toBe("");
    expect(container.querySelectorAll(".border-dashed")).toHaveLength(0);
  });
});

describe("먹선 그림의 바탕", () => {
  it("수묵화 칸은 어두운 판에서 밝은 바탕을 깐다", () => {
    const { container } = renderResult(viewOf("daehyung"));
    const art = container.querySelector(`[data-ux-key="${KEY("ink_art")}"]`);
    expect(art?.classList.contains("dark:bg-(--kr-mosi)")).toBe(true);
  });
});

describe("지난 날짜 결과", () => {
  it.each([
    [1, "2026년 12월 1일 첫 번째 뽑기"],
    [2, "2026년 12월 1일 두 번째 뽑기"],
    [3, "2026년 12월 1일 세 번째 뽑기"],
  ] as const)("%i회차면 회차 줄이 뽑은 날짜를 달고 「%s」 다", (drawIndex, line) => {
    const { container } = renderResult(viewOf("daeun", { drawIndex, isPast: true }));

    expect(container.querySelector("p")?.textContent).toBe(line);
  });

  it.each([0, 1, 2])("남은 횟수가 %i 여도 다시 뽑기 대신 숫자 없는 뽑기 링크 하나가 뽑기 화면으로 간다", (remainingToday) => {
    const { container } = renderResult(viewOf("daeun", { remainingToday, isPast: true }));

    expect(byKey(container, "redraw")).toHaveLength(0);
    const links = byKey(container, "redraw_past");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toBe(OMIKUJI_RESULT_COPY_KO.redrawPast);
    expect(links[0]?.getAttribute("href")).toBe(DRAW_PATH);
    expect(container.textContent).not.toContain("다시 뽑기");
  });

  it("월과 일이 두 자리여도 날짜를 그대로 쓴다", () => {
    expect(formatPastRoundLine("2026-11-26", 1)).toBe("2026년 11월 26일 첫 번째 뽑기");
    expect(formatPastRoundLine("2027-01-05", 3)).toBe("2027년 1월 5일 세 번째 뽑기");
  });
});

describe("다시 뽑기", () => {
  it.each([1, 2])("오늘 %i번 남았으면 그 횟수를 적은 다시 뽑기가 뽑기 화면으로 간다", (remainingToday) => {
    const { container } = renderResult(viewOf("daeun", { remainingToday }));

    const redraws = byKey(container, "redraw");
    expect(redraws).toHaveLength(1);
    expect(redraws[0]?.textContent).toBe(`다시 뽑기(오늘 ${remainingToday}번 남음)`);
    expect(redraws[0]?.getAttribute("href")).toBe(DRAW_PATH);
  });

  it("오늘 뽑기를 다 썼으면 다시 뽑기가 없다", () => {
    const { container } = renderResult(viewOf("daeun", { remainingToday: 0 }));

    expect(byKey(container, "redraw")).toHaveLength(0);
  });
});

describe("흉 결과", () => {
  it.each(["sohyung", "junghyung", "daehyung"] as const)(
    "%s 결과를 그리면 불태우기·가격·결제 글이 없고 링크는 뽑기 화면 하나뿐이다",
    (grade) => {
      const { container } = renderResult(viewOf(grade));

      const text = container.textContent ?? "";
      for (const term of ["불태우기", "결제", "구매"]) expect(text).not.toContain(term);
      expect(text).not.toMatch(/\d[\d,]*\s*원/);
      const hrefs = [...container.querySelectorAll("a[href]")].map((anchor) => anchor.getAttribute("href"));
      expect(hrefs).toEqual([DRAW_PATH]);
    },
  );
});

describe("본편 길", () => {
  it.each(["sohyung", "junghyung", "daehyung"] as const)("%s 결과를 그리면 본편 길·본편 안내 문단·그 위 구분선이 없다", (grade) => {
    const { container } = renderResult(viewOf(grade));

    expect(byKey(container, "main_path")).toHaveLength(0);
    expect(container.querySelectorAll(`[data-ux-key="${GUIDE_KEY}"]`)).toHaveLength(0);
    expect(container.textContent).not.toContain(OMIKUJI_RESULT_COPY_KO.sajuLead);
    expect(container.querySelectorAll(".border-t")).toHaveLength(0);
  });

  it.each(["daeun", "jungun", "soun", "botong"] as const)("%s 결과를 그리면 구분선 아래 본편 안내 문단과 본편 길이 하나씩 나온다", (grade) => {
    const { container } = renderResult(viewOf(grade));

    const lines = container.querySelectorAll(".border-t");
    expect(lines).toHaveLength(1);
    const line = lines[0] as Element;
    expect(byKey(line, "main_path").map((node) => node.textContent)).toEqual(["생년월일로 교차운세 보기"]);
    expect([...line.querySelectorAll("p")].map((node) => node.textContent)).toEqual([OMIKUJI_RESULT_COPY_KO.sajuLead]);
    const guides = [...container.querySelectorAll(`[data-ux-key="${GUIDE_KEY}"]`)];
    expect(guides.map((node) => node.textContent)).toEqual([OMIKUJI_RESULT_COPY_KO.sajuLead]);
    expect(byKey(container, "main_path")).toHaveLength(1);
  });

  it("본편 길을 그냥 누르면 브라우저 이동을 막고 생년월일 입력으로 한 번 이동한다", () => {
    const { container } = renderResult(viewOf("jungun"));

    const notPrevented = fireEvent.click(byKey(container, "main_path")[0] as Element);

    expect(notPrevented).toBe(false);
    expect(moved.mock.calls).toEqual([[BIRTH_PATH]]);
  });

  it("본편 길을 Ctrl 을 누른 채 누르면 직접 이동하지 않고 브라우저 기본 동작에 맡긴다", () => {
    const { container } = renderResult(viewOf("jungun"));

    const notPrevented = fireEvent.click(byKey(container, "main_path")[0] as Element, { ctrlKey: true });

    expect(notPrevented).toBe(true);
    expect(moved).not.toHaveBeenCalled();
  });
});

const CLIENT_COMPONENTS: readonly unknown[] = [OmikujiResultActions, OmikujiSajuCta, OmikujiDrawTracker];

function clientElements(node: ReactNode, out: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node) clientElements(child as ReactNode, out);
    return out;
  }
  if (!isValidElement(node)) return out;
  if (CLIENT_COMPONENTS.includes(node.type)) out.push(node);
  clientElements((node.props as { children?: ReactNode }).children, out);
  return out;
}

/** 값 안 어디든(객체·배열 속까지) 함수가 있으면 그 경로를 모두 돌려준다. */
function functionPaths(value: unknown, path = "props"): string[] {
  if (typeof value === "function") return [path];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, inner]) => functionPaths(inner, `${path}.${key}`));
}

describe("클라이언트 경계", () => {
  it("결과 본문이 클라이언트 컴포넌트 셋에 넘기는 props 에 함수가 하나도 없다", () => {
    expect(functionPaths({ copy: OMIKUJI_RESULT_COPY_KO })).toContain("props.copy.ordinal");

    const tree = OmikujiResult({
      view: viewOf("daeun"),
      shareUrl: "https://crossfate.example/santong/s/k7Qm2xPa9c",
      sajuHref: BIRTH_PATH,
      redrawHref: DRAW_PATH,
    });
    const elements = clientElements(tree);

    expect(elements.map((element) => element.type)).toEqual([OmikujiDrawTracker, OmikujiResultActions, OmikujiSajuCta]);
    expect(elements.flatMap((element) => functionPaths(element.props))).toEqual([]);
  });

  it("흉 결과 본문은 본편 길 없이 클라이언트 컴포넌트 둘만 두고 그 props 에 함수가 없다", () => {
    const tree = OmikujiResult({
      view: viewOf("junghyung"),
      shareUrl: "https://crossfate.example/santong/s/k7Qm2xPa9c",
      sajuHref: BIRTH_PATH,
      redrawHref: DRAW_PATH,
    });
    const elements = clientElements(tree);

    expect(elements.map((element) => element.type)).toEqual([OmikujiDrawTracker, OmikujiResultActions]);
    expect(elements.flatMap((element) => functionPaths(element.props))).toEqual([]);
  });
});

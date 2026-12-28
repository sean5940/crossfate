import { describe, expect, it } from "vitest";

import { getGuideArticles } from "../guide-source";
import type { GuideArticle, GuideBlock } from "../guide-types";
import { validateGuideArticles } from "../guide-validate";

function article(overrides: Partial<GuideArticle> = {}): GuideArticle {
  return {
    slug: "sample-guide",
    lang: "ko",
    title: "태어난 시각을 모르면 무엇을 읽을 수 있나요?",
    summary: "시각을 모를 때 읽을 수 있는 것을 적었다.",
    shortAnswer: "해와 달과 날은 읽을 수 있다.",
    targetQuery: "태어난 시각을 모르면 무엇을 읽을 수 있나요",
    datePublished: "2026-11-02",
    dateModified: "2026-11-09",
    body: [
      { kind: "heading", text: "시각을 모를 때" },
      { kind: "paragraph", text: "해와 달과 날은 그대로 읽는다." },
    ],
    ...overrides,
  };
}

const COMPARE_ROW = { system: "사주", basedOn: "생년월일", looksAt: "기질" };

describe("글 출처 검사", () => {
  it("guide articles are valid", () => {
    expect(validateGuideArticles(getGuideArticles())).toEqual([]);
  });

  it("규칙을 모두 지킨 글은 문제가 없다", () => {
    const withCompare = article({
      body: [{ kind: "paragraph", text: "본문" }, { kind: "compare", rows: [COMPARE_ROW] }],
    });
    const other = { ...withCompare, slug: "other-guide", title: `다른 글 ${withCompare.title}`, summary: "다른 요약" };
    expect(validateGuideArticles([article(), other])).toEqual([]);
  });

  it("달력에 없는 날짜가 발행일이면 그 글의 문제로 알린다", () => {
    expect(validateGuideArticles([article({ datePublished: "2026-02-30" })])).toEqual([
      "ko/sample-guide: datePublished 가 실제 날짜의 YYYY-MM-DD 가 아님",
    ]);
  });

  it("수정일이 발행일보다 하루 앞서면 문제로 알리고 같은 날이면 통과한다", () => {
    expect(validateGuideArticles([article({ datePublished: "2026-11-09", dateModified: "2026-11-08" })])).toEqual([
      "ko/sample-guide: dateModified 가 datePublished 보다 앞섬",
    ]);
    expect(validateGuideArticles([article({ datePublished: "2026-11-09", dateModified: "2026-11-09" })])).toEqual([]);
  });

  it("같은 언어에 같은 slug 가 두 번 있으면 두 번째 글을 문제로 알린다", () => {
    const second = article({ title: "다른 제목 태어난 시각을 모르면 무엇을 읽을 수 있나요", summary: "다른 요약" });
    expect(validateGuideArticles([article(), second])).toEqual(["ko/sample-guide: 같은 언어에 같은 slug 가 두 번 있음"]);
  });

  it("언어가 다르면 같은 slug 와 같은 title 이어도 문제가 아니다", () => {
    const en = article({ lang: "en" });
    expect(validateGuideArticles([article(), en])).toEqual([]);
  });

  it("같은 언어의 다른 글과 title 이나 summary 가 같으면 문제로 알린다", () => {
    const twin = article({ slug: "twin-guide" });
    expect(validateGuideArticles([article(), twin])).toEqual([
      "ko/twin-guide: 같은 언어의 다른 글과 title 이 같음",
      "ko/twin-guide: 같은 언어의 다른 글과 summary 가 같음",
    ]);
  });

  it("title 이 targetQuery 를 담지 않으면 문제로 알린다", () => {
    expect(validateGuideArticles([article({ targetQuery: "전혀 다른 질문" })])).toEqual([
      "ko/sample-guide: title 이 targetQuery 를 담지 않음",
    ]);
  });

  it("공백뿐인 shortAnswer 는 빈 칸으로 보고 문제로 알린다", () => {
    expect(validateGuideArticles([article({ shortAnswer: "  " })])).toEqual(["ko/sample-guide: shortAnswer 가 비어 있음"]);
  });

  it("문단이 없는 본문은 문제로 알린다", () => {
    expect(validateGuideArticles([article({ body: [{ kind: "heading", text: "제목만" }] })])).toEqual([
      "ko/sample-guide: 본문에 문단이 없음",
    ]);
  });

  it("compare 블록이 둘이거나 행에 빈 칸이 있으면 문제로 알린다", () => {
    const two = article({
      body: [
        { kind: "paragraph", text: "본문" },
        { kind: "compare", rows: [COMPARE_ROW] },
        { kind: "compare", rows: [{ ...COMPARE_ROW, looksAt: "" }] },
      ],
    });
    expect(validateGuideArticles([two])).toEqual([
      "ko/sample-guide: compare 행에 빈 칸이 있음",
      "ko/sample-guide: compare 블록이 두 개 이상임",
    ]);
  });

  /** 문단 하나 뒤에 블록을 붙인 글의 문제를 낸다. */
  const problemsWith = (...blocks: GuideBlock[]) =>
    validateGuideArticles([article({ body: [{ kind: "paragraph", text: "본문" }, ...blocks] })]).map((line) => line.replace("ko/sample-guide: ", ""));
  const table = (head: string[], ...rows: string[][]): GuideBlock => ({ kind: "table", caption: "표 제목", head, rows });
  const sources: GuideBlock = { kind: "sources", items: [{ text: "자료", href: "https://example.com/a" }, { text: "종이책" }] };

  it("칸이 맞는 표와 링크와 맨 끝의 자료 목록은 통과한다", () => {
    expect(problemsWith(table(["가", "나"], ["1", "2"]), { kind: "link", to: "method", text: "계산 방법" }, sources)).toEqual([]);
    expect(problemsWith(table(["가", "나", "다", "라"], ["1", "2", "3", "4"]))).toEqual([]);
  });

  it("표의 칸 수가 머리와 다르거나 빈 칸이 있으면 문제로 알린다", () => {
    expect(problemsWith(table(["가", "나"], ["1", "2"], ["1"], ["1", "2", "3"]))).toEqual([
      "table 2번째 줄의 칸 수가 머리와 다름(1 / 2)",
      "table 3번째 줄의 칸 수가 머리와 다름(3 / 2)",
    ]);
    expect(problemsWith(table(["가", "나"], ["1", " "]))).toEqual(["table 에 빈 칸이 있음"]);
    expect(problemsWith(table(["가", ""], ["1", "2"]))).toEqual(["table 에 빈 칸이 있음"]);
  });

  it("표의 열이 넷을 넘거나 줄이나 제목이 없으면 문제로 알린다", () => {
    expect(problemsWith(table(["가", "나", "다", "라", "마"], ["1", "2", "3", "4", "5"]))).toEqual(["table 열이 4개를 넘음"]);
    expect(problemsWith(table(["가", "나"]))).toEqual(["table 에 줄이 없음"]);
    expect(problemsWith({ kind: "table", caption: " ", head: ["가", "나"], rows: [["1", "2"]] })).toEqual(["table 제목이 비어 있음"]);
  });

  it("자료 목록이 둘이거나 맨 끝이 아니거나 주소가 이상하면 문제로 알린다", () => {
    expect(problemsWith(sources, { kind: "paragraph", text: "뒤 문단" })).toEqual(["sources 블록이 본문의 맨 끝이 아님"]);
    expect(problemsWith(sources, sources)).toEqual(["sources 블록이 두 개 이상임", "sources 블록이 본문의 맨 끝이 아님"]);
    expect(problemsWith({ kind: "sources", items: [] })).toEqual(["sources 에 자료가 없음"]);
    expect(problemsWith({ kind: "sources", items: [{ text: "" }, { text: "자료", href: "/lunar" }] })).toEqual([
      "sources 에 이름이 빈 자료가 있음",
      "sources 주소가 http 주소가 아님(/lunar)",
    ]);
  });

  it("링크의 빈 칸과 번역 자료에 잘못 적은 종류 이름을 문제로 알린다", () => {
    expect(problemsWith({ kind: "link", to: "", text: " " })).toEqual(["link 의 쪽 열쇠가 비어 있음", "link 텍스트가 비어 있음"]);
    expect(problemsWith({ kind: "tabel" } as unknown as GuideBlock)).toEqual(["모르는 블록 종류(tabel)"]);
  });
});

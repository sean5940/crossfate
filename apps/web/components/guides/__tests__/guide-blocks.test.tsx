// @vitest-environment jsdom
// 새 블록 셋이 든 지어낸 글 하나로 해설 글 화면을 본다.
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { validateGuideArticles } from "@/server/guides/guide-validate";

import { GuideArticleView } from "../GuideArticleView";
import { guideDateText, GuideTable } from "../GuideBlocks";
import { GUIDES_DEPTH_UX_KEYS as KEYS } from "../ux-key";

vi.mock("server-only", () => ({}));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.example");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const TABLE = {
  kind: "table",
  caption: "지어낸 생일 하나의 네 기둥",
  head: ["기둥", "글자", "나온 시각", "비고"],
  rows: [
    ["연주", "갑자", "0시", "그대로예요"],
    ["시주", "을축", "2시", "시각에 따라 달라요"],
  ],
} as const;

function article(lang: GuideLang): GuideArticle {
  return {
    slug: "made-up-guide",
    lang,
    title: "지어낸 물음에 답하는 글",
    summary: "시험에만 쓰는 글이에요.",
    shortAnswer: "짧은 답이에요.",
    targetQuery: "지어낸 물음",
    datePublished: "2026-11-02",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "어떻게 세나요" },
      { kind: "paragraph", text: "표를 먼저 봐요." },
      TABLE,
      { kind: "link", to: "method", text: "계산하는 순서 보기" },
      { kind: "link", to: "no-such-page", text: "없는 쪽" },
      { kind: "sources", items: [{ text: "주소가 있는 자료", href: "https://example.com/a" }, { text: "종이책" }] },
    ],
  };
}

const parse = (element: ReactNode): Document => new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
const view = (lang: GuideLang, related = false) =>
  parse(<GuideArticleView article={article(lang)} copy={GUIDE_UI_COPY[lang]} related={related ? [] : undefined} />);
const keyed = (root: ParentNode, key: string) => [...root.querySelectorAll<HTMLElement>(`[data-ux-key="${key}"]`)];
const texts = (nodes: Iterable<Element>) => [...nodes].map((node) => node.textContent);

describe("해설 글의 새 블록", () => {
  it("시험 글이 글 규칙을 지킨다", () => {
    // 등록표에 없는 열쇠는 화면이 그리지 않는다. 실제 글의 열쇠는 guide-topics.test.ts 가 본다.
    expect(validateGuideArticles([article("ko")])).toEqual([]);
  });

  it("표는 보이는 제목과 머리줄과 줄 머리가 있다", () => {
    const [table] = keyed(view("ko"), KEYS.table);
    expect(table?.tagName).toBe("TABLE");
    expect(table?.querySelector("caption")?.textContent).toBe(TABLE.caption);
    expect(texts(table?.querySelectorAll('thead th[scope="col"]') ?? [])).toEqual(TABLE.head);
    expect(texts(table?.querySelectorAll('tbody th[scope="row"]') ?? [])).toEqual(["연주", "시주"]);
    expect([...(table?.querySelectorAll("tbody tr") ?? [])].map((row) => texts(row.children))).toEqual(TABLE.rows);
  });

  it("표의 짝 글자와 화살표 셈은 줄이 갈리지 않게 붙들고 글은 그대로다", () => {
    const rows = [
      ["10시·11시", "갑·기, 을·경"],
      ["신·자·진 안의 둘", "7+2+4=13 → 4"],
    ];
    const block = { kind: "table", caption: "짝", head: ["때", "글자"], rows } as const;
    const table = parse(<GuideTable block={block} lang="ko" />);
    expect([...table.querySelectorAll("tbody tr")].map((row) => texts(row.children))).toEqual(rows);
    expect(texts(table.querySelectorAll("tbody .whitespace-nowrap"))).toEqual(["10시·11시", "갑·기,", "을·경", "신·자·진", "7+2+4=13 → 4"]);
  });

  it("다른 언어의 표도 날짜와 시각과 짧은 칸을 가운데서 가르지 않고 글은 그대로다", () => {
    // 코드에 한자를 적지 않으려고 달력 글자는 번호로 만든다.
    const [year, month, day] = ["\u5e74", "\u6708", "\u65e5"];
    const pair = `${year}・${month}`;
    const cases: [GuideLang, string, string[]][] = [
      ["en", "Byeong-jin, April 11, 1993", ["Byeong-jin,", "April 11,"]],
      ["en", "Rat", []],
      ["th", "11 เม.ย. 2536", ["11 เม.ย."]],
      ["th", "1 ใน 10 คู่", ["1 ใน", "10 คู่"]],
      ["th", "คิดที่ 12.00 น.", ["12.00 น."]],
      ["th", "เปี้ยโง่ว", ["เปี้ยโง่ว"]],
      ["ja", "11", ["11"]],
      ["ja", `${pair}\u3001${pair}`, [pair, pair]],
      ["ja", "カレンダーのとおり", ["カレンダー"]],
      ["ja", "ライフパスナンバー", ["ライフパス", "ナンバー"]],
      ["ja", `1996${year}7${month}24${day}`, [`1996${year}`, `7${month}24${day}`]],
      ["zh-hant", `2,434${day}\uff0811.1%\uff09`, [`2,434${day}`, "\uff0811.1%\uff09"]],
    ];
    for (const [lang, text, held] of cases) {
      const block = { kind: "table", caption: "-", head: [text, "-"], rows: [["-", text]] } as const;
      const table = parse(<GuideTable block={block} lang={lang} />);
      for (const cell of [table.querySelector("thead th"), table.querySelector("tbody td")]) {
        expect(cell?.textContent).toBe(text);
        // 태국어는 안쪽 낱말도 따로 붙들어 겹친 묶음이 생긴다. 바깥 것만 본다.
        expect(texts(cell?.querySelectorAll(":scope > .whitespace-nowrap") ?? [])).toEqual(held);
      }
    }
  });

  it("태국어 문단과 소제목도 떼면 안 되는 말을 한 줄에 붙든다", () => {
    const text = "ถ้าเป็นวันเดียวกัน ปาจื้อก็ออกมาเหมือนกัน";
    const thai = { ...article("th"), shortAnswer: text, body: [{ kind: "heading", text }, { kind: "paragraph", text }] } as const;
    const doc = parse(<GuideArticleView article={thai} copy={GUIDE_UI_COPY.th} />);
    const [answer] = keyed(doc, "ux.seo_geo_aeo.01.short_answer");
    const [body] = keyed(doc, "ux.seo_geo_aeo.01.body");
    for (const element of [answer, ...(body?.children ?? [])]) {
      expect(element?.textContent).toBe(text);
      expect(texts(element?.querySelectorAll(".whitespace-nowrap") ?? [])).toEqual(["ปาจื้อ"]);
    }
  });

  it("다른 쪽 링크는 그 언어 주소로 가고 쪽이 없으면 그리지 않는다", () => {
    const hrefs = (lang: GuideLang) => keyed(view(lang), KEYS.pageLink).map((link) => link.getAttribute("href"));
    expect(hrefs("ko")).toEqual(["/method"]);
    expect(hrefs("ja")).toEqual(["/ja/method"]);
    // 베트남어에는 계산 방법 쪽이 없다.
    expect(hrefs("vi")).toEqual([]);
    expect(view("vi").body.textContent).not.toContain("계산하는 순서 보기");
  });

  it("읽은 자료는 본문의 맨 끝에 있고 주소가 있는 것만 새 창으로 연다", () => {
    const doc = view("ko");
    const [sources] = keyed(doc, KEYS.sources);
    expect(keyed(doc, "ux.seo_geo_aeo.01.body")[0]?.lastElementChild).toBe(sources);
    expect(sources?.querySelector("h2")?.textContent).toBe(GUIDE_UI_COPY.ko.sourcesTitle);
    expect(texts(sources?.querySelectorAll("li") ?? [])).toEqual(["주소가 있는 자료", "종이책"]);
    const links = [...(sources?.querySelectorAll("a") ?? [])];
    expect(links.map((a) => [a.getAttribute("href"), a.target, a.rel])).toEqual([["https://example.com/a", "_blank", "noopener noreferrer"]]);
  });

  it("쓴 곳과 날짜는 본문 뒤에 있고 h1 바로 다음은 짧은 답이다", () => {
    const doc = view("ko");
    const next = doc.querySelector("h1")?.nextElementSibling;
    expect([next?.tagName, next?.textContent]).toEqual(["P", "짧은 답이에요."]);
    const [byline] = keyed(doc, KEYS.byline);
    const [sources] = keyed(doc, KEYS.sources);
    expect(sources!.compareDocumentPosition(byline!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(texts(byline?.querySelectorAll("dt, dd") ?? [])).toEqual([
      "쓴 곳",
      "교차운세",
      "처음 쓴 날",
      "2026년 11월 2일",
      "고친 날",
      "2026년 12월 28일",
    ]);
    expect([...(byline?.querySelectorAll("time") ?? [])].map((time) => time.getAttribute("datetime"))).toEqual(["2026-11-02", "2026-12-28"]);
    expect(keyed(doc, KEYS.methodLink)[0]?.getAttribute("href")).toBe("/method");
  });

  it("글마다 같은 끝 구획은 이어 읽기가 있는 화면에서만 본문 겹침 판정에서 빠진다", () => {
    expect(keyed(view("ko", true), KEYS.byline)[0]?.hasAttribute("data-cf-template")).toBe(true);
    expect(keyed(view("ko"), KEYS.byline)[0]?.hasAttribute("data-cf-template")).toBe(false);
  });

  it("날짜를 언어마다 알맞은 꼴로 적고 태국어는 불기로 적는다", () => {
    const day = "2026-12-28";
    expect(guideDateText("ko", day)).toBe("2026년 12월 28일");
    expect(guideDateText("en", day)).toBe("December 28, 2026");
    expect(guideDateText("th", day)).toBe("28 ธันวาคม พ.ศ. 2569");
    // 베트남어 틀에는 줄이 끊기지 않는 빈칸이 들어 있다.
    expect(guideDateText("vi", day).replace(/\s/g, " ")).toBe("ngày 28 tháng 12 năm 2026");
    const byIntl = (tag: string) => new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
    expect(guideDateText("ja", day)).toBe(byIntl("ja-JP"));
    expect(guideDateText("zh-hant", day)).toBe(byIntl("zh-Hant-TW"));
  });
});

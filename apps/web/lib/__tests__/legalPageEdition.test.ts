import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { splitClauseParagraph } from "@/components/open-step/legal-clause-messages";
import { PREVIOUS_VERSIONS_UX_KEY } from "@/components/open-step/refund-policy-page";

import LegalEditionPage from "../../app/[locale]/legal/[slug]/editions/[date]/page";
import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { EDITIONS, legalDocAt, legalDocs } from "../legal";

// 접속 나라를 테스트마다 바꾼다. 비어 있으면 한국어 화면은 한국 판을 보여 준다.
const visitor = vi.hoisted(() => ({ country: "" }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(visitor.country ? { "cf-ipcountry": visitor.country } : {}),
}));

const render = async (slug: string) =>
  renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

function expectInOrder(html: string, texts: readonly string[]) {
  let cursor = 0;
  for (const text of texts) {
    const at = html.indexOf(escapeHtml(text), cursor);
    expect(at, text.slice(0, 30)).toBeGreaterThanOrEqual(cursor);
    cursor = at + text.length;
  }
}

const detailsOf = (html: string) => html.slice(html.indexOf("<details"), html.indexOf("</details>") + "</details>".length);
const countOf = (html: string, needle: string) => html.split(needle).length - 1;
const PARAGRAPH_CLASS = 'class="text-[14px] leading-relaxed text-[var(--color-text)]/85"';

// 판 조건이 꺼진 렌더를 비교 기준으로 쓰려고 한국어 live 판을 하나 더 앞에 끼운다. 접속 나라 XX 가 이 판을 고른다.
function addFakeLiveEdition() {
  EDITIONS.unshift({ country: "XX", locale: "ko", status: "live", docs: EDITIONS[0]!.docs });
}

const originalLength = EDITIONS.length;
const originalFirst = EDITIONS[0];

afterEach(() => {
  visitor.country = "";
  if (EDITIONS[0]?.country === "XX") EDITIONS.splice(0, 1);
  expect(EDITIONS).toHaveLength(originalLength);
  expect(EDITIONS[0]).toBe(originalFirst);
});

describe("약관 화면의 KR.ko 판 렌더", () => {
  // 열어보기 문장과 절은 2026-10-23 판이 본문일 때 그린다. 무료 공개 개정 판(2026-12-30)의 화면은 freeOpenTerms.test.ts 가 본다.
  const IN_FORCE_AT = new Date("2026-12-01T12:00:00+09:00");
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(IN_FORCE_AT);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  // 개정은 KR.ko 판에만 얹혀 비교 기준(XX.ko)에는 새 판 미리 보기가 없다. 그 접힘 하나만 걷고 견준다.
  const UPCOMING_BLOCK = /<div id="upcoming-version"><details.*?<\/details><\/div>/;
  const renderWithoutUpcoming = async (slug: string) => {
    const html = await render(slug);
    expect(UPCOMING_BLOCK.test(html)).toBe(true);
    return html.replace(UPCOMING_BLOCK, "");
  };

  const baselineHtml = async (slug: string) => {
    addFakeLiveEdition();
    visitor.country = "XX";
    const html = await render(slug);
    EDITIONS.splice(0, 1);
    visitor.country = "";
    return html;
  };

  it.each(["refund", "terms"])("%s 화면은 조항 제목과 고친 문단 밖의 글을 원문 순서대로 그린다", async (slug) => {
    const doc = legalDocAt(legalDocs("ko").find((d) => d.slug === slug)!, IN_FORCE_AT, "ko").doc;
    const html = await render(slug);
    const tokens = doc.sections.flatMap((s, i) => [
      `${i + 1}. ${s.heading}`,
      ...s.paragraphs.flatMap((p) => {
        const split = splitClauseParagraph(slug, p);
        return split ? [split.before, split.after].filter((t) => t !== "") : [p];
      }),
    ]);

    expectInOrder(html, tokens);
  });

  it.each([
    ["refund", 2, 3],
    ["terms", 2, 0],
    ["privacy", 0, 0],
  ])("%s 화면의 문단 수는 판 조건이 꺼진 렌더와 새 절 문단 수만 다르다", async (slug, keys, addedParagraphs) => {
    const html = await renderWithoutUpcoming(slug);
    const baseline = await baselineHtml(slug);

    expect(countOf(html, "ux.open_to_unlock.03.refund_clause_") + countOf(html, "ux.open_to_unlock.03.terms_clause_")).toBe(keys);
    expect(countOf(html, PARAGRAPH_CLASS) - countOf(baseline, PARAGRAPH_CLASS)).toBe(addedParagraphs);
  });

  it.each(["refund", "terms"])("%s 화면의 이전 판 접힘은 판 조건이 꺼진 렌더와 Key 속성 둘만 다르다", async (slug) => {
    const html = await renderWithoutUpcoming(slug);
    const baseline = await baselineHtml(slug);
    const withoutKeys = detailsOf(html).replace(/ data-ux-key="ux\.open_to_unlock\.03\.previous_versions(_label)?"/g, "");

    expect(countOf(detailsOf(html), "data-ux-key=")).toBe(2);
    // PreviousVersions 는 고리를 피하려고 Key 를 따로 적는다. 지금 판 본문 도우미가 쓰는 상수와 어긋나면 여기서 잡는다
    expect(detailsOf(html).startsWith("<details")).toBe(true);
    expect(detailsOf(html).slice(0, detailsOf(html).indexOf(">"))).toContain(`data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"`);
    expect(withoutKeys).toBe(detailsOf(baseline));
  });

  // 결과 반응 기록 항목은 판마다 자리가 달라(KR.ko 는 4번 뒤, 자리 표에 없는 XX 는 본문 끝) 그 구획과 조항 번호를 걷어 내고 견준다.
  // 항목 자리와 번호는 components/reactions/__tests__ 의 시험이 따로 본다.
  const withoutReactionItem = (html: string) =>
    html
      .replace(/<section data-ux-key="ux\.result_expectation_gap\.04\.reaction_privacy_item">.*?<\/section>/, "")
      // 서버 렌더는 번호와 ". " 와 제목 글 노드 사이에 구분 주석을 넣는다
      .replace(/(<h2 class="[^"]*">)\d+(?:<!-- -->)?\. (?:<!-- -->)?/g, "$1");

  it("개인정보처리방침 화면은 반응 기록 항목과 조항 번호를 빼면 판 조건이 꺼진 렌더와 문자열 전체가 같다", async () => {
    const html = await renderWithoutUpcoming("privacy");
    const baseline = await baselineHtml("privacy");

    expect(countOf(html, "ux.result_expectation_gap.04.reaction_privacy_item")).toBe(1);
    expect(countOf(baseline, "ux.result_expectation_gap.04.reaction_privacy_item")).toBe(1);
    expect(withoutReactionItem(html)).toBe(withoutReactionItem(baseline));
  });

  it("환불 정책 화면의 현재 판 본문에 전자상거래법 조항 괄호가 한 번만 나온다", async () => {
    const html = await render("refund");

    expect(countOf(html.slice(0, html.indexOf("<details")), "전자상거래법 제17조 제2항 제5호")).toBe(1);
  });
});

describe("약관 화면의 KR.ko 밖 판 렌더", () => {
  beforeEach(() => {
    addFakeLiveEdition();
    visitor.country = "XX";
  });

  it.each(["refund", "terms", "privacy"])("%s 화면에는 열어보기 Key 가 하나도 없고 모든 문단이 원문 그대로 나온다", async (slug) => {
    // 처리방침처럼 적용일이 오지 않은 새 판이 있으면 화면은 그 시각에 적용 중인 판을 본문으로 그린다.
    const doc = legalDocAt(legalDocs("ko", "XX").find((d) => d.slug === slug)!, new Date(), "ko").doc;
    const html = await render(slug);

    expect(countOf(html, "ux.open_to_unlock.03")).toBe(0);
    expect(countOf(html, "previous_versions")).toBe(0);
    expectInOrder(
      html,
      doc.sections.flatMap((s, i) => [`${i + 1}. ${s.heading}`, ...s.paragraphs]),
    );
  });
});

/**
 * 처리방침은 "적용일 7일 전부터 이 페이지에 알립니다"라고 약속한다. 2026-11-06 판(직장 그룹)을 두고
 * 예고 전·예고 중·적용 뒤 세 시점에 화면이 무엇을 본문으로 그리고 공지를 띄우는지 고정한다.
 */
describe("처리방침 화면의 개정 예고", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("판 판정 전에 요청 헤더를 읽어 페이지가 빌드 때 굳지 않는다", () => {
    const source = readFileSync(fileURLToPath(new URL("../../app/[locale]/legal/[slug]/page.tsx", import.meta.url)), "utf8");
    const body = source.slice(source.indexOf("export default async function LegalPage"));
    const headerAt = body.indexOf("await visitor()");
    const judgeAt = body.indexOf("legalDocAt(");
    expect(source).toMatch(/\(await headers\(\)\)\.get\("cf-ipcountry"\)/);
    expect(headerAt).toBeGreaterThan(-1);
    expect(judgeAt).toBeGreaterThan(headerAt);
  });

  const renderAt = async (at: string) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(at));
    return render("privacy");
  };
  const NOTICE_START = "개인정보처리방침이 2026년 11월 6일부터 바뀝니다.";
  const GROUP_ITEM = "직장 그룹 궁합을 쓰면: 그룹 아이디";
  const OLD_LINE = "이 방침은 2026년 10월 23일부터 적용합니다.";
  const NEW_LINE = "이 방침은 2026년 11월 6일부터 적용합니다.";
  const UPCOMING_SUMMARY = "바뀌는 방침 미리 보기";

  it("예고 전에는 10월 23일 판을 본문으로 그리고 공지를 띄우지 않는다", async () => {
    const html = await renderAt("2026-10-29T23:59:59+09:00");
    expect(countOf(html, NOTICE_START)).toBe(0);
    expect(html.indexOf(OLD_LINE)).toBeLessThan(html.indexOf(UPCOMING_SUMMARY));
    // 새 판은 미리 보기 접힘 안에만 있다.
    expect(html.indexOf(GROUP_ITEM)).toBeGreaterThan(html.indexOf(UPCOMING_SUMMARY));
  });

  it("예고 중에는 본문 위에 공지를 띄우고 링크가 미리 보기 접힘을 가리킨다", async () => {
    const html = await renderAt("2026-11-02T12:00:00+09:00");
    const noticeAt = html.indexOf(NOTICE_START);
    expect(noticeAt).toBeGreaterThan(-1);
    expect(noticeAt).toBeLessThan(html.indexOf("<h1"));
    expect(html).toContain('href="/legal/privacy#upcoming-version"');
    expect(html).toContain('id="upcoming-version"');
    expect(html.indexOf(OLD_LINE)).toBeLessThan(html.indexOf(UPCOMING_SUMMARY));
    expect(html.indexOf(GROUP_ITEM)).toBeGreaterThan(html.indexOf(UPCOMING_SUMMARY));
  });

  it("적용일이 되면 새 판이 본문이 되고 공지와 미리 보기가 내려가며 10월 23일 판은 이전 판 접힘으로 간다", async () => {
    const html = await renderAt("2026-11-06T00:00:00+09:00");
    expect(countOf(html, NOTICE_START)).toBe(0);
    // 미리 보기 접힘은 그 뒤 2026-11-25 판(흔들어 뽑는 운세) 하나만 남고 11월 6일 판은 본문이다.
    expect(countOf(html, UPCOMING_SUMMARY)).toBe(1);
    expect(html).toContain("2026년 11월 25일부터 적용할 방침");
    expect(html.indexOf(NEW_LINE)).toBeGreaterThan(-1);
    expect(html.indexOf(NEW_LINE)).toBeLessThan(html.indexOf(UPCOMING_SUMMARY));
    expect(html.indexOf(GROUP_ITEM)).toBeLessThan(html.indexOf("<details"));
    expect(html.indexOf(OLD_LINE)).toBeGreaterThan(html.indexOf("<details"));
  });

  const PREVIOUS_EDITION_LINK = 'href="/ko/legal/privacy/editions/2026-11-06"';

  it("뽑기 개정 판이 적용되기 전에 처리방침을 열면 첫머리에 이전 판 링크가 없다", async () => {
    const html = await renderAt("2026-11-02T12:00:00+09:00");
    expect(countOf(html, PREVIOUS_EDITION_LINK)).toBe(0);
  });

  it("뽑기 개정 판이 적용된 뒤 처리방침을 열면 첫 조항 제목 앞에 이전 판 링크가 하나 있다", async () => {
    const html = await renderAt("2027-01-01T12:00:00+09:00");
    expect(countOf(html, PREVIOUS_EDITION_LINK)).toBe(1);
    expect(html.indexOf(PREVIOUS_EDITION_LINK)).toBeLessThan(html.indexOf("<h2"));
  });
});

describe("약관 지난 판 화면", () => {
  it("이전 판에 없는 날짜로 지난 판을 열면 404 로 끝난다", async () => {
    const params = Promise.resolve({ locale: "ko", slug: "privacy", date: "2020-01-01" });
    await expect(LegalEditionPage({ params })).rejects.toMatchObject({
      digest: expect.stringMatching(/^NEXT_HTTP_ERROR_FALLBACK;404/),
    });
  });
});

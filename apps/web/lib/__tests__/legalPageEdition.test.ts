import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { splitClauseParagraph } from "@/components/open-step/legal-clause-messages";
import { PREVIOUS_VERSIONS_UX_KEY } from "@/components/open-step/refund-policy-page";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { EDITIONS, legalDocs } from "../legal";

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
  const baselineHtml = async (slug: string) => {
    addFakeLiveEdition();
    visitor.country = "XX";
    const html = await render(slug);
    EDITIONS.splice(0, 1);
    visitor.country = "";
    return html;
  };

  it.each(["refund", "terms"])("%s 화면은 조항 제목과 고친 문단 밖의 글을 원문 순서대로 그린다", async (slug) => {
    const doc = legalDocs("ko").find((d) => d.slug === slug)!;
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
    const html = await render(slug);
    const baseline = await baselineHtml(slug);

    expect(countOf(html, "ux.open_to_unlock.03.refund_clause_") + countOf(html, "ux.open_to_unlock.03.terms_clause_")).toBe(keys);
    expect(countOf(html, PARAGRAPH_CLASS) - countOf(baseline, PARAGRAPH_CLASS)).toBe(addedParagraphs);
  });

  it.each(["refund", "terms"])("%s 화면의 이전 판 접힘은 판 조건이 꺼진 렌더와 Key 속성 둘만 다르다", async (slug) => {
    const html = await render(slug);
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
      .replace(/(<h2 class="[^"]*">)\d+\. /g, "$1");

  it("개인정보처리방침 화면은 반응 기록 항목과 조항 번호를 빼면 판 조건이 꺼진 렌더와 문자열 전체가 같다", async () => {
    const html = await render("privacy");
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
    const doc = legalDocs("ko", "XX").find((d) => d.slug === slug)!;
    const html = await render(slug);

    expect(countOf(html, "ux.open_to_unlock.03")).toBe(0);
    expect(countOf(html, "previous_versions")).toBe(0);
    expectInOrder(
      html,
      doc.sections.flatMap((s, i) => [`${i + 1}. ${s.heading}`, ...s.paragraphs]),
    );
  });
});

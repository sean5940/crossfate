// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getOpenStepLegalClauseMessages, OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO } from "@/components/open-step/legal-clause-messages";
import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { legalDocs } from "../legal";

// 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면은 한국 판을 보여 준다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

/**
 * 고친 문장 넷이다. brief 5.9 UXDR-0004 표의 「고친 문장」 칸을 그대로 옮겼다.
 * 약관 배포 가지에는 인수 시험 지원 모듈이 없어서 그쪽 상수를 가져오지 않는다. 그쪽 값을 고치면 이 값도 함께 고친다.
 */
const SENTENCE = {
  refundOpenTiming:
    "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
  refundWithdrawalLimit:
    "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).",
  termsContentKind: "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.",
  // style-exempt: UXDR-0004 문장 원문
  termsWithdrawalLimit:
    "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
};

/**
 * 이 변경 전(base)의 한국어 약관 조항 제목과 조항별 문단 수다. base 의 KR.ko.json 지금 판에서 옮겼다.
 * 인수 시험이 아닌 이 테스트가 base 를 기준으로 삼는 방법이다. 시험 중에는 git 을 부를 수 없어서 값을 옮겨 적었다.
 */
const BEFORE: Record<string, [heading: string, paragraphCount: number][]> = {
  terms: [
    ["서비스의 성격", 2], ["이용 방법과 결과 주소", 3], ["이용자가 지킬 것", 2], ["유료 콘텐츠", 7],
    ["잘못 낸 돈의 환불", 1], ["콘텐츠의 권리", 2], ["책임의 범위", 3], ["결과의 보관과 삭제", 3],
    ["서비스의 변경과 중단", 2], ["분쟁 해결", 2], ["준거법과 재판 관할", 2], ["약관의 변경", 4],
  ],
  refund: [
    ["리포트가 열리는 때", 1], ["청약철회가 제한되는 경우", 2], ["청약철회 제한과 관계없이 환불받는 경우", 4],
    ["결과에 대한 불만", 2], ["환불 방법", 4], ["결제를 시작하기 전에 연 리포트", 1], ["정책의 변경", 2],
  ],
  privacy: [
    ["처리하는 개인정보 항목", 8], ["처리 목적과 근거", 4], ["만 14세 미만 아동", 1], ["결과 주소와 공개 범위", 3],
    ["보유 기간과 파기", 6], ["제3자 제공", 2], ["처리 위탁", 3], ["국외 이전", 7], ["쿠키와 방문 통계", 5],
    ["이용자의 권리와 행사 방법", 3], ["안전성 확보 조치", 4], ["개인정보 보호책임자", 1], ["권익침해 구제", 2],
    ["처리방침의 변경", 3],
  ],
};

const PAGES = [
  ["이용약관", "terms"],
  ["환불 정책", "refund"],
  ["개인정보처리방침", "privacy"],
] as const;

const FOLDED_KEYS = [
  "ux.open_to_unlock.03.previous_versions",
  "ux.open_to_unlock.03.previous_versions_label",
];

const render = async (slug: string) =>
  renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));

// React 가 본문 글자를 HTML 로 내보내며 바꾼 다섯 글자를 되돌린다. &amp; 는 마지막에 되돌려야 다른 글자와 섞이지 않는다.
const unescapeHtml = (text: string) =>
  text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");

// 위의 반대로, React 가 글자를 내보낼 때 바꾸는 다섯 글자만 바꾼다.
const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

/** 이전 판 접힘 앞에 있는 번호 붙은 조항을 읽는다. 문단 안의 문장 태그는 벗기고 글자만 남긴다. 번호 없는 열어보기 절은 읽지 않는다. */
function readClauses(html: string) {
  const folded = html.indexOf("<details");
  expect(folded, "이전 판 접힘").toBeGreaterThan(0);
  const sections = html.slice(0, folded).matchAll(/<section[^>]*><h2[^>]*>\d+\. ([^<]*)<\/h2><div[^>]*>(.*?)<\/div><\/section>/g);
  return [...sections].map(([, heading, inner]) => ({
    heading: unescapeHtml(heading!),
    paragraphs: [...inner!.matchAll(/<p\b[^>]*>(.*?)<\/p>/g)].map(([, text]) => unescapeHtml(text!.replace(/<[^>]+>/g, ""))),
  }));
}

/** 접힘 `<details …>` 부터 `</details>` 까지다. 접힘이 없으면 실패한다. */
function foldedHtml(html: string) {
  const start = html.indexOf("<details");
  const end = html.indexOf("</details>");
  expect(start, "이전 판 접힘").toBeGreaterThan(0);
  return html.slice(start, end + "</details>".length);
}

const SECTION_CLASS = "font-display text-xl font-bold text-[var(--color-gold-soft)]";
const PARAGRAPH_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

/** Key 를 달기 전의 `PreviousVersions` 가 내던 마크업이다. base 의 그 컴포넌트를 글자 그대로 옮겼다. */
function baseFoldedMarkup(slug: string) {
  const doc = legalDocs("ko").find((d) => d.slug === slug)!;
  const versions = doc.previous!
    .map((v) => {
      const sections = v.sections
        .map(
          (s) =>
            `<section><h4 class="font-display text-base font-bold">${escapeHtml(s.heading)}</h4>` +
            `<div class="mt-2 space-y-2.5">${s.paragraphs.map((p) => `<p class="${PARAGRAPH_CLASS}">${escapeHtml(p)}</p>`).join("")}</div></section>`,
        )
        .join("");
      return (
        `<section><h3 class="font-display text-lg font-bold text-[var(--color-gold-soft)]">${escapeHtml(v.title)}</h3>` +
        `<p class="mt-2 ${PARAGRAPH_CLASS}">${escapeHtml(v.intro)}</p><div class="mt-5 space-y-6">${sections}</div></section>`
      );
    })
    .join("");
  return (
    `<details class="mt-10 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">` +
    `<summary class="cursor-pointer font-display text-[15px] font-bold">${escapeHtml(doc.previousLabel!)}</summary>` +
    `<div class="mt-5 space-y-10">${versions}</div></details>`
  );
}

/** 접힘 위쪽 조항 묶음(`<div class="mt-10 space-y-8">`)이 base 페이지에서 내던 마크업이다. 자리 표시가 없는 문서에만 쓴다. */
function baseSectionsMarkup(slug: string) {
  const doc = legalDocs("ko").find((d) => d.slug === slug)!;
  const sections = doc.sections
    .map(
      (s, i) =>
        `<section><h2 class="${SECTION_CLASS}">${i + 1}. ${escapeHtml(s.heading)}</h2>` +
        `<div class="mt-3 space-y-2.5">${s.paragraphs.map((p) => `<p class="${PARAGRAPH_CLASS}">${escapeHtml(p)}</p>`).join("")}</div></section>`,
    )
    .join("");
  return `<div class="mt-10 space-y-8">${sections}</div>`;
}

describe("약관 페이지의 지금 판 본문이 base 와 같은지", () => {
  it.each(PAGES)("%s 화면은 조항 제목과 조항별 문단 수가 이 변경 전과 같다", async (_, slug) => {
    const clauses = readClauses(await render(slug));

    expect(clauses.map((c) => [c.heading, c.paragraphs.length])).toEqual(BEFORE[slug]);
  });

  it.each(PAGES)("%s 화면은 고친 문단 밖의 문단을 사전에 적힌 순서와 글자 그대로 그린다", async (_, slug) => {
    const dictionary = legalDocs("ko").find((d) => d.slug === slug)!.sections;
    const clauses = readClauses(await render(slug));

    for (const [i, section] of dictionary.entries()) {
      section.paragraphs.forEach((paragraph, j) => {
        if (/\{\w*Clause\w*\}/.test(paragraph)) return;
        expect(clauses[i]?.paragraphs[j], `${section.heading} ${j + 1}번째 문단`).toBe(paragraph);
      });
    }
  });

  it("고친 네 문단은 UXDR-0004 문장 뒤에 base 에 있던 나머지 글자를 이어 그린다", async () => {
    const refund = readClauses(await render("refund"));
    const terms = readClauses(await render("terms"));

    expect(refund[0]!.paragraphs).toEqual([SENTENCE.refundOpenTiming]);
    // base 문단의 법 조항 괄호는 확정 문장 안 마침표 앞으로 들어가서, 문단이 확정 문장 하나로 끝난다(Q-open-to-unlock-33).
    expect(refund[1]!.paragraphs[0]).toBe(SENTENCE.refundWithdrawalLimit);
    expect(refund[1]!.paragraphs[0]).not.toMatch(/다\.\s*\(전자상거래법/);
    expect(refund[1]!.paragraphs[0]).not.toMatch(/\)\.\s*\./);
    expect(terms[3]!.paragraphs[1]).toBe(`${SENTENCE.termsContentKind} 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다.`);
    expect(terms[3]!.paragraphs[4]).toBe(
      `${SENTENCE.termsWithdrawalLimit} 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다.`,
    );
  });

  it("개인정보처리방침 화면의 조항 묶음은 base 마크업과 글자 그대로 같고 열어보기 Key 가 없다", async () => {
    const html = await render("privacy");
    const start = html.indexOf('<div class="mt-10 space-y-8">');
    const body = html.slice(start, html.indexOf("<details"));

    expect(body).toBe(baseSectionsMarkup("privacy"));
    expect(html).not.toMatch(/\{\w*Clause\w*\}/);
  });
});

describe("약관 페이지의 이전 판 접힘", () => {
  it.each(PAGES)("%s 화면의 접힘은 Key 속성 둘을 떼면 base 마크업과 글자 그대로 같다", async (_, slug) => {
    const folded = foldedHtml(await render(slug));
    const withoutKeys = FOLDED_KEYS.reduce((markup, key) => markup.replace(` data-ux-key="${key}"`, ""), folded);

    expect(folded.match(/data-ux-key=/g)).toHaveLength(2);
    expect(withoutKeys).toBe(baseFoldedMarkup(slug));
    expect(folded).not.toMatch(/[{}]/);
  });
});

// 옛 문장 다섯 뒤에 네 검색어를 붙인 아홉 개다. 약관 두 문서를 브라우저에서 찾을 때 쓰는 검색어와 같다.
const SEARCH_TERMS = [...OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO, "결제가 끝나", "결제와 동시에", "168", "전자상거래법"];

/** 마크업의 태그를 줄바꿈으로 바꿔 글자만 남긴다. 줄바꿈으로 바꾸는 것은 이웃한 문단이 한 낱말처럼 붙어 검색어에 걸리는 일을 막으려는 것이다. */
const plainText = (markup: string) => unescapeHtml(markup.replace(/<[^>]+>/g, "\n"));

const countOf = (text: string, term: string) => text.split(term).length - 1;

/**
 * 검색어 아홉(옛 문장 다섯, "결제가 끝나", "결제와 동시에", "168", "전자상거래법")의 등장 횟수다. 순서는 SEARCH_TERMS 와 같다.
 * 지금 판 본문은 접힘 앞이고 접힘 안은 `<details…</details>` 다. 사업자 정보와 내비게이션은 접힘 뒤라 어느 쪽에도 세지 않는다.
 */
async function countsBySearchTerm(slug: string) {
  const html = await render(slug);
  const current = plainText(html.slice(0, html.indexOf("<details")));
  const folded = plainText(foldedHtml(html));
  return {
    current: SEARCH_TERMS.map((term) => countOf(current, term)),
    folded: SEARCH_TERMS.map((term) => countOf(folded, term)),
  };
}

describe("약관 페이지의 검색어별 건수", () => {
  it("환불 정책과 이용약관의 옛 결제 기준 문장은 지금 판 본문에 0건이고 이전 판 접힘 안에만 남는다", async () => {
    const counts = { terms: await countsBySearchTerm("terms"), refund: await countsBySearchTerm("refund") };
    // 옛 문장 다섯과 "결제와 동시에"·"168" 은 지금 판 본문에 0건이다.
    for (const page of [counts.terms, counts.refund]) {
      expect([...page.current.slice(0, 5), page.current[6], page.current[7]]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    }
    // 지금 판 본문 "결제가 끝나" 1건은 두 문서 모두 거래번호나 계약 내용 화면을 알리는 문장이다(때를 적지 않는 문장).
    expect([counts.terms.current[5], counts.refund.current[5]]).toEqual([1, 1]);
    // 이전 판에서는 환불 정책이 [0]·[1]·[2], 이용약관이 [3]·[4] 를 한 번씩 담는다.
    expect(counts.terms.folded.slice(0, 8)).toEqual([0, 0, 0, 1, 1, 1, 1, 0]);
    expect(counts.refund.folded.slice(0, 8)).toEqual([1, 1, 1, 0, 0, 3, 0, 0]);
  });

  it("환불 정책 지금 판 본문은 법 조항 괄호를 고친 문장 안에 한 번만 담는다", async () => {
    const html = await render("refund");
    const current = plainText(html.slice(0, html.indexOf("<details")));

    expect(countOf(current, "전자상거래법 제17조 제2항 제5호")).toBe(1);
    expect(current).not.toMatch(/다\.\s*\(전자상거래법/);
    expect(current).not.toMatch(/\)\.\s*\./);
  });

  it("열어보기 절 문장 2 는 사전의 환불 기간 구절을 그대로 담는다", async () => {
    const html = await render("refund");
    const { refundWindowPhrase } = getOpenStepLegalClauseMessages("ko");
    const { clauseRefundWindow } = getOpenStepTermsMessages("ko");

    expect(clauseRefundWindow).toContain(refundWindowPhrase);
    expect(html).toContain(escapeHtml(clauseRefundWindow));
  });
});

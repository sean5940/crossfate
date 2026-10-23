// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 문구 패턴과 약관 문장 나누기 도우미(phrases.ts)가 약속한 대로 동작하는지 확인하는 파일이다.
 * 패턴 상수가 테스트 계획 원문과 같은지, 대표 문장에만 맞는지, 약관 페이지를 마침표 뒤에서 나눈 조각이 맞게 나오는지 본다.
 * 약관 때 문장 시험(AC-open-to-unlock-041)이 이 도우미를 쓰므로 도우미 동작을 먼저 확인한다.
 */

import { describe, expect, it } from "vitest";

import { parseHtml } from "./support/dom-reading";
import {
  LEGAL_TIMING_PATTERNS,
  PAYER_ONLY_PATTERNS,
  PAYMENT_TIMING_PATTERNS,
  sentencesMatching,
  splitLegalSentences,
} from "./support/phrases";

// 대표 문장과 비슷하지만 뜻이 다른 문장을 함께 넣어 패턴이 대표 문장에만 맞는지 본다.
function hitsOf(patterns: readonly RegExp[], sentences: readonly string[]): string[] {
  return sentences.filter((sentence) => patterns.some((pattern) => pattern.test(sentence)));
}

describe("env: 문구 패턴 상수", () => {
  it("env: 세 패턴 상수의 정규식 원문이 테스트 계획 1절과 글자 그대로 같고 플래그가 없다", () => {
    const sources = {
      payerOnly: PAYER_ONLY_PATTERNS.map((pattern) => pattern.source),
      legalTiming: LEGAL_TIMING_PATTERNS.map((pattern) => pattern.source),
      paymentTiming: PAYMENT_TIMING_PATTERNS.map((pattern) => pattern.source),
    };

    expect(sources).toEqual({
      payerOnly: ["결제한 (브라우저|기기)에서만", "결제한 (사람|분)만", "구매자만", "구매한 분만"],
      legalTiming: ["제공이 시작", "청약철회[^.]*제한", "청약철회[^.]*할 수 없"],
      paymentTiming: ["결제가 끝나", "결제와 동시에", "결제하면 바로"],
    });
    const all = [...PAYER_ONLY_PATTERNS, ...LEGAL_TIMING_PATTERNS, ...PAYMENT_TIMING_PATTERNS];
    expect(all.filter((pattern) => pattern.flags !== "")).toEqual([]);
  });

  it("env: PAYER_ONLY_PATTERNS 는 결제한 쪽만 열 수 있다는 문장 여섯에 맞고 누구나 볼 수 있다는 문장에는 맞지 않는다", () => {
    const payerOnly = [
      "결제한 브라우저에서만 볼 수 있어요",
      "결제한 기기에서만 열려요",
      "결제한 사람만 열 수 있어요",
      "결제한 분만 볼 수 있어요",
      "구매자만 열 수 있어요",
      "구매한 분만 볼 수 있어요",
    ];
    const openToAnyone = [
      "결제한 사람이 열면 링크를 받은 누구나 볼 수 있어요",
      "결제한 브라우저가 아니어도 볼 수 있어요",
      "구매자에게 영수증을 보내요",
    ];

    expect(hitsOf(PAYER_ONLY_PATTERNS, [...payerOnly, ...openToAnyone])).toEqual(payerOnly);
  });

  it("env: LEGAL_TIMING_PATTERNS 는 제공 시작과 청약철회 제한의 때를 적은 문장 셋에만 맞는다", () => {
    const timing = [
      "서비스 제공이 시작된 때부터 이용할 수 있습니다",
      "청약철회는 열람한 뒤에는 제한됩니다",
      "열람한 뒤에는 청약철회를 할 수 없습니다",
    ];
    const similar = [
      "청약철회는 7일 안에 할 수 있습니다",
      "청약철회는 가능합니다. 다른 이용은 제한됩니다",
      "콘텐츠 제공이 끝났습니다",
    ];

    expect(hitsOf(LEGAL_TIMING_PATTERNS, [...timing, ...similar])).toEqual(timing);
  });

  it("env: PAYMENT_TIMING_PATTERNS 는 결제를 기준으로 때를 적은 문장 셋에만 맞는다", () => {
    const paymentBased = ["결제가 끝나면 열 수 있습니다", "결제와 동시에 열립니다", "결제하면 바로 볼 수 있습니다"];
    const similar = ["결제를 마치면 열 수 있습니다", "결제와 함께 열립니다", "열기를 누르면 바로 볼 수 있습니다"];

    expect(hitsOf(PAYMENT_TIMING_PATTERNS, [...paymentBased, ...similar])).toEqual(paymentBased);
  });
});

describe("env: 약관 문장 나누기", () => {
  it("env: 마침표로 끝나는 문장 둘이 든 p 와 마침표 없는 h2 가 있으면 조각 셋을 문서 순서로 낸다", () => {
    const pieces = splitLegalSentences("<p>가. 나.</p><h2>다</h2>");

    expect(pieces).toEqual(["가.", "나.", "다"]);
  });

  it("env: 블록 안에 블록이 있으면 안쪽 블록의 문장은 한 번만 나온다", () => {
    const pieces = splitLegalSentences("<ul><li>가. 나.<ul><li>다.</li></ul></li></ul>");

    expect(pieces).toEqual(["가.", "나.", "다."]);
  });

  it("env: 블록 안의 줄바꿈과 들여쓰기는 한 칸 공백으로 합쳐 조각이 된다", () => {
    const pieces = splitLegalSentences("<p>서비스 제공이\n      시작된 뒤에는 청약철회를  할 수 없습니다.</p>");

    expect(pieces).toEqual(["서비스 제공이 시작된 뒤에는 청약철회를 할 수 없습니다."]);
  });

  it("env: p·li·dd·td·h1~h6 의 문장은 나오고 div 와 span 이 직접 가진 텍스트는 나오지 않는다", () => {
    const html =
      "<h1>하나.</h1><h2>둘.</h2><h3>셋.</h3><h4>넷.</h4><h5>다섯.</h5><h6>여섯.</h6><p>일곱.</p>" +
      "<ul><li>여덟.</li></ul><dl><dd>아홉.</dd></dl><table><tr><td>열.</td></tr></table>" +
      "<div>밖의 div.</div><span>밖의 span.</span>";

    const pieces = splitLegalSentences(html);

    expect(pieces).toEqual(["하나.", "둘.", "셋.", "넷.", "다섯.", "여섯.", "일곱.", "여덟.", "아홉.", "열."]);
  });

  it("env: HTML 문자열을 넘기든 Document 나 Element 를 넘기든 같은 조각을 낸다", () => {
    const html = "<h1>약관</h1><ul><li>제공이 시작된 뒤에는 청약철회를 할 수 없습니다. 문의는 메일로 주세요.</li></ul>";
    const expected = ["약관", "제공이 시작된 뒤에는 청약철회를 할 수 없습니다.", "문의는 메일로 주세요."];
    const { document, close } = parseHtml(html);

    try {
      const pieces = {
        fromHtml: splitLegalSentences(html),
        fromDocument: splitLegalSentences(document),
        fromElement: splitLegalSentences(document.body),
      };
      expect(pieces).toEqual({ fromHtml: expected, fromDocument: expected, fromElement: expected });
    } finally {
      close();
    }
  });

  it("env: 블록 요소 하나를 루트로 넘기면 그 요소의 텍스트만 마침표 뒤에서 나눈 조각으로 나온다", () => {
    const { document, close } = parseHtml("<div><p>가. 나.</p><p>다.</p></div>");

    try {
      const firstParagraph = document.querySelector("p");
      expect(firstParagraph).not.toBeNull();

      const pieces = splitLegalSentences(firstParagraph as Element);

      expect(pieces).toEqual(["가.", "나."]);
    } finally {
      close();
    }
  });

  it("env: 블록 요소가 없는 HTML 이나 블록 요소가 없는 루트를 넘기면 조각이 하나도 안 나와 splitLegalSentences 가 던진다", () => {
    const { document, close } = parseHtml("<div><span>약관 문장.</span></div>");

    try {
      const span = document.querySelector("span");
      expect(span).not.toBeNull();

      const fromHtml = () => splitLegalSentences("<div>약관 문장.</div>");
      const fromElement = () => splitLegalSentences(span as Element);

      expect(fromHtml).toThrow("조각을 하나도 얻지 못했다");
      expect(fromElement).toThrow("조각을 하나도 얻지 못했다");
    } finally {
      close();
    }
  });

  it("env: 안쪽에 블록이 있는 li 를 루트로 넘기면 li 자신의 문장이 먼저 나오고 안쪽 문장은 한 번만 나온다", () => {
    const { document, close } = parseHtml("<ul><li>가. 나.<ul><li>다.</li></ul></li></ul>");

    try {
      const outerItem = document.querySelector("li");
      expect(outerItem).not.toBeNull();

      const pieces = splitLegalSentences(outerItem as Element);

      expect(pieces).toEqual(["가.", "나.", "다."]);
    } finally {
      close();
    }
  });
});

describe("env: 조각 거르기", () => {
  it("env: sentencesMatching 은 패턴 가운데 하나라도 맞는 조각만 넘긴 순서대로 돌려준다", () => {
    const first = "서비스 제공이 시작됩니다.";
    const second = "열람한 뒤에는 청약철회를 할 수 없습니다.";
    const sentences = [first, "문의는 메일로 주세요.", second, "청약철회는 가능합니다."];

    const matched = sentencesMatching(sentences, LEGAL_TIMING_PATTERNS);

    expect(matched).toEqual([first, second]);
  });

  it("env: g 나 y 플래그가 붙은 정규식을 넘기면 sentencesMatching 이 던진다", () => {
    // g 플래그 정규식은 test 를 부를 때마다 lastIndex 가 남아 두 번째 조각부터 판정이 달라진다. 던지지 않으면 첫 조각만 조용히 돌려준다.
    const sentences = ["제공이 시작됩니다.", "제공이 시작된다."];

    const withGlobal = () => sentencesMatching(sentences, [/제공이 시작/g]);
    const withSticky = () => sentencesMatching(sentences, [/제공이 시작/y]);

    expect(withGlobal).toThrow("플래그");
    expect(withSticky).toThrow("플래그");
  });
});

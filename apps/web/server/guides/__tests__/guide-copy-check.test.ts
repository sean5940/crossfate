// 문구 검사 함수 자체를 본다. 이름이 'guide copy ' 로 시작하지 않아 자식 실행 집계(guide-copy.test.ts)에 섞이지 않는다.
import { describe, expect, it } from "vitest";

import { conventionsCopyCheck, guideCopyViolations, parseConventionsWords, type CopyUnit } from "../guide-copy";
import type { GuideArticle } from "../guide-types";

const check = conventionsCopyCheck();

function ko(text: string): CopyUnit {
  return { id: "ko/x#body0", text, lang: "ko", slug: "x" };
}

describe("문구 검사 함수", () => {
  it("규약 문서의 표에서 금지어와 AI 투 낱말을 뽑고 체계 이름 둘은 금지어에서 뺀다", () => {
    const { banned, aiTone } = parseConventionsWords(
      [
        "| 표면 | 금지어 | 테스트 |",
        "| 개인 결과 유형 한 줄·영역 문단 | `체계`, `갈림`, `사주는`, `수비학` | a |",
        "| 결과 겉면(유형 설명·장면) | AI 투 표현: `뜻입니다`, `다만` | b |",
      ].join("\n"),
    );
    expect(banned).toEqual(["체계", "갈림"]);
    expect(aiTone).toEqual(["뜻입니다", "다만"]);
  });

  it("표를 못 찾는 문서에서는 조용히 통과하지 않고 던진다", () => {
    expect(() => parseConventionsWords("표가 없는 문서")).toThrow("금지어 낱말을 뽑지 못했다");
  });

  it("실제 규약 문서에서 뽑은 금지어에 체계가 들어 있어 본문의 체계를 금지어로 지목한다", () => {
    expect(check(ko("체계마다 재료가 다르다."))).toEqual(["금지어: 체계"]);
  });

  it("AI 투 표현이 들어 있으면 AI 투로 지목한다", () => {
    expect(check(ko("이 해석은 다만 참고용이다."))).toEqual(["AI 투 표현: 다만"]);
  });

  it("고정 문구 체계별 비교와 체계 이름 사주는·수비학은 지목하지 않는다", () => {
    expect(check(ko("체계별 비교"))).toEqual([]);
    expect(check(ko("사주는 태어난 날을 읽고 수비학은 숫자를 읽는다."))).toEqual([]);
  });

  it("고정 문구를 지운 뒤에도 남은 본문의 체계는 지목한다", () => {
    expect(check(ko("체계별 비교와 체계"))).toEqual(["금지어: 체계"]);
  });

  it("영어 글은 한국어 금지어 규칙을 받지 않고 영어 AI 투 구절만 대소문자 없이 지목한다", () => {
    expect(check({ id: "en/x#body0", text: "체계 다만 Delve into it", lang: "en", slug: "x" })).toEqual(["AI 투 표현: delve into"]);
    expect(check({ id: "en/x#body1", text: "체계 다만 We unlock the next card.", lang: "en", slug: "x" })).toEqual([]);
  });

  it("같은 글을 두 번 검사하면 위반 목록이 같다", () => {
    const article: GuideArticle = {
      slug: "x",
      lang: "ko",
      title: "여러 체계는 서로 무엇이 다른가요?",
      summary: "요약이다.",
      shortAnswer: "체계마다 다르다.",
      targetQuery: "여러 체계는 서로 무엇이 다른가요",
      datePublished: "2026-11-02",
      dateModified: "2026-11-09",
      body: [{ kind: "compare", rows: [{ system: "사주", basedOn: "태어난 날", looksAt: "갈림 없음" }] }],
    };
    const first = guideCopyViolations([article], check);
    expect(first.map((v) => `${v.unit.id}: ${v.reason}`)).toEqual([
      "ko/x#title: 금지어: 체계",
      "ko/x#shortAnswer: 금지어: 체계",
      "ko/x#body0.row0.looksAt: 금지어: 갈림",
    ]);
    expect(guideCopyViolations([article], check)).toEqual(first);
    expect(first[0]?.unit).toMatchObject({ lang: "ko", slug: "x" });
  });

  it("표와 링크와 자료 목록의 글도 빠짐없이 검사하고 주소와 쪽 열쇠는 보지 않는다", () => {
    const article: GuideArticle = {
      slug: "x",
      lang: "ko",
      title: "제목",
      summary: "요약",
      shortAnswer: "답",
      targetQuery: "제목",
      datePublished: "2026-11-02",
      dateModified: "2026-11-09",
      body: [
        { kind: "table", caption: "갈림 표", head: ["이름", "체계"], rows: [["가", "나"], ["다만", "라"]] },
        { kind: "link", to: "체계", text: "체계 보기" },
        { kind: "sources", items: [{ text: "자료", href: "https://example.com/체계" }, { text: "체계 사전" }] },
      ],
    };
    expect(guideCopyViolations([article], check).map((v) => `${v.unit.id}: ${v.reason}`)).toEqual([
      "ko/x#body0.caption: 금지어: 갈림",
      "ko/x#body0.head1: 금지어: 체계",
      "ko/x#body0.row1.0: AI 투 표현: 다만",
      "ko/x#body1: 금지어: 체계",
      "ko/x#body2.source1: 금지어: 체계",
    ]);
  });
});

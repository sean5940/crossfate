// @vitest-environment node
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { combineTitle, pack, type Locale, type MatchProfile } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

import { MatchHero } from "../MatchPanels";

/** 제목을 줄이 바뀔 수 있는 자리마다 나눈다. */
function partsOf(locale: Locale, a: string, b: string): string[] {
  const title = combineTitle(a, b, locale);
  const profile = { title, score: 70, grade: "", summary: "" } as unknown as MatchProfile;
  const html = renderToStaticMarkup(createElement(MatchHero, { profile, t: getMessages("ko").ui.match }));
  const inner = /<h2[^>]*>(.*?)<\/h2>/.exec(html)?.[1] ?? "";
  const parts = inner.split("<wbr/>").map((part) => part.replace(/<[^>]+>/g, ""));
  expect(parts.join("")).toBe(title);
  return parts;
}

describe("궁합 제목의 줄바꿈", () => {
  it("일본어는 말마디 사이와 두 이름 사이에서만 줄이 바뀐다", () => {
    expect(partsOf("ja", "\u5915べの\u9db4", "\u671dの\u5dddの\u9bc9")).toEqual(["\u9db4と", "\u9bc9"]);
    // 동물이 같고 유형이 다르면 이름을 다 써서 길어진다.
    expect(partsOf("ja", "\u6625の\u702cのリス", "ちょっと\u4e0d\u601d\u8b70な\u521d\u96eaのリス")).toEqual([
      "\u6625の",
      "\u702cの",
      "リスと",
      "ちょっと",
      "\u4e0d\u601d\u8b70な",
      "\u521d\u96eaの",
      "リス",
    ]);
  });

  it("일본어 등급도 말마디 사이에서만 줄이 바뀐다", () => {
    const breaksOf = (grade: string) => {
      const profile = { title: "", score: 70, grade, summary: "" } as unknown as MatchProfile;
      const html = renderToStaticMarkup(createElement(MatchHero, { profile, t: getMessages("ja").ui.match }));
      return (/font-bold break-keep[^>]*>(.*?)<\/p>/.exec(html)?.[1] ?? "").split("<wbr/>").map((part) => part.replace(/<[^>]+>/g, ""));
    };
    const { fair, careful } = pack("ja").match.grades;
    expect(breaksOf(fair)).toEqual(["\u5c11し", "\u5408わせれば", "うまくいく", "\u4e8c\u4eba"]);
    expect(breaksOf(careful)).toEqual(["お\u4e92いの", "トリセツがほしい", "\u4e8c\u4eba"]);
    expect(breaksOf(pack("ko").match.grades.fair)).toEqual([pack("ko").match.grades.fair]);
  });

  it("다른 언어의 제목은 나누지 않는다", () => {
    expect(partsOf("ko", "구름을 딛는 매", "금빛 사자")).toEqual(["매와 사자"]);
    expect(partsOf("en", "Cloud Hawk", "Golden Lion")).toHaveLength(1);
  });
});

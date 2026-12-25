import { describe, expect, it } from "vitest";

import { SUPPORTED_LOCALES } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

import { matchWithLabel, recipientCopy, recipientMatchNote, recipientTitle, typeOfLabel } from "../copy";

describe("받은 사람 화면 글", () => {
  it.each(["지민", "현우", "하늘", "Sam"])("한국어는 %s 뒤에 「님」 을 붙이고 받침에 맞는 조사를 쓴다", (name) => {
    expect(typeOfLabel("ko", name)).toBe(`${name}님의 유형`);
    expect(matchWithLabel("ko", name)).toBe(`${name}님과 내 궁합 보기`);
  });

  it("닉네임이 없으면 「이 사람」 이다", () => {
    for (const none of [undefined, ""]) {
      expect(typeOfLabel("ko", none)).toBe("이 사람의 유형");
      expect(matchWithLabel("ko", none)).toBe("이 사람과 내 궁합 보기");
      expect(recipientTitle("ko", none, "교차운세 결과")).toBe("교차운세 결과");
    }
  });

  it("영어 제목은 받은 사람을 결과 주인으로 부르지 않는다", () => {
    expect(recipientTitle("en", "Jimin", "Crossfate results")).toBe("Jimin's fortune");
  });

  it.each(SUPPORTED_LOCALES)("%s: 이름 자리가 모두 채워지고 다른 언어 글이 섞이지 않는다", (locale) => {
    const shown = [
      recipientTitle(locale, "Sam", ""),
      typeOfLabel(locale, "Sam"),
      matchWithLabel(locale, "Sam"),
      ...Object.entries(recipientCopy(locale)).flatMap(([key, text]) => (/Named$|WithName$/.test(key) ? [] : [text])),
    ];
    for (const text of shown) {
      expect(text).not.toBe("");
      expect(text).not.toMatch(/[{}]/);
      if (locale !== "ko") expect(text).not.toMatch(/[가-힣]/);
    }
    for (const text of shown.slice(0, 3)) expect(text).toContain("Sam");
  });

  it.each(SUPPORTED_LOCALES)("%s: 안내 줄은 첫 조각만 바뀌고 가격 조각은 남는다", (locale) => {
    const makerNote = getMessages(locale).ui.result.matchCtaNote;
    const segments = makerNote.split(" · ");
    expect(segments, "가격 조각이 하나 있다").toHaveLength(2);
    expect(recipientMatchNote(locale, makerNote)).toBe(`${recipientCopy(locale).matchNote} · ${segments[1]}`);
    expect(recipientMatchNote(locale, segments[0]!)).toBe(recipientCopy(locale).matchNote);
  });
});

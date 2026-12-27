import { describe, expect, it } from "vitest";

import { splitNoticeSentences } from "@/components/forms/PrivacySummary";

import { isAppLocale, SUPPORTED_LOCALES } from "../config";
import { fmt } from "../format";
import { friendBoardCopy, sendCopyOf } from "../friend-board";
import dictionary from "../friend-board.json";
import { getMessages } from "../messages";

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;

function texts(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  return Object.entries(value as object).flatMap(([key, child]) => texts(child, path ? `${path}.${key}` : key));
}

describe("친구 궁합판의 글", () => {
  it.each(LOCALES)("%s: 빈 글이 없고 채우지 않은 자리표시가 남지 않는다", (locale) => {
    const all = texts(dictionary[locale]);
    expect(all.map(([key]) => key)).toEqual(texts(dictionary.ko).map(([key]) => key));
    for (const [key, text] of all) {
      expect(text.trim(), key).not.toBe("");
      expect(fmt(text, { name: "Sam", count: 3, month: 3, day: 15, date: "March 15" }), key).not.toMatch(/[{}[\]]/);
      if (locale !== "ko") expect(text, key).not.toMatch(/[가-힣]/);
    }
  });

  it("화면이 있는 언어는 그 언어로, 글이 없는 언어는 영어로 읽는다", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const expected = isAppLocale(locale) ? dictionary[locale] : dictionary.en;
      expect(friendBoardCopy(locale), locale).toBe(expected);
    }
  });

  it("보내기 단추에는 보내기 글만 넘긴다", () => {
    expect(Object.keys(sendCopyOf(dictionary.ko)).sort()).toEqual(["copyAria", "copyFailed", "linkCopied", "send", "textCopied"]);
  });

  it.each(LOCALES)("%s: 생일 화면이 알리는 보관과 허락과 별명 문장을 그대로 싣는다", (locale) => {
    const [, stored, , nickname, permission] = splitNoticeSentences(getMessages(locale).ui.birth.privacyNote);
    const copy = dictionary[locale];
    expect(copy.guestNotice).toContain(stored);
    expect(copy.guestNotice).toContain(permission);
    expect(copy.ownerNotice).toContain(stored);
    expect(copy.guestNote).toContain(nickname);
  });

  it.each([
    ["현님", "현님과 궁합을 봤어요.", "현님은 벌써 들어 있어요."],
    ["지민님", "지민님과 궁합을 봤어요.", "지민님은 벌써 들어 있어요."],
    ["이름을 안 적은 사람", "이름을 안 적은 사람과 궁합을 봤어요.", "이름을 안 적은 사람은 벌써 들어 있어요."],
    ["초대한 사람", "초대한 사람과 궁합을 봤어요.", "초대한 사람은 벌써 들어 있어요."],
    ["두리", "두리와 궁합을 봤어요.", "두리는 벌써 들어 있어요."],
  ])("한국어는 %s 뒤에 맞는 조사를 쓴다", (name, lead, already) => {
    expect(fmt(dictionary.ko.leadOne, { name })).toContain(lead);
    expect(fmt(dictionary.ko.guestBody, { name })).toContain(already);
    expect(fmt(dictionary.ko.guestTell, { name })).toBe(`${name}에게 이 궁합 보내기`);
  });
});

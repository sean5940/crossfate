/** 신살 열세 쪽의 글 규칙이다. 근거 없는 말과 겁주는 말이 다시 들어오지 않게 막는다. */
import { describe, expect, it } from "vitest";

import { BOOKS } from "../books";
import { SINSAL_INDEX } from "../index-page";
import { GROUP_LABELS, SINSAL_KINDS } from "../kinds";
import { SINSAL_PAGES, type SinsalPage } from "../pages";
import { SINSAL_IDS } from "@crossfate/engines/sinsal";
import { CARD_ID, CARD_SLUGS } from "@/lib/sinsal/cards";

const bodyOf = (page: SinsalPage): string[] => [
  ...page.answer,
  ...page.meaning,
  ...page.find,
  ...page.book,
  ...page.myth,
  ...page.scene,
  ...page.near.map(({ difference }) => difference),
];
const pages = CARD_SLUGS.map((slug) => ({ slug, page: SINSAL_PAGES[slug] }));
const kindTexts = [...Object.values(SINSAL_KINDS).flatMap(({ short, rule }) => [short, rule]), ...Object.values(GROUP_LABELS).flatMap(({ name, note }) => [name, note])].filter((text) => text !== undefined);
const everything = [...pages.flatMap(({ page }) => [page.title, page.description, ...bodyOf(page)]), ...kindTexts, ...Object.values(SINSAL_INDEX)];

/** 겁주는 말, 권하는 말, 우리를 내세우는 말, 화면에 드러내지 않는 내부 말이다. */
const FORBIDDEN = [
  "부적", "개운", "굿을", "액막이", "조심하세요", "주의하세요", "불행", "저주", "단명", "이혼", "사망", "암에", "수술", "의사", "간호", "침술", "직업이 좋",
  "정확한", "정확하게", "진짜", "완벽", "최고", "소축", "교차 비교", "체계", "에너지", "기운", "재물운", "시너지", "여러분", "당신",
];

describe("글", () => {
  it("제목과 설명이 열세 쪽 모두 다르고 제목은 이름으로 시작한다", () => {
    const heads = [...pages.map(({ page }) => page), SINSAL_INDEX];
    expect(new Set(heads.map(({ title }) => title)).size).toBe(13);
    expect(new Set(heads.map(({ description }) => description)).size).toBe(13);
    for (const { page } of pages) expect(page.title.startsWith(page.name)).toBe(true);
    for (const { description } of heads) expect(description.length, description).toBeLessThanOrEqual(90);
  });

  it("같은 문장을 두 번 쓰지 않는다", () => {
    const seen = new Map<string, string>();
    for (const text of everything) {
      for (const sentence of text.split(/(?<=[.?])\s+/)) {
        if (sentence.length < 12) continue;
        expect(seen.get(sentence), sentence).toBeUndefined();
        seen.set(sentence, text);
      }
    }
  });

  it.each(FORBIDDEN)("「%s」 를 쓰지 않는다", (word) => {
    expect(everything.filter((text) => text.includes(word))).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍지 않고 이모지와 한자를 섞지 않는다", () => {
    expect(everything.filter((text) => /[가-힣](고|며|면서|지만|는데|니까|아서|어서),/.test(text))).toEqual([]);
    expect(everything.filter((text) => /\p{Extended_Pictographic}|\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it("짐작하는 맺음은 한 쪽에 한 번까지다", () => {
    for (const { page } of pages) {
      expect(bodyOf(page).join(" ").match(/수 있어요|도 몰라요|수도 있어요/g)?.length ?? 0, page.name).toBeLessThanOrEqual(1);
    }
  });

  it("글자를 늘어놓을 때 「신」 은 천간인지 지지인지 밝힌다", () => {
    const bare = /(?<!천간 |지지 )(?<![가-힣])신·|·신(?![가-힣])/;
    expect(everything.filter((text) => bare.test(text))).toEqual([]);
  });
});

describe("겹침", () => {
  /** 이어진 다섯 어절의 묶음이다. */
  const runs = (page: SinsalPage): Set<string> => {
    const words = bodyOf(page).join(" ").split(/\s+/);
    return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(" ")));
  };

  it("어느 두 쪽의 본문도 이어진 다섯 어절이 겹치지 않는다", () => {
    for (const [index, { slug, page }] of pages.entries()) {
      for (const other of pages.slice(index + 1)) {
        const theirs = runs(other.page);
        const same = [...runs(page)].filter((run) => theirs.has(run));
        expect(same, `${slug}, ${other.slug}`).toEqual([]);
      }
    }
  });
});

describe("이름표", () => {
  it("서른두 이름이 모두 있고 뜻 쪽이 있는 열둘만 규칙 줄이 없다", () => {
    expect(Object.keys(SINSAL_KINDS).sort()).toEqual([...SINSAL_IDS].sort());
    const cards = new Set(Object.values(CARD_ID));
    for (const id of SINSAL_IDS) {
      const { rule, short } = SINSAL_KINDS[id];
      expect(rule === undefined, id).toBe(cards.has(id));
      expect(short !== undefined, id).toBe(cards.has(id));
    }
    for (const slug of CARD_SLUGS) expect(SINSAL_KINDS[CARD_ID[slug]].name).toBe(SINSAL_PAGES[slug].name);
  });

  it("이웃 패는 셋이고 자기 자신이 없으며 출처는 하나 넘게 있다", () => {
    for (const { slug, page } of pages) {
      const near = page.near.map((item) => item.slug);
      expect(new Set(near).size).toBe(3);
      expect(near).not.toContain(slug);
      expect(page.sources.length).toBeGreaterThan(0);
      for (const id of page.sources) expect(new URL(BOOKS[id].url).protocol).toBe("https:");
    }
  });
});

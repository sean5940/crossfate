import { describe, expect, it } from "vitest";

import { GUIDE_TRANSLATIONS } from "@/content/guides/translations";

import { guideCopyUnits } from "../guide-copy";
import { guidesOf } from "../guide-routing";
import { getGuideArticles } from "../guide-source";
import { GUIDE_LANGS, type GuideBlock } from "../guide-types";
import { GUIDE_UI_COPY } from "../guide-ui-copy";
import { validateGuideArticles } from "../guide-validate";

const ko = guidesOf(getGuideArticles(), "ko");
const translated = GUIDE_LANGS.filter((lang) => lang !== "ko" && lang !== "en");

/** 번역해도 같아야 하는 것이다. 표는 크기, 링크는 가리키는 쪽까지 본다. 읽은 자료의 수는 언어마다 달라도 된다. */
function shapeOf(block: GuideBlock): string {
  if (block.kind === "table") return `table ${block.head.length}x${block.rows.length}`;
  if (block.kind === "link") return `link ${block.to}`;
  return block.kind;
}

describe.each(translated)("%s 해설 글", (lang) => {
  const articles = guidesOf(getGuideArticles(), lang);

  it("한국어와 같은 글이 같은 차례로 있고 글마다 구획 짜임이 같다", () => {
    expect(articles.map((a) => a.slug)).toEqual(ko.map((a) => a.slug));
    articles.forEach((article, index) => {
      expect(article.body.map(shapeOf), article.slug).toEqual(ko[index]!.body.map(shapeOf));
    });
  });

  it("글 규칙을 지키고 빈 글과 한글이 없다", () => {
    expect(validateGuideArticles(articles)).toEqual([]);
    const units = articles.flatMap(guideCopyUnits);
    expect(units.filter((unit) => unit.text.trim() === "" || /[가-힣]/.test(unit.text))).toEqual([]);
  });

  it("고정 문구의 칸이 한국어와 같다", () => {
    expect(Object.keys(GUIDE_UI_COPY[lang]).sort()).toEqual(Object.keys(GUIDE_UI_COPY.ko).sort());
    expect(GUIDE_TRANSLATIONS[lang].relatedTitle).not.toBe("");
    expect(GUIDE_TRANSLATIONS[lang].indexDescription).toMatch(/^[^가-힣]+$/);
  });
});

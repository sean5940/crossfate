// 해설 글과 고정 화면 문구가 docs/conventions.md 의 금지어·AI 투 규칙을 지키는지 본다.
// 이름이 'guide copy ' 로 시작하는 테스트는 인수 테스트(TC-026·052)가 자식 vitest 로 돌려 이름으로 집계한다. 이름을 바꾸지 않는다.
import { expect, it } from "vitest";

import { conventionsCopyCheck, guideCopyUnits, guideCopyViolations, uiCopyUnits } from "../guide-copy";
import { getGuideArticles } from "../guide-source";
import { GUIDE_INDEX_DESCRIPTION } from "../guide-ui-copy";

const articles = getGuideArticles();
const check = conventionsCopyCheck();

for (const article of articles) {
  it(`guide copy ${article.lang}/${article.slug}`, () => {
    const found = guideCopyViolations([article], check).map((v) => `${v.unit.id}: ${v.reason}`);
    // 보고 파일의 실패 메시지는 비교 내용을 줄여 담으므로 위반 규칙을 메시지에 직접 적는다.
    expect(found, found.join("; ")).toEqual([]);
  });
}

it("guide copy target count", () => {
  const keys = new Set(articles.map((a) => `${a.lang}/${a.slug}`));
  expect(keys.size, "같은 언어에 같은 slug 가 겹치면 글별 테스트 이름이 겹쳐 대상 수가 줄어든다").toBe(articles.length);
  expect(articles.flatMap((a) => guideCopyUnits(a)).length).toBeGreaterThanOrEqual(articles.length * 3);
});

for (const lang of ["ko", "en"] as const) {
  it(`guide copy ui ${lang}`, () => {
    const units = uiCopyUnits(lang);
    expect(units.length).toBe(15);
    const description = { id: `index description ${lang}`, text: GUIDE_INDEX_DESCRIPTION[lang], lang };
    const found = [...units, description].flatMap((unit) => check(unit).map((reason) => `${unit.id}: ${reason}`));
    expect(found, found.join("; ")).toEqual([]);
  });
}

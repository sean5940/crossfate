/** 산통 뽑기 화면 아래의 읽을 글을 서버 HTML 로 본다. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { santongExpressions } from "@/content/expressions";
import { OMIKUJI_HIDDEN_TERMS, OMIKUJI_SLIP_GRADE_LABELS_V2 } from "@/content/omikuji/slips-v2.ko";
import { SANTONG_LOCALES } from "@/i18n/santong-locales";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { OMIKUJI_SLIP_GRADE_VALUES } from "@/server/omikuji/grades";

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { SantongGuide } from "../SantongGuide";

const textOf = (html: string) => html.replace(/<[^>]+>/g, "\n").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

describe.each(SANTONG_LOCALES)("산통 안내(%s)", (locale) => {
  const html = renderToStaticMarkup(<SantongGuide locale={locale} />);

  it("등급 열 개의 이름이 결과 화면과 같고 뜻이 저마다 있다", () => {
    const rows = [...html.matchAll(/<tr><th scope="row"[^>]*>([^<]+).*?<td[^>]*>([^<]*)<\/td><\/tr>/g)].map(([, name, meaning]) => ({ name, meaning }));
    const names = locale === "ko" ? OMIKUJI_SLIP_GRADE_VALUES.map((grade) => OMIKUJI_SLIP_GRADE_LABELS_V2[grade].ko) : OMIKUJI_SLIP_GRADE_VALUES.map((grade) => santongExpressions(locale).grades[grade].name.value);
    expect(rows.map(({ name }) => name)).toEqual(names);
    expect(new Set(rows.map(({ meaning }) => meaning)).size).toBe(10);
    for (const { meaning } of rows) expect(meaning).not.toBe("");
  });

  it("등급이 나오는 비율을 적지 않는다", () => {
    expect(textOf(html)).not.toMatch(/%|\uff05|\ud37c\uc13c\ud2b8/);
  });
});

it("한국어 글은 해요체이고 숨길 낱말이 없다", () => {
  const text = textOf(renderToStaticMarkup(<SantongGuide locale="ko" />));
  for (const line of text.split("\n").filter(Boolean)) expect(findFormalEndings(line), line).toEqual([]);
  for (const term of OMIKUJI_HIDDEN_TERMS) expect(text).not.toContain(term);
});

it("하루 세 번이라는 말은 뽑기 안내 한 곳에만 있다", () => {
  const guide = textOf(renderToStaticMarkup(<SantongGuide locale="ko" />));
  const all = [OMIKUJI_DRAW_COPY_KO.intro, OMIKUJI_DRAW_COPY_KO.lead, guide].join("\n");
  expect(all.split("하루 세 번")).toHaveLength(2);
});

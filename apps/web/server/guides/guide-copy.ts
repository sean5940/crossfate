// 해설 글 문구 검사. 테스트와 자식 vitest 에서만 불러 쓴다.
// docs/conventions.md 를 node:fs 로 읽으므로 앱 코드(app/·components/)는 이 파일을 import 하지 않는다(Workers 에는 fs 가 없다).
import { readFileSync } from "node:fs";

import { GUIDE_UI_COPY } from "./guide-ui-copy";
import type { GuideArticle, GuideLang } from "./guide-types";

export interface CopyUnit {
  id: string;
  text: string;
  lang: GuideLang;
  /** 글 문구면 글의 slug, 고정 화면 문구면 없다. */
  slug?: string;
}

export interface CopyViolation {
  unit: CopyUnit;
  /** 규칙 이름("금지어" 또는 "AI 투")으로 시작하는 문장이다. */
  reason: string;
}

export type CopyCheck = (unit: CopyUnit) => readonly string[];

/**
 * 영어 AI 투 표현 목록이다. docs/conventions.md 7번 섹션 「사용자 노출 문구 규약」 표의 영어 줄을 같은 순서로 옮겼다.
 * 대소문자를 무시하고 구절 단위로 찾는다. 낱말 하나("unlock")를 넣으면 실제 글에서 오탐이 나므로 구절만 둔다.
 * 규약 표를 바꾸면 여기와 인수 시험(copy-check.test.ts)의 목록도 함께 고친다.
 */
export const EN_AI_TONE_PHRASES: readonly string[] = [
  "unlock your potential",
  "embark on a journey",
  "delve into",
  "in today's fast-paced world",
  "it's important to note",
  "navigate the complexities",
  "harness the power",
  "rich tapestry",
  "elevate your",
  "the stars align",
];

/** 금지어 표에 있지만 글이 이름으로 말해야 하는 체계 이름이라 금지어에서 뺀다. */
const GUIDE_BANNED_EXEMPT: readonly string[] = ["사주는", "수비학"];

/** 고정 문구라 검사 전에 지우는 한 줄이다(UXDR-0010). 이 안의 `체계` 는 금지어가 아니다. */
const FIXED_COPY: readonly string[] = ["체계별 비교"];

export function guideCopyUnits(article: GuideArticle): readonly CopyUnit[] {
  const base = `${article.lang}/${article.slug}`;
  const make = (part: string, text: string): CopyUnit => ({ id: `${base}#${part}`, text, lang: article.lang, slug: article.slug });
  const units = [make("title", article.title), make("summary", article.summary), make("shortAnswer", article.shortAnswer)];
  article.body.forEach((block, index) => {
    if (block.kind === "compare") {
      block.rows.forEach((row, rowIndex) => {
        units.push(make(`body${index}.row${rowIndex}.system`, row.system));
        units.push(make(`body${index}.row${rowIndex}.basedOn`, row.basedOn));
        units.push(make(`body${index}.row${rowIndex}.looksAt`, row.looksAt));
      });
    } else if (block.kind === "table") {
      units.push(make(`body${index}.caption`, block.caption));
      block.head.forEach((cell, column) => units.push(make(`body${index}.head${column}`, cell)));
      block.rows.forEach((row, rowIndex) => row.forEach((cell, column) => units.push(make(`body${index}.row${rowIndex}.${column}`, cell))));
    } else if (block.kind === "sources") {
      block.items.forEach(({ text }, item) => units.push(make(`body${index}.source${item}`, text)));
    } else {
      units.push(make(`body${index}`, block.text));
    }
  });
  return units;
}

export function uiCopyUnits(lang: GuideLang): readonly CopyUnit[] {
  return Object.entries(GUIDE_UI_COPY[lang]).map(([key, text]) => ({ id: `ui ${lang}/${key}`, text, lang }));
}

export function guideCopyViolations(articles: readonly GuideArticle[], check: CopyCheck = conventionsCopyCheck()): readonly CopyViolation[] {
  return articles.flatMap((article) =>
    guideCopyUnits(article).flatMap((unit) => check(unit).map((reason) => ({ unit, reason }))),
  );
}

function backticked(cell: string): string[] {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? "");
}

/** 사용자 노출 문구 규약 표에서 금지어 낱말과 AI 투 낱말을 뽑는다. 하나라도 못 뽑으면 던진다. */
export function parseConventionsWords(markdown: string): { banned: readonly string[]; aiTone: readonly string[] } {
  let banned: string[] = [];
  let aiTone: string[] = [];
  for (const line of markdown.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").map((c) => c.trim());
    const surface = cells[1] ?? "";
    const words = backticked(cells[2] ?? "");
    if (surface.startsWith("개인 결과 유형 한 줄")) banned = words.filter((w) => !GUIDE_BANNED_EXEMPT.includes(w));
    if (surface.startsWith("결과 겉면(유형 설명")) aiTone = words;
  }
  if (banned.length === 0) throw new Error("docs/conventions.md 에서 금지어 낱말을 뽑지 못했다");
  if (aiTone.length === 0) throw new Error("docs/conventions.md 에서 AI 투 낱말을 뽑지 못했다");
  return { banned, aiTone };
}

export function conventionsCopyCheck(): CopyCheck {
  const { banned, aiTone } = parseConventionsWords(readFileSync(new URL("../../../../docs/conventions.md", import.meta.url), "utf8"));
  return (unit) => {
    if (unit.lang === "en") {
      const lower = unit.text.toLowerCase();
      return EN_AI_TONE_PHRASES.filter((p) => lower.includes(p.toLowerCase())).map((p) => `AI 투 표현: ${p}`);
    }
    const text = FIXED_COPY.reduce((rest, phrase) => rest.split(phrase).join(""), unit.text);
    return [
      ...banned.filter((w) => text.includes(w)).map((w) => `금지어: ${w}`),
      ...aiTone.filter((w) => text.includes(w)).map((w) => `AI 투 표현: ${w}`),
    ];
  };
}

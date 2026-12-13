// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 화면을 렌더해 근거 보기의 출처 줄을 읽는다(ADR-0040 6절, AC-epic-20261115-i2-001·004).
// 부르는 시험이 `server-only`·`next/headers`·`next/navigation`·`@/lib/db`(epic-20261104/fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";
import type { Locale as AppLocale } from "@crossfate/narrate";
import { renderToReadableStream } from "react-dom/server";

import { resultPageElement } from "@/components/result-layout/result-page-element";
import { AUDIT_SYSTEM_ATTR, sourceNoteUxKey } from "@/components/result-layout/ux-key";
import { creatorCookieHeader } from "@/server/result-view/creator-check";

import { TARGET_TRAIT_AXES } from "@/server/result-view/fixed-judgments";
import { selectReactionItemsFor } from "@/server/result-view/reaction-items";
import { buildReadingBundle } from "@/server/result-view/result-reading";
import { traitAxisOfSource } from "@/server/result-view/timing-item";
import type { TraitAxis } from "@/server/result-view/timing-item";

import { setFixtureCookieHeader } from "./epic-20261104/fixtures";
import { JUDGMENT_GOLDEN_PATH } from "./judgment-golden";
import { REGRESSION_BASE_PATH, REGRESSION_FIXTURE_INPUTS, REGRESSION_REFERENCE_TIME } from "./judgment-regression";
import type { RegressionSnapshot } from "./judgment-regression";

export interface SourceNoteObservation {
  /** `data-audit-system` 값. */
  system: string;
  /** `source_judgment` 글. 판정 이름을 안 보이는 화면이면 null. */
  judgmentName: string | null;
  /** `source_title`·`source_gist` 글. 문헌 출처가 아니면 null. */
  title: string | null;
  gist: string | null;
  /** `self_interpretation` 글. 자체 해석이 아니면 null. */
  selfInterpretation: string | null;
}

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(fixed-judgment-screen.ts 와 같은 방식).
interface HtmlDom {
  window: { document: Document; close(): void };
}

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * 렌더 HTML 의 출처 줄을 문서 순서로 읽는다. 접힌 근거 보기의 `hidden` 본문도 읽는다.
 * 출처 줄이 하나도 없으면 빈 목록이다.
 */
export function observeSourceNotesHtml(html: string): readonly SourceNoteObservation[] {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => HtmlDom };
  const { window } = new JSDOM(html);
  try {
    const keyed = (parent: Element, element: Parameters<typeof sourceNoteUxKey>[0]): string | null => {
      const found = parent.querySelector(`[data-ux-key="${sourceNoteUxKey(element)}"]`);
      return found === null ? null : (found.textContent ?? "").trim();
    };
    return Array.from(window.document.querySelectorAll(`[data-ux-key="${sourceNoteUxKey("source_note")}"]`)).map(
      (note) => ({
        system: note.getAttribute(AUDIT_SYSTEM_ATTR) ?? "",
        judgmentName: keyed(note, "source_judgment"),
        title: keyed(note, "source_title"),
        gist: keyed(note, "source_gist"),
        selfInterpretation: keyed(note, "self_interpretation"),
      }),
    );
  } finally {
    window.close();
  }
}

/**
 * 결과 페이지를 렌더해 근거 보기의 출처 줄을 문서 순서로 읽는다.
 * `creator` 는 만든 브라우저(소유 쿠키 있음)와 다른 브라우저(쿠키 없음)를 가른다.
 */
export async function observeSourceNotes(input: {
  resultId: string;
  locale: AppLocale;
  creator: boolean;
}): Promise<readonly SourceNoteObservation[]> {
  setFixtureCookieHeader(input.creator ? await creatorCookieHeader([input.resultId]) : "");
  const stream = await renderToReadableStream(await resultPageElement(input.locale, input.resultId));
  await stream.allReady;
  return observeSourceNotesHtml(await new Response(stream).text());
}

/**
 * 판정 골든 케이스의 입력, 이어서 회귀 픽스처 입력 가운데 그 판정의 문장이 결과에 나오는 첫 픽스처다.
 * 나오는지는 회귀 기준 파일의 판정 값(`judgmentValueOf` 가 뽑은 값)이 null 이 아닌지로 본다. 어느 입력에서도 안 나오면 null 이다.
 * 반환이 동기라 `judgmentValueOf` 를 다시 돌리지 않고 기준 파일을 읽는다.
 */
export function fixtureShowingSystem(system: string): { inputId: string; input: BirthInput } | null {
  const base = JSON.parse(readFileSync(resolve(REPO_ROOT, REGRESSION_BASE_PATH), "utf8")) as {
    snapshots: Record<string, Record<string, RegressionSnapshot>>;
  };
  const golden = JSON.parse(
    readFileSync(resolve(REPO_ROOT, "apps/web/test-support/__fixtures__/judgment-golden.json"), "utf8"),
  ) as { system: string; input: BirthInput }[];
  const goldenInputs = new Set(golden.filter((item) => item.system === system).map((item) => JSON.stringify(item.input)));
  const ordered = [
    ...REGRESSION_FIXTURE_INPUTS.filter(({ input }) => goldenInputs.has(JSON.stringify(input))),
    ...REGRESSION_FIXTURE_INPUTS,
  ];
  const found = ordered.find(({ id }) => (base.snapshots[id]?.ko?.judgments[system] ?? null) !== null);
  return found === undefined ? null : { inputId: found.id, input: found.input };
}

/**
 * 골든 픽스처 가운데 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축 항목이 든 첫 픽스처(ADR-0063 6절).
 * 골든 입력을 `REGRESSION_FIXTURE_INPUTS` 순서로 돌며 한국어 결과를 기준 시각 R0 로 만들어 반응 항목을 고른다.
 * 대상 성격 축이 없거나 어느 골든 픽스처에도 그 축 항목이 없으면 null 이다(AC-epic-20261115-i3-redo-007).
 */
export function fixtureWithTargetReaction(): { inputId: string; input: BirthInput; axis: TraitAxis } | null {
  if (TARGET_TRAIT_AXES.length === 0) return null;
  const golden = JSON.parse(readFileSync(resolve(REPO_ROOT, JUDGMENT_GOLDEN_PATH), "utf8")) as { input: BirthInput }[];
  const goldenInputs = new Set(golden.map((item) => JSON.stringify(item.input)));
  for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
    if (!goldenInputs.has(JSON.stringify(input))) continue;
    const { reading } = buildReadingBundle(input, "ko", REGRESSION_REFERENCE_TIME);
    for (const item of selectReactionItemsFor(reading.personality)) {
      const axis = traitAxisOfSource(item.source);
      if (TARGET_TRAIT_AXES.includes(axis)) return { inputId: id, input, axis };
    }
  }
  return null;
}

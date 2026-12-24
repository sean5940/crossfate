// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SourceNote } from "@/components/result-layout/SourceNote";
import type { CopyLocale } from "@/i18n/config";
import type { SourceNoteModel } from "@/server/result-view/source-notes";

const KEY = "ux.epic_20261115_i2.01";

function render(note: SourceNoteModel, locale: CopyLocale = "ko"): Element | null {
  const html = renderToStaticMarkup(<SourceNote note={note} locale={locale} />);
  return new DOMParser().parseFromString(html, "text/html").querySelector(`[data-ux-key="${KEY}.source_note"]`);
}

function textOf(root: Element | null, element: string): string | null {
  return root?.querySelector(`[data-ux-key="${KEY}.${element}"]`)?.textContent ?? null;
}

const SELF: SourceNoteModel = { system: "axis:B1", judgmentName: "획득 경로", kind: "none" };
const LITERATURE: SourceNoteModel = {
  system: "axis:B1",
  judgmentName: "획득 경로",
  kind: "literature",
  title: "『자평진전』 논재",
  gist: "재성은 일간이 다스리는 오행이에요.",
};

describe("근거 보기 출처 줄", () => {
  it("자체 해석 판정이면 판정 열쇠를 단 줄에 판정 이름과 자체 해석 문장만 나오고 라벨·문헌 이름·요지는 없다", () => {
    const note = render(SELF);
    expect(note?.getAttribute("data-audit-system")).toBe("axis:B1");
    expect(textOf(note, "source_judgment")).toBe("획득 경로");
    expect(textOf(note, "self_interpretation")).toBe(
      "이 풀이는 이름 있는 명리 문헌에서 규칙을 찾지 못해 교차운세 자체 해석을 따랐어요.",
    );
    expect([textOf(note, "source_title"), textOf(note, "source_gist")]).toEqual([null, null]);
    expect(note?.textContent).not.toContain("따른 문헌");
  });

  it("문헌 판정이면 Key 없는 라벨 뒤에 문헌 이름과 규칙 요지가 나오고 자체 해석 문장은 없다", () => {
    const note = render(LITERATURE);
    const label = note?.querySelector(`[data-ux-key="${KEY}.source_judgment"]`)?.nextElementSibling;
    expect([label?.textContent, label?.hasAttribute("data-ux-key")]).toEqual(["따른 문헌", false]);
    expect([textOf(note, "source_title"), textOf(note, "source_gist")]).toEqual([
      "『자평진전』 논재",
      "재성은 일간이 다스리는 오행이에요.",
    ]);
    expect(textOf(note, "self_interpretation")).toBeNull();
  });

  it("판정 이름이 없는 모델이면 판정 이름 줄이 없다", () => {
    const note = render({ ...SELF, judgmentName: null });
    expect(note?.querySelector(`[data-ux-key="${KEY}.source_judgment"]`)).toBeNull();
    expect(textOf(note, "self_interpretation")).not.toBeNull();
  });

  it("영어 화면이면 문헌 줄 라벨이 Source 이고 자체 해석 줄은 영어 문장이다", () => {
    const label = render(LITERATURE, "en")?.querySelector(`[data-ux-key="${KEY}.source_judgment"]`)?.nextElementSibling;
    expect(label?.textContent).toBe("Source");
    expect(textOf(render(SELF, "en"), "self_interpretation")).toBe(
      "We couldn't find a rule for this reading in a named saju text, so it follows Crossfate's own interpretation.",
    );
  });
});

// @vitest-environment node
import { JUDGMENT_AUDIT } from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import type { ReadingSentence } from "../result-reading-source";
import { sourceNotesFor } from "../source-notes";

function sentence(system: string, verdict: string, slot = 0): ReadingSentence {
  return { text: `${system} ${verdict} ${slot}`, source: { system, verdict, slot } };
}

const SHOW = { showJudgmentName: true } as const;

function auditRow(system: string): JudgmentAuditRow {
  const row = JUDGMENT_AUDIT.find((r) => r.system === system);
  if (row === undefined) throw new Error(`대조표에 ${system} 행이 없다`);
  return row;
}

describe("sourceNotesFor", () => {
  it("문장 출처가 A1·B1·A1·D 영역 순이면 A1·B1·D 영역 출처 줄이 그 순서로 하나씩 나온다", () => {
    const notes = sourceNotesFor(
      [
        sentence("axis", "A1_positive", 0),
        sentence("axis", "B1_negative", 1),
        sentence("axis", "A1_negative", 2),
        sentence("domain", "D_positive", 3),
      ],
      "ko",
      SHOW,
    );
    expect(notes.map((n) => n.system)).toEqual(["axis:A1", "axis:B1", "domain:D"]);
  });

  it("범위 밖 판정(E2)과 기둥 행과 출처가 없는 행의 문장만 있으면 출처 줄이 하나도 나오지 않는다", () => {
    const base = auditRow("axis:A1");
    const audit = [
      { ...base, system: "axis:A1", area: "pillars", source: null },
      { ...base, system: "axis:A2", source: null },
    ] satisfies JudgmentAuditRow[];
    const notes = sourceNotesFor(
      [sentence("axis", "E2_mid"), sentence("axis", "A1_positive"), sentence("axis", "A2_positive")],
      "ko",
      SHOW,
      audit,
    );
    expect(notes).toEqual([]);
  });

  it("출처가 없는 입력이면 빈 목록이다", () => {
    expect(sourceNotesFor([], "ko", SHOW)).toEqual([]);
  });

  it("자체 해석 행의 한국어 출처 줄은 판정 이름 name 을 싣고 제목과 요지를 싣지 않는다", () => {
    const [note] = sourceNotesFor([sentence("axis", "B1_positive")], "ko", SHOW);
    expect(note).toEqual({ system: "axis:B1", judgmentName: "획득 경로", kind: "none" });
  });

  it("자체 해석 행의 영어 출처 줄은 판정 이름으로 nameEn 을 싣는다", () => {
    const [note] = sourceNotesFor([sentence("axis", "B1_positive")], "en", SHOW);
    expect(note).toEqual({ system: "axis:B1", judgmentName: "Way of earning", kind: "none" });
  });

  it("판정 이름을 보이지 않는 옵션이면 출처 줄의 판정 이름이 null 이다", () => {
    const [note] = sourceNotesFor([sentence("axis", "B1_positive")], "ko", { showJudgmentName: false });
    expect(note).toMatchObject({ system: "axis:B1", judgmentName: null });
  });

  describe("출처가 문헌인 행", () => {
    const literature = {
      ...auditRow("axis:B1"),
      source: {
        kind: "literature",
        title: { ko: "『자평진전』", en: "Ziping Zhenquan" },
        locator: { ko: "논재", en: "On Wealth" },
        edition: "테스트 판본",
        gist: { ko: "재성은 일간이 다스리는 오행이에요.", en: "Wealth is the element the Day Master controls." },
      },
    } satisfies JudgmentAuditRow;

    it("한국어 출처 줄은 서명과 장절을 공백으로 이은 제목과 한국어 요지를 싣는다", () => {
      const [note] = sourceNotesFor([sentence("axis", "B1_positive")], "ko", SHOW, [literature]);
      expect(note).toEqual({
        system: "axis:B1",
        judgmentName: "획득 경로",
        kind: "literature",
        title: "『자평진전』 논재",
        gist: "재성은 일간이 다스리는 오행이에요.",
      });
    });

    it("영어 출처 줄은 영어 제목과 영어 요지를 싣는다", () => {
      const [note] = sourceNotesFor([sentence("axis", "B1_positive")], "en", SHOW, [literature]);
      expect(note).toEqual({
        system: "axis:B1",
        judgmentName: "Way of earning",
        kind: "literature",
        title: "Ziping Zhenquan On Wealth",
        gist: "Wealth is the element the Day Master controls.",
      });
    });
  });
});

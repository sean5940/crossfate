/**
 * 필수 게이트(비인수) 시험이다 (ADR-0048 2.1~2.3·6절, TC-omikuji-draw-i6-001·002 의 구조 회귀 쪽).
 * 저장 영역이 음수 여백이나 부모 간격으로 되돌아가지 않는지, 간격 판정 함수가 8px 에서 허용 1px 만 통과시키는지 본다.
 * 인수 시험은 `test/acceptance/omikuji-draw-i6/` 에 있다. 이 파일은 CI 필수 게이트가 구조 회귀를 막게 하려는 것이다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { SAVE_GAP_PX, SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass } from "@/components/omikuji/save-gap";
import { gapBetween, saveGapVerdict, type SaveGapRow } from "@/scripts/qa/save-gap-check";

const SAVE_BUTTON_SOURCE = readFileSync(fileURLToPath(new URL("../../../components/omikuji/OmikujiSaveButton.tsx", import.meta.url)), "utf8");

describe("omikuji save gap classes add no negative margin", () => {
  it("margin class helpers never emit a negative margin", () => {
    expect(SAVE_NOTE_MARGIN_CLASS).toBe("mt-2");
    expect(saveStatusMarginClass(true)).toBe("mt-2");
    expect(saveStatusMarginClass(false)).toBe("");
    for (const cls of [SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass(true), saveStatusMarginClass(false)]) {
      expect(cls.includes("-mt-"), `클래스 ${JSON.stringify(cls)}`).toBe(false);
      expect(/(^|\s)-m/.test(cls), `클래스 ${JSON.stringify(cls)} 의 음수 여백`).toBe(false);
    }
  });

  it("save area source has no negative margin or parent spacing class", () => {
    // 주석은 설명에 클래스 이름을 쓸 수 있어 빼고 코드만 본다.
    const code = SAVE_BUTTON_SOURCE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code.match(/(^|[\s"'`])-m[trblxy]?-\S*/g), "음수 여백 클래스").toBeNull();
    expect(code.match(/(^|[\s"'`])space-[xy]-\S*/g), "space-x·space-y 클래스").toBeNull();
    expect(code.match(/(^|[\s"'`])gap(-[xy])?-\S*/g), "gap 클래스").toBeNull();
  });

  it("save area keeps the status paragraph always in the DOM after the button and before the note", () => {
    const button = SAVE_BUTTON_SOURCE.indexOf("save_image");
    const status = SAVE_BUTTON_SOURCE.indexOf("save_status");
    const note = SAVE_BUTTON_SOURCE.indexOf("save_note");
    expect(button).toBeGreaterThan(-1);
    expect(status).toBeGreaterThan(button);
    expect(note).toBeGreaterThan(status);
    expect(SAVE_BUTTON_SOURCE).toContain("saveStatusMarginClass(statusText !== null)");
    expect(SAVE_BUTTON_SOURCE).toContain("SAVE_NOTE_MARGIN_CLASS");
  });
});

describe("omikuji save gap verdict judges widths", () => {
  const row = (width: number, gap: number, overflow = false): SaveGapRow => ({ width, gap, overflow });

  it("gapBetween subtracts the upper bottom from the lower top", () => {
    expect(gapBetween(100, 108)).toBeCloseTo(8, 9);
    expect(gapBetween(100.4, 108.9)).toBeCloseTo(8.5, 9);
    expect(SAVE_GAP_PX).toBe(8);
  });

  it("passes 8, 9 and 7 px with no overflow", () => {
    expect(saveGapVerdict([row(375, 8), row(390, 9), row(1280, 7)])).toEqual({ ok: true, violations: [] });
  });

  it("flags 6 px, 10 px and overflow with one line per width", () => {
    const six = saveGapVerdict([row(375, 6), row(390, 8), row(1280, 8)]);
    expect(six.ok).toBe(false);
    expect(six.violations).toHaveLength(1);
    expect(six.violations[0]).toContain("375");

    const ten = saveGapVerdict([row(375, 8), row(390, 10), row(1280, 8)]);
    expect(ten.violations).toHaveLength(1);
    expect(ten.violations[0]).toContain("390");

    const overflow = saveGapVerdict([row(375, 8), row(390, 8), row(1280, 8, true)]);
    expect(overflow.ok).toBe(false);
    expect(overflow.violations).toHaveLength(1);
    expect(overflow.violations[0]).toContain("1280");

    // 한 폭에 두 위반이 겹쳐도 그 폭의 줄은 하나다.
    const both = saveGapVerdict([row(375, 6, true), row(390, 8), row(1280, 8)]);
    expect(both.violations).toHaveLength(1);

    const twoWidths = saveGapVerdict([row(375, 6), row(390, 8), row(1280, 10)]);
    expect(twoWidths.violations).toHaveLength(2);
  });

  it("treats the 1 px tolerance edges as inclusive and just beyond as a violation", () => {
    expect(saveGapVerdict([row(375, 8.9), row(390, 7.1), row(1280, 8)]).ok).toBe(true);
    expect(saveGapVerdict([row(375, 9.1), row(390, 8), row(1280, 8)]).ok).toBe(false);
  });

  it("does not pass an empty measurement or a non-finite gap", () => {
    const empty = saveGapVerdict([]);
    expect(empty.ok).toBe(false);
    expect(empty.violations.length).toBeGreaterThanOrEqual(1);
    expect(saveGapVerdict([row(375, Number.NaN)]).ok).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import { MOVED_UX_KEYS, uxKeyI6 } from "@/components/omikuji/ux-key";
import { SAVE_GAP_PX, SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass } from "@/components/omikuji/save-gap";
import { gapBetween, saveGapVerdict } from "@/scripts/qa/save-gap-check";

describe("omikuji i6 공용 심볼", () => {
  it("omikuji i6 ux key is exported and moved keys stay unchanged", () => {
    expect(uxKeyI6("02", "save_note")).toBe("ux.omikuji_draw_i6.02.save_note");
    // save_note 는 새 요소 Key 라 옛 문자열이 없다. 옮긴 짝 목록에 더해지지 않는다.
    expect(MOVED_UX_KEYS.some((pair) => pair.to.includes("omikuji_draw_i6"))).toBe(false);
  });

  it("omikuji save gap constants and margin class are filled", () => {
    expect(SAVE_GAP_PX).toBe(8);
    expect(SAVE_NOTE_MARGIN_CLASS).toBe("mt-2");
    expect(saveStatusMarginClass(true)).toBe("mt-2");
    expect(saveStatusMarginClass(false)).toBe("");
  });

  it("omikuji save gap check functions are exported without launching a browser", () => {
    expect(typeof gapBetween).toBe("function");
    expect(typeof saveGapVerdict).toBe("function");
  });
});

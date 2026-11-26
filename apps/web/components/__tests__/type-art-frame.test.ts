import { describe, expect, it } from "vitest";

import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { TYPE_ART_BAND_PX } from "@/lib/design/type-art";

const classes = TYPE_ART_FRAME_CLASS.split(/\s+/);

describe("유형 그림 틀 클래스", () => {
  it("띠 폭 클래스는 하나이고 그 px 값이 화면 그림 띠 폭과 같다", () => {
    const widths = classes.flatMap((c) => /^ring-(\d+)$/.exec(c)?.[1] ?? []);
    expect(widths).toEqual([String(TYPE_ART_BAND_PX)]);
  });

  it("띠 색과 그림 바탕은 lilac 테마 변수로만 칠하고 hex·rgb 색 글자가 없다", () => {
    expect(classes).toEqual(expect.arrayContaining(["bg-[var(--color-lilac)]", "ring-[var(--color-lilac)]"]));
    expect(TYPE_ART_FRAME_CLASS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});

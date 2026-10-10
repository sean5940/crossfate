import { describe, expect, it } from "vitest";

import { copyBook } from "../copy";
import type { Locale } from "../locale";
import { pack } from "../packs";

/*
 * 어색하다고 고친 풀이 문장이 사전에 다시 들어오지 않는지 본다.
 * 고친 곳에 옛 구절이 되살아나는 것을 구절 단위로 막는다.
 */
const KO: Locale = "ko";

// 한국어 풀이 사전 전체에서 문자열을 모두 모은다.
function sentences(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((v) => sentences(v, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((v) => sentences(v, out));
  }
  return out;
}

describe("걷어낸 풀이 문장", () => {
  it("풀이 사전 어디에도 걷어낸 네 문장이 다시 들어오지 않는다", () => {
    const retired: Array<[string, string]> = [
      ["B3 적극 쪽 점", "크게 먹는 판"],
      ["A2 신중 쪽 점", "정확하게 들어가요"],
      ["D3 카드 제목", "알려지면 뛰는 평가"],
      ["E3 카드 본문", "일은 넓히고 돈은 지키는 식으로 따로 정해야 해요"],
    ];
    const all = sentences(pack(KO));
    const hits = retired.flatMap(([where, phrase]) =>
      all.filter((s) => s.includes(phrase)).map(() => `${where}: "${phrase}"`),
    );
    expect(hits).toEqual([]);
  });

  // 제목과 본문에 같은 말이 들어가면 한 카드 안에서 그 말이 두 번 읽힌다.
  it("D3 조심할 카드는 제목과 본문이 '알려지'를 함께 쓰지 않는다", () => {
    const d3 = copyBook(KO).D3;
    expect(d3.splitTitle.includes("알려지") && d3.split.includes("알려지")).toBe(false);
  });
});

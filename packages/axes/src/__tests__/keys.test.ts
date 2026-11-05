import { describe, expect, it } from "vitest";

import { AXES } from "../definitions";
import { SUB_AXIS_IDS, TYPE_KEYS } from "../keys";

// 다섯 칸 각각에 들어갈 수 있는 두 값. 칸 순서는 성향·재물·관계·일·시기다.
const ALLOWED_PARTS: readonly (readonly string[])[] = [
  ["발산", "축적"],
  ["순환", "축적"],
  ["속전", "만전"],
  ["확장", "심화"],
  ["만기", "조기"],
];

describe("소축 id 목록", () => {
  it("소축 정의에서 뽑은 19개와 순서까지 같다", () => {
    expect(SUB_AXIS_IDS).toHaveLength(19);
    expect(SUB_AXIS_IDS).toEqual(AXES.map((axis) => axis.id));
  });
});

describe("유형 키 목록", () => {
  it("서른두 개이고 서로 겹치지 않는다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    expect(new Set(TYPE_KEYS).size).toBe(32);
  });

  it("모든 키가 '-' 로 이은 다섯 방향이고 각 칸에 허용된 값만 쓴다", () => {
    for (const key of TYPE_KEYS) {
      const parts = key.split("-");
      expect(parts, key).toHaveLength(5);
      parts.forEach((part, index) => {
        expect(ALLOWED_PARTS[index], key).toContain(part);
      });
    }
  });
});

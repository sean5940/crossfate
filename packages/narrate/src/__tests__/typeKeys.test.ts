import { TYPE_KEYS as AXES_TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { TYPE_KEYS, typeNames } from "../typeNames";

describe("유형 키 목록", () => {
  it("axes 가 내보낸 서른두 개와 값·순서가 같다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    expect(TYPE_KEYS).toEqual(AXES_TYPE_KEYS);
  });

  it("유형 이름 표의 키 집합과 같다", () => {
    expect(new Set(Object.keys(typeNames("ko")))).toEqual(new Set(TYPE_KEYS));
  });
});

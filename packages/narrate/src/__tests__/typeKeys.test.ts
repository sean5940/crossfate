import { TYPE_KEYS as AXES_TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { TYPE_ART_FILES, TYPE_KEYS, typeNames } from "../typeNames";

describe("유형 키 목록", () => {
  it("axes 가 내보낸 서른두 개와 값·순서가 같다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    expect(TYPE_KEYS).toEqual(AXES_TYPE_KEYS);
  });

  // narrate 의 TYPE_KEYS 는 axes 목록을 그대로 가리키므로 위 단언만으로는 순서를 지키지 못한다.
  // 옮기기 전 목록은 그림 표의 삽입 순서였다. 키마다 고른 그림을 차례로 늘어놓으면 그림 표 순서와 같아야 한다.
  it("키 순서가 그림 표의 삽입 순서와 같다", () => {
    const names = typeNames("ko");
    expect(TYPE_KEYS.map((key) => names[key]?.art)).toEqual(TYPE_ART_FILES);
  });

  it("유형 이름 표의 키 집합과 같다", () => {
    expect(new Set(Object.keys(typeNames("ko")))).toEqual(new Set(TYPE_KEYS));
  });
});

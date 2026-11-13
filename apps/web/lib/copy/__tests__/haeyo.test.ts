/**
 * 해요체 점검의 판정(`findFormalEndings`)을 본다 (TASK-4 V4).
 */
import { describe, expect, it } from "vitest";

import { findFormalEndings } from "../haeyo";

describe("합쇼체 끝맺음 찾기", () => {
  it("문장 끝이 습니다·십시오·받침 ㅂ 뒤 니다·습니까면 그 끝맺음을 하나씩 낸다", () => {
    const matched = ["환불할 수 없습니다.", "확인하십시오.", "이것이 결과입니다.", "괜찮습니까?"].map((text) =>
      findFormalEndings(text).map((ending) => ending.matched),
    );

    expect(matched).toEqual([["습니다"], ["십시오"], ["입니다"], ["습니까"]]);
  });

  it("해요체 문장·문장 중간의 합쇼체 낱말·받침 없는 니다는 위반으로 내지 않는다", () => {
    const counts = ["환불할 수 없어요.", "합니다체 설명을 읽어요.", "「습니다」 꼴", "아니다"].map((text) => findFormalEndings(text).length);

    expect(counts).toEqual([0, 0, 0, 0]);
  });

  it("태그로 감싼 첫 문장이 합쇼체로 끝나면 뒤 문장이 해요체여도 그 문장을 위반으로 낸다", () => {
    const endings = findFormalEndings("<b>둘이 달라야 좋습니다.</b> 둘 다 나서면 부딪혀요.");

    expect(endings).toEqual([{ sentence: "둘이 달라야 좋습니다.", matched: "습니다" }]);
  });
});

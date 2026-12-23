import { describe, expect, it } from "vitest";

import { mainTextOf, typePageTextOf } from "../subtype-plain-renderer";

const page = (header: string) =>
  `<div>${header}<main><nav data-frame-chrome="">메뉴</nav><p>유형  구름을</p><p hidden>접힌 글</p></main></div>`;

const HEADER = '<header data-frame-chrome=""><a href="/">교차운세</a></header>';

describe("기준 파일에 담는 본문 글", () => {
  it("공통 틀은 빼고 접힌 본문은 남긴다", () => {
    expect(mainTextOf(page(HEADER))).toBe("유형 구름을접힌 글");
  });

  it("유형 페이지 글은 틀의 머리에 서비스 이름이 있을 때만 그 이름을 맨 앞에 붙인다", () => {
    expect(typePageTextOf(page(HEADER), "ko")).toBe("교차운세유형 구름을접힌 글");
    expect(typePageTextOf(page('<header data-frame-chrome=""><a href="/">다른 이름</a></header>'), "ko")).toBe("유형 구름을접힌 글");
    expect(typePageTextOf(page(""), "ko")).toBe("유형 구름을접힌 글");
  });
});

import { describe, expect, it } from "vitest";

import { TYPE_ART_BAND_PX } from "@/lib/design/type-art";
import { resolveColor } from "@/test-support/legacy-colors";

import {
  bandStyleMismatches,
  boxesMatch,
  EXPECTED_BAND_PX,
  imageResponsePassed,
  LILAC_RGB,
  overflowPassed,
  sizeMatchesAttributes,
} from "../type-art-view-rules";

const NAME_BOX = { x: 120, y: 300, width: 96, height: 24 };

// 브라우저가 낸 계산 스타일 견본이다. 색은 밝은 판 `--color-lilac`(#c9d6e0)을 브라우저가 풀어 쓴 글자 그대로 적었다.
const EMPTY_SHADOW = "rgba(0, 0, 0, 0) 0px 0px 0px 0px";
const LILAC_BACKGROUND = "rgb(201, 214, 224)";
const LILAC_RING = "rgb(201, 214, 224) 0px 0px 0px 4px";
const shadowWith = (ring: string) => [EMPTY_SHADOW, EMPTY_SHADOW, EMPTY_SHADOW, ring, EMPTY_SHADOW].join(", ");

describe("그림 뜨기 전후 유형 이름 상자 견줌", () => {
  it("네 값이 모두 0.5px 안에서 같으면 같은 상자다", () => {
    expect(boxesMatch(NAME_BOX, { ...NAME_BOX, y: NAME_BOX.y + 0.5, height: NAME_BOX.height - 0.5 })).toBe(true);
  });

  it("한 값이라도 1px 달라지면 다른 상자다", () => {
    expect(boxesMatch(NAME_BOX, { ...NAME_BOX, y: NAME_BOX.y + 1 })).toBe(false);
  });

  it("뒤에 상자가 없으면 같지 않다", () => {
    expect(boxesMatch(NAME_BOX, null)).toBe(false);
  });
});

describe("그림 상자와 크기 속성 견줌", () => {
  it("상자 너비·높이가 속성 값과 같으면 통과다", () => {
    expect(sizeMatchesAttributes({ x: 16, y: 80, width: 88, height: 88 }, 88, 88)).toBe(true);
  });

  it("그림이 오기 전 상자가 속성보다 1px 작으면 어긋난다", () => {
    expect(sizeMatchesAttributes({ x: 16, y: 80, width: 87, height: 88 }, 88, 88)).toBe(false);
  });

  it("속성이 비어 있으면 어긋난다", () => {
    expect(sizeMatchesAttributes({ x: 16, y: 80, width: 88, height: 88 }, null, 88)).toBe(false);
  });
});

describe("가로 넘침 판정", () => {
  it("scrollWidth 가 innerWidth 와 같으면 넘치지 않은 것이다", () => {
    expect(overflowPassed(375, 375)).toBe(true);
  });

  it("scrollWidth 가 innerWidth 보다 1 크면 넘친 것이다", () => {
    expect(overflowPassed(376, 375)).toBe(false);
  });
});

describe("그림 주소 응답 판정", () => {
  it("200 이고 Content-Type 이 image/webp 이면 통과다", () => {
    expect(imageResponsePassed({ status: 200, contentType: "image/webp" })).toBe(true);
  });

  it("404 이면 Content-Type 이 맞아도 실패다", () => {
    expect(imageResponsePassed({ status: 404, contentType: "image/webp" })).toBe(false);
  });

  it("200 이어도 Content-Type 이 image/svg+xml 이면 실패다", () => {
    expect(imageResponsePassed({ status: 200, contentType: "image/svg+xml" })).toBe(false);
  });

  it("200 이어도 Content-Type 헤더가 없으면 실패다", () => {
    expect(imageResponsePassed({ status: 200, contentType: null })).toBe(false);
  });
});

describe("그림 바탕과 띠의 계산 스타일 판정", () => {
  it("바탕이 lilac 이고 그림자 한 겹이 lilac 4px 바깥 고리이면 어긋남이 없다", () => {
    expect(bandStyleMismatches({ backgroundColor: LILAC_BACKGROUND, boxShadow: shadowWith(LILAC_RING) })).toEqual([]);
  });

  it("바탕이 lilac 이 아니면 background-color 만 어긋난다", () => {
    expect(bandStyleMismatches({ backgroundColor: "rgb(255, 255, 255)", boxShadow: shadowWith(LILAC_RING) })).toEqual(["background-color"]);
  });

  it("고리가 글자색으로 그려지면 box-shadow 만 어긋난다", () => {
    expect(bandStyleMismatches({ backgroundColor: LILAC_BACKGROUND, boxShadow: shadowWith("rgb(46, 37, 48) 0px 0px 0px 4px") })).toEqual(["box-shadow"]);
  });

  it("고리 폭이 4px 가 아니면 box-shadow 만 어긋난다", () => {
    expect(bandStyleMismatches({ backgroundColor: LILAC_BACKGROUND, boxShadow: shadowWith("rgb(201, 214, 224) 0px 0px 0px 2px") })).toEqual(["box-shadow"]);
  });

  it("기대 색은 전역 CSS 의 밝은 판 --color-lilac 과 같다", () => {
    const hex = `#${LILAC_RGB.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    expect(hex).toBe(resolveColor("--color-lilac", "light"));
  });

  it("기대 띠 폭은 화면 코드의 TYPE_ART_BAND_PX 와 같다", () => {
    expect(EXPECTED_BAND_PX).toBe(TYPE_ART_BAND_PX);
  });
});

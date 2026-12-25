/** 공유 표지 순수 함수의 단위 시험 (ADR-0076 2.4·6절) */
import { describe, expect, it } from "vitest";
import { SHARE_SURFACES, shareClickMethodOf, shareMarkerOf, stripShareMarker, withShareMarker } from "../share-marker";

describe("공유 표지", () => {
  it("share marker appends one surface and keeps other query bytes", () => {
    expect(withShareMarker("/ko/result/a1", "result")).toBe("/ko/result/a1?share=result");
    expect(withShareMarker("https://crossfate.app/en/santong?n=%20a+b&x#top", "omikuji")).toBe(
      "https://crossfate.app/en/santong?n=%20a+b&x&share=omikuji#top",
    );
    // 이미 붙은 표지는 값이 무엇이든 모두 지우고 하나만 남긴다
    expect(withShareMarker("/a?share=match&k=1&share=zzz&share", "group")).toBe("/a?k=1&share=group");
    for (const surface of SHARE_SURFACES) {
      const once = withShareMarker("/a?k=%ED%95%9C", surface);
      expect(withShareMarker(once, surface)).toBe(once);
      expect(stripShareMarker(once)).toBe("/a?k=%ED%95%9C");
    }
  });

  it("표지를 떼면 쿼리가 빌 때 물음표도 없고 이름이 비슷한 조각은 남는다", () => {
    expect(stripShareMarker("/a?share=match#h")).toBe("/a#h");
    expect(stripShareMarker("/a?shared=1&share=match")).toBe("/a?shared=1");
    expect(stripShareMarker("/a?")).toBe("/a?");
  });

  it("값이 네 화면 안인 첫 표지를 읽는다", () => {
    expect(shareMarkerOf("?utm_source=copy&share=group")).toBe("group");
    expect(shareMarkerOf("?share=zzz&share=match&share=group")).toBe("match");
    // 영어 산통 주소의 표지는 뽑기 화면으로 센다.
    expect(shareMarkerOf("?utm_source=santong_share&share=santong")).toBe("omikuji");
    expect(shareMarkerOf("?share=invite")).toBeNull();
    expect(shareMarkerOf("?share=")).toBeNull();
    expect(shareMarkerOf("")).toBeNull();
  });

  it("출처 표지의 수단을 공유 이벤트의 수단으로 옮긴다", () => {
    expect((["kakao", "copy", "native"] as const).map(shareClickMethodOf)).toEqual(["kakao", "link", "system"]);
  });
});

/**
 * 카카오톡 공유에 싣는 값과 서버 쪽 키 읽기를 본다(ADR-0060 2.1 의 1·4).
 * 공유 카드에는 받은 주소만 싣고 utm 표지나 버튼 목록을 덧붙이지 않는다.
 */

import { describe, expect, it } from "vitest";

import { kakaoJsKey, kakaoShareArgs } from "@/lib/share/kakao";

describe("kakaoShareArgs", () => {
  it("buttons 없는 feed 꼴이고 링크 두 칸이 받은 주소 그대로다", () => {
    const args = kakaoShareArgs({ url: "https://crossfate.app/match/x", title: "T", imageUrl: "https://crossfate.app/og.png" });

    expect(args).toEqual({
      objectType: "feed",
      content: {
        title: "T",
        imageUrl: "https://crossfate.app/og.png",
        link: { mobileWebUrl: "https://crossfate.app/match/x", webUrl: "https://crossfate.app/match/x" },
      },
    });
    expect("buttons" in args).toBe(false);
  });

  it("받은 주소에 쿼리가 붙어 있어도 손대지 않는다(표지를 붙이거나 떼는 일은 부르는 쪽 몫이다)", () => {
    const url = "https://crossfate.app/en/result/r1";
    const { content } = kakaoShareArgs({ url, title: "결과", imageUrl: `${url}/opengraph-image` });
    expect([content.link.webUrl, content.link.mobileWebUrl]).toEqual([url, url]);
  });
});

describe("kakaoJsKey", () => {
  it("값이 있으면 그 값이고 빈 문자열이나 칸이 없으면 null 이다", () => {
    expect([kakaoJsKey({ KAKAO_JS_KEY: "k1" }), kakaoJsKey({ KAKAO_JS_KEY: "" }), kakaoJsKey({})]).toEqual(["k1", null, null]);
  });
});

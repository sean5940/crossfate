/**
 * 공유 주소에서 표지(`share`)를 세고 떼는 도우미다. 제품 함수를 쓰지 않아 제품 함수의 잘못을 따로 잡는다.
 *
 * 앞 에픽(epic-20261115-2)의 공유 상자 시험도 `takeMarker`·`expectKakaoWithoutUtm` 을 쓴다.
 * 그 시험의 골든과 utm 단언은 표지를 뗀 주소로 그대로 본다. 표지 말고 다른 글자가 바뀌면 골든 대조가 잡는다.
 */

import { expect } from "vitest";

import { withShareMarker } from "@/lib/share/share-marker";

import type { PressedButton } from "../../epic-20261115-2/support/share-world";

function dropPieces(url: string, drop: (piece: string) => boolean): string {
  const hashAt = url.indexOf("#");
  const hash = hashAt < 0 ? "" : url.slice(hashAt);
  const [path = "", ...rest] = (hashAt < 0 ? url : url.slice(0, hashAt)).split("?");
  const kept = rest.join("?").split("&").filter((piece) => piece !== "" && !drop(piece));
  return `${path}${kept.length > 0 ? `?${kept.join("&")}` : ""}${hash}`;
}

/** 쿼리의 `share` 값을 나온 차례로 낸다. */
export function markersOf(url: string): string[] {
  const query = (url.split("#")[0] ?? "").split("?").slice(1).join("?");
  return query.split("&").filter((piece) => piece.startsWith("share=")).map((piece) => piece.slice("share=".length));
}

export const withoutMarker = (url: string): string => dropPieces(url, (piece) => piece.startsWith("share="));
export const withoutUtm = (url: string): string => dropPieces(url, (piece) => piece.startsWith("utm_"));

/** 나간 링크마다 표지가 하나이고 `withShareMarker` 가 붙이는 자리에 있는지 본 뒤 표지를 뗀 사본을 낸다. */
export function takeMarker(pressed: readonly PressedButton[], surface: "result" | "match" | "group", what: string): PressedButton[] {
  return pressed.map((button) => ({
    ...button,
    sent: button.sent.map((share) => ({
      ...share,
      urls: share.urls.map((url) => {
        const plain = withoutMarker(url);
        expect.soft(markersOf(url), `${what} 「${button.name}」 링크의 share 표지(${url})`).toEqual([surface]);
        expect.soft(url, `${what} 「${button.name}」 링크가 withShareMarker 결과와 글자까지 같다`).toBe(withShareMarker(plain, surface));
        return plain;
      }),
    })),
  }));
}

/** 카카오로 나간 링크에는 utm 이 없다(ADR-0076 2.4). 카카오 버튼은 한 번에 링크를 하나 이상 낸다. */
export function expectKakaoWithoutUtm(pressed: readonly PressedButton[], what: string): void {
  const kakao = pressed.flatMap((button) => button.sent).filter((share) => share.method === "kakao");
  expect.soft(kakao, `${what} 카카오로 나간 항목 수`).toHaveLength(1);
  for (const share of kakao) {
    expect.soft(share.urls.length, `${what} 카카오로 나간 링크 수`).toBeGreaterThan(0);
    for (const url of share.urls) expect.soft(url, `${what} 카카오 링크에 utm_ 이 없다`).not.toContain("utm_");
  }
}

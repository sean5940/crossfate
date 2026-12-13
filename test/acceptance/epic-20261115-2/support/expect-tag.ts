/**
 * 버튼을 눌러 나간 링크가 수단과 캠페인에 맞는 표지를 달았는지 보는 단언 묶음이다(테스트 계획 TC-002~005 공통).
 * `expect.soft` 라서 어긋나도 뒤 단언이 이어진다. 골든 대조와 표지 단언 결과를 한 번에 보려는 것이다.
 */

import { expect } from "vitest";

import type { PressedButton } from "./share-world";
import { TAG_ORDER, expectedTag, splitTag } from "./split-tag";

export type ShareMethodName = "kakao" | "copy" | "native";

/** 「공유」 버튼이 낼 수단이다. 공유 시트가 있으면 native 이고 없어서 복사로 대신하면 copy 다. */
export function shareButtonMethod(navigatorShare: boolean): ShareMethodName {
  return navigatorShare ? "native" : "copy";
}

/**
 * 카카오 버튼 하나를 눌러 나간 링크가 표지 없는 공유 주소 그대로인지 본다(ADR-0060 2.1 의 4).
 * 나간 항목이 정확히 1개이고 수단이 kakao 이며 카드 링크 두 칸(`webUrl`·`mobileWebUrl`)이 모두 `plainUrl` 과 글자까지 같아야 한다.
 */
export function expectPlainKakaoPress(button: PressedButton, plainUrl: string, what: string): void {
  expect.soft(button.sent, `${what} 「${button.name}」 를 누를 때 나간 항목 수`).toHaveLength(1);
  for (const share of button.sent) {
    expect.soft(share.method, `${what} 「${button.name}」 가 나간 수단`).toBe("kakao");
    expect.soft(share.urls, `${what} 「${button.name}」 카드 링크 두 칸이 표지 없는 주소`).toEqual([plainUrl, plainUrl]);
  }
}

/**
 * 누른 버튼마다 세 가지를 본다.
 * 나간 항목이 정확히 1개인지, 그 수단이 기대와 같은지, 항목의 링크마다 `tag` 가 `{ source: <그 항목의 method>, medium: 'share', campaign }` 이고 `order` 가 source 에서 medium 으로 campaign 순인지다.
 * `methods[i]` 가 없으면 그 버튼의 수단은 따지지 않고 표지만 본다(그 버튼을 Key 로 못 찾았을 때다).
 */
export function expectTaggedPress(
  pressed: readonly PressedButton[],
  methods: readonly (ShareMethodName | undefined)[],
  campaign: "result" | "match" | "group",
  what: string,
): void {
  for (const [index, button] of pressed.entries()) {
    expect.soft(button.sent, `${what} 「${button.name}」 를 누를 때 나간 항목 수`).toHaveLength(1);
    for (const share of button.sent) {
      const expected = methods[index];
      if (expected !== undefined) expect.soft(share.method, `${what} 「${button.name}」 가 나간 수단`).toBe(expected);
      expect.soft(share.urls.length, `${what} 「${button.name}」 가 낸 링크 수`).toBeGreaterThan(0);
      for (const url of share.urls) {
        const { tag, order } = splitTag(url);
        expect.soft(tag, `${what} 「${button.name}」 링크의 표지(${url})`).toEqual(expectedTag(share.method, campaign));
        expect.soft(order, `${what} 「${button.name}」 링크의 표지 순서(${url})`).toEqual(TAG_ORDER);
      }
    }
  }
}

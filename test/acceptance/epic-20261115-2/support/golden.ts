/**
 * 공유 기준 주소 골든(`__golden__/share-urls.before.json`)을 읽고 TC 가 나간 링크와 견주는 도우미다.
 * 골든은 epic root 가 갈라진 main 커밋에서 같은 픽스처·같은 jsdom 주소로 그려 뽑은 「배포 전 주소」다. 표지가 없다.
 *
 * 견주기는 `expect.soft` 라서 어긋나도 뒤 단언이 이어진다. 표지 단언이 먼저 실패해도 골든 대조 결과가 함께 보이게 하려는 것이다.
 */

import { expect } from "vitest";

import golden from "../__golden__/share-urls.before.json";

import { splitTag } from "./split-tag";
import type { PressedButton, ShareSpot } from "./share-world";

export interface GoldenEntry {
  spot: ShareSpot;
  button_name: string;
  navigator_share: boolean;
  method: "kakao" | "copy" | "native";
  urls: string[];
}

export const GOLDEN = golden as { source_commit: string; extracted_by: string; entries: GoldenEntry[] };

export function goldenEntries(spot: ShareSpot, navigatorShare: boolean): GoldenEntry[] {
  return GOLDEN.entries.filter((entry) => entry.spot === spot && entry.navigator_share === navigatorShare);
}

/** 머리 단언이다. 골든에 그 자리 항목이 1개 이상 있어야 한다. */
export function expectGoldenHas(spot: ShareSpot, navigatorShare: boolean): void {
  expect(goldenEntries(spot, navigatorShare).length, `골든에 ${spot}(navigator.share ${navigatorShare ? "있음" : "지움"}) 항목이 1개 이상`).toBeGreaterThanOrEqual(1);
}

/** 상자 안 버튼의 이름 집합과 버튼마다 나간 링크의 base 목록이 골든 같은 이름 항목과 글자까지 같은지 본다. */
export function expectGoldenMatch(spot: ShareSpot, navigatorShare: boolean, pressed: readonly PressedButton[], what: string): void {
  const entries = goldenEntries(spot, navigatorShare);
  expect.soft(
    pressed.map((button) => button.name).sort(),
    `${what} 상자 안 버튼 이름 집합이 골든과 같다`,
  ).toEqual(entries.map((entry) => entry.button_name).sort());
  for (const button of pressed) {
    const entry = entries.find((candidate) => candidate.button_name === button.name);
    const bases = button.sent.flatMap((share) => share.urls.map((url) => splitTag(url).base));
    // ADR-0060 2.1 이 카카오 호출을 링크 하나(sendScrap)에서 카드 링크 두 칸(sendDefault)으로 바꿨다. 카카오 항목은 나간 base 의 종류만 견준다.
    const compared = entry?.method === "kakao" ? [...new Set(bases)] : bases;
    expect.soft(compared, `${what} 「${button.name}」 링크 base 가 골든 urls 와 글자까지 같다`).toEqual(entry?.urls ?? []);
  }
}

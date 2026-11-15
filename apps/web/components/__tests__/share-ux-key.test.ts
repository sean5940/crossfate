// @vitest-environment node

/**
 * 공유 부품 Key 도우미가 keys.md 2절의 Key 문자열을 그대로 내는지 본다.
 * 기대값은 도우미로 만들지 않고 keys.md 원문을 옮겨 적었다. 어느 요소에 다는지는 인수 시험이 본다.
 */

import { expect, it } from "vitest";

import { shareUxKey } from "@/components/share-ux-key";

it.each([
  ["ux.epic_20261115_2.01.share_box", shareUxKey("01", "share_box")],
  ["ux.epic_20261115_2.01.share_button", shareUxKey("01", "share_button")],
  ["ux.epic_20261115_2.01.copy_button", shareUxKey("01", "copy_button")],
  ["ux.epic_20261115_2.02.share_url", shareUxKey("02", "share_url")],
  ["ux.epic_20261115_2.02.invite_url", shareUxKey("02", "invite_url")],
  ["ux.epic_20261115_2.03.invite_box", shareUxKey("03", "invite_box")],
  ["ux.epic_20261115_2.03.share_button", shareUxKey("03", "share_button")],
  ["ux.epic_20261115_2.03.copy_button", shareUxKey("03", "copy_button")],
])("화면 번호와 요소 이름을 넘기면 keys.md 의 Key %s 가 나온다", (expected, actual) => {
  expect(actual).toBe(expected);
});

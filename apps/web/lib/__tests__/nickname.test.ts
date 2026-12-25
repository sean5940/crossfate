import { describe, expect, it } from "vitest";

import { readNickname } from "../birth-submit";
import { cleanNickname } from "../nickname";

describe("닉네임 다듬기", () => {
  it.each([
    ["앞뒤 빈칸을 뗀다", "  지민 ", "지민"],
    ["줄바꿈과 제어 글자를 뺀다", "지\n민\u0000\u2028", "지민"],
    ["방향을 바꾸는 글자를 뺀다", "\u202e지민\u2066\u200f", "지민"],
    ["보이지 않는 글자를 뺀다", "지\u2060민\u3164\u00ad\u115f\u1160\u180e\u2064\uffa0", "지민"],
    ["이어 붙인 그림 글자는 풀지 않는다", "\u{1F469}\u200d\u{1F4BB}\u2764\ufe0f", "\u{1F469}\u200d\u{1F4BB}\u2764\ufe0f"],
    ["열두 자에서 자른다", "가나다라마바사아자차카타파하", "가나다라마바사아자차카타"],
    ["그림 글자는 반으로 자르지 않는다", "\u{1F98A}".repeat(20), "\u{1F98A}".repeat(12)],
    ["자른 끝에 빈칸을 남기지 않는다", "가나다라마바사아자차카 파하", "가나다라마바사아자차카"],
    ["열두 자까지는 그대로 둔다", "Jimin & 현우 Kim", "Jimin & 현우 K"],
  ])("%s", (_name, raw, expected) => {
    expect(cleanNickname(raw)).toBe(expected);
  });

  it.each([undefined, "", "   ", "\n\u202e\u200b", "\u3164", "\u2060"])("남는 글자가 없으면 이름이 없는 것이다: %j", (raw) => {
    expect(cleanNickname(raw)).toBeUndefined();
  });

  it("폼을 거치지 않고 보낸 긴 이름도 저장하기 전에 자른다", () => {
    const form = new FormData();
    form.set("nickname", `${"가".repeat(200)}\n`);
    expect(readNickname(form)).toBe("가".repeat(12));
  });
});

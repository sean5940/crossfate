import { describe, expect, it } from "vitest";

import { getMessages } from "../../i18n/messages";

/**
 * 성별 고르기 구획과 입력 폼 안내에 새로 들어간 한국어 문구.
 * ui.json 문구의 금지어는 기존 테스트가 확인하지 않는다. copy.test.ts 는 안내 페이지 문장만,
 * narrate.test.ts 는 서술 레이어 문장만 확인한다. 새 키를 더하면 여기에도 한 줄을 더한다.
 * 다른 언어의 빠진 키·빈 값·남은 한글은 scripts/i18n/check-locale.test.mjs 가 이미 확인한다.
 */
function pickCopy(): Array<[string, string]> {
  const ui = getMessages("ko").ui;
  return [
    ["birthForm.genderReportNote", ui.birthForm.genderReportNote],
    ["genderPick.title", ui.genderPick.title],
    ["genderPick.lead", ui.genderPick.lead],
    ["genderPick.note", ui.genderPick.note],
    ["errors.notOwnerPick", ui.errors.notOwnerPick],
    ["errors.badGender", ui.errors.badGender],
    ["errors.readingGone", ui.errors.readingGone],
  ];
}

// 내부어, 광고·할인 어휘, 다른 문구에서 이미 걷어낸 표현(copy.test.ts 와 같은 목록).
const BANNED = ["대운", "할인", "특가", "한정", "이벤트", "다만", "셈입니다", "뜻입니다", "정리했습니다"];

describe("성별 고르기 안내 문구", () => {
  it("한국어 문구에 대운 같은 내부어와 할인 같은 광고 어휘, 걷어낸 표현이 없다", () => {
    const hits = pickCopy().flatMap(([key, text]) =>
      BANNED.filter((w) => text.includes(w)).map((w) => `${key}: ${w}`),
    );
    expect(hits).toEqual([]);
  });

  it("한국어 문구에서 연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const hits = pickCopy()
      .filter(([, text]) => /(다가|는데|지만|면서|어서|아서|니까|고), /.test(text))
      .map(([key, text]) => `${key}: ${text}`);
    expect(hits).toEqual([]);
  });
});

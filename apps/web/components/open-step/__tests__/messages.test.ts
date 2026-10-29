import { describe, expect, it } from "vitest";

import { enabledLocales } from "@/i18n/config";

import { getMatchPaidItemsLabels } from "../messages";

const ENABLED_LOCALES = enabledLocales();

describe("궁합 유료 항목 이름표", () => {
  // 켜지 않은 로캘 코드가 와도 빈 이름표를 내면 안 된다. 한국어 이름표로 돌아서는지 본다.
  it("켜지 않은 로캘 코드에는 한국어 이름표를 돌려준다", () => {
    expect(getMatchPaidItemsLabels("xx")).toEqual(getMatchPaidItemsLabels("ko"));
  });

  // 열기 전 응답에 나오면 안 되는 문장 목록을 이 이름표로 만든다. 빈 칸이 하나라도 있으면 새는 문장을 못 잡고도 검사가 통과한다.
  it.each(ENABLED_LOCALES)("%s 로캘의 이름표는 네 칸 모두 글자가 있다", (locale) => {
    const labels = getMatchPaidItemsLabels(locale);

    for (const [name, text] of Object.entries(labels)) {
      expect(text.trim(), name).not.toBe("");
    }
  });

  // 점수는 틀의 {score} 자리에 끼워 넣어 보여 준다. 자리표시가 없으면 점수가 화면에 안 나온다.
  it.each(ENABLED_LOCALES)("%s 로캘의 점수 틀에는 {score} 자리가 있다", (locale) => {
    expect(getMatchPaidItemsLabels(locale).score).toContain("{score}");
  });
});

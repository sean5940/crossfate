import { computeAll } from "@crossfate/engines";
import { luckyItems } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

import { fmt } from "../../i18n/format";
import { getMessages } from "../../i18n/messages";

const NOW = REFERENCE_TIME_2026_09_06;

// 결과 화면에 나가는 띠 한 줄을 열두 띠 모두 만든다. 열두 해를 이어서 읽으면 띠가
// 한 번씩 나온다. 굵은 글씨 표시인 <b> 태그만 걷어 내고 나머지는 화면과 같은 방식으로
// 조립한다.
function zodiacLines() {
  const template = getMessages("ko").ui.fortune.thaiZodiacLine;
  return Array.from({ length: 12 }, (_, i) => {
    const lucky = luckyItems(computeAll({ date: `${2020 + i}-06-01` }, NOW), "ko");
    const vars = { zodiac: lucky.zodiac, copy: lucky.zodiacCopy };
    return { ...vars, line: fmt(template, vars).replace(/<\/?b>/g, "") };
  });
}

describe("태국 띠 한 줄", () => {
  it("띠 열두 개 모두 한 줄이 '{띠 이름}에 태어났어요. '로 시작한다", () => {
    const lines = zodiacLines();
    expect(new Set(lines.map((l) => l.zodiac)).size).toBe(12);
    for (const { zodiac, line } of lines) {
      expect(line.startsWith(`${zodiac}에 태어났어요. `), line).toBe(true);
    }
  });

  it("띠 열두 개 모두 풀이가 '요.'로 끝나고 '…한 해'로 끝나지 않는다", () => {
    for (const { zodiac, copy } of zodiacLines()) {
      expect(copy.endsWith("요."), `${zodiac}: ${copy}`).toBe(true);
    }
  });
});

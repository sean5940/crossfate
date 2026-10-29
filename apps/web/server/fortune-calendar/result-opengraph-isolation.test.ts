// @vitest-environment node
/**
 * 결과 공유 이미지 라우트가 운세 달력 에픽의 코드를 가져오지 않는지 본다. task V4.
 * 공유 이미지는 Satori 가 그리는 별도 번들이라 이 에픽의 서버 코드가 딸려 들어가면 안 된다.
 */

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const OPENGRAPH_SOURCE = new URL("../../app/[locale]/result/[id]/opengraph-image.tsx", import.meta.url);

/** 소스에서 `fortune-calendar` 낱말이 든 줄의 번호(1부터)를 모은다. rg -n "fortune-calendar" 와 같은 범위다. */
function linesMentioningFortuneCalendar(source: string): number[] {
  return source
    .split("\n")
    .flatMap((line, index) => (line.includes("fortune-calendar") ? [index + 1] : []));
}

describe("결과 공유 이미지의 운세 달력 격리", () => {
  it("공유 이미지 라우트 소스에 fortune-calendar 가 든 줄이 없다", () => {
    const source = readFileSync(OPENGRAPH_SOURCE, "utf8");
    expect(source.length).toBeGreaterThan(0);

    expect(linesMentioningFortuneCalendar(source)).toEqual([]);
  });

  it("서버 모듈이나 컴포넌트를 가져오는 줄에 fortune-calendar 가 있으면 그 줄 번호를 돌려준다", () => {
    const source = [
      'import { ImageResponse } from "next/og";',
      'import { getResultYearView } from "@/server/fortune-calendar/result-year-view";',
      'import { YearArea } from "../../../../components/fortune-calendar/YearArea";',
    ].join("\n");

    expect(linesMentioningFortuneCalendar(source)).toEqual([2, 3]);
  });
});

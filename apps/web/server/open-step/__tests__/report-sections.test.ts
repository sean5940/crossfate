import { describe, expect, it } from "vitest";

import type { LuckReport } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

import { luckReportToContent } from "../report-sections";

const ui = getMessages("ko").ui;

const NOW = "지금은 이 구간을 지나는 중이다.";

function chapter(fromAge: number, current: boolean): LuckReport["chapters"][number] {
  return {
    fromAge,
    toAge: fromAge + 9,
    current,
    headline: `${fromAge}세 머리말`,
    overview: `${fromAge}세 개요`,
    wealth: `${fromAge}세 재물 문장`,
    relation: `${fromAge}세 관계 문장`,
    work: `${fromAge}세 일 문장`,
    todo: `${fromAge}세 할 일 문장`,
    avoid: `${fromAge}세 피할 일 문장`,
  };
}

// 세 구간 중 currentFrom 에서 시작하는 구간이 현재 구간이다. null 이면 현재 구간이 없다.
function luckReport(currentFrom: number | null, turningPoints: LuckReport["turningPoints"] = []): LuckReport {
  return {
    chapters: [0, 10, 20].map((from) => chapter(from, from === currentFrom)),
    turningPoints,
    now: currentFrom === null ? null : NOW,
  };
}

describe("인생 흐름 상세를 섹션으로 펴기", () => {
  // 열기 전 목차는 지금 시각으로 만들고 연 뒤 제목은 나중 시각으로 만든다. 현재 구간이 그 사이에 옮겨 가도 둘이 같아야 한다.
  it("현재 구간이 어디에 있든 리포트 제목과 섹션 제목은 구간 나이대 그대로다", () => {
    const outlineOf = (currentFrom: number | null) => {
      const content = luckReportToContent(luckReport(currentFrom), ui);
      return { title: content.title, toc: content.sections.map((section) => section.title) };
    };
    const expected = { title: ui.premium.luckTitle, toc: ["0~9세", "10~19세", "20~29세"] };

    expect(outlineOf(null)).toStrictEqual(expected);
    expect(outlineOf(0)).toStrictEqual(expected);
    expect(outlineOf(10)).toStrictEqual(expected);
  });

  it("현재 구간 본문만 지금 구간 문장으로 시작하고 그 뒤에 개요가 이어진다", () => {
    const { sections } = luckReportToContent(luckReport(10), ui);

    const firstLines = sections.map((section) => section.body.split("\n")[0]);
    expect(firstLines).toStrictEqual(["0세 개요", NOW, "20세 개요"]);
    expect(sections[1]?.body.split("\n")[1]).toBe("10세 개요");
  });

  // 전환점이 없는 리포트에 빈 전환점 섹션이 붙으면 목차에 본문 없는 제목이 하나 더 보인다.
  it("전환점이 없으면 구간 섹션만 남고 전환점 섹션은 붙지 않는다", () => {
    const { sections } = luckReportToContent(luckReport(null), ui);

    expect(sections.map((section) => section.title)).toStrictEqual(["0~9세", "10~19세", "20~29세"]);
  });

  it("전환점이 있으면 구간 섹션 뒤에 전환점 섹션이 마지막으로 붙고 전환점마다 한 줄씩 들어간다", () => {
    const turningPoints = [
      { age: 12, note: "열둘 전환 문장" },
      { age: 34, note: "서른넷 전환 문장" },
    ];

    const { sections } = luckReportToContent(luckReport(null, turningPoints), ui);

    expect(sections.map((section) => section.title)).toStrictEqual([
      "0~9세",
      "10~19세",
      "20~29세",
      ui.premium.turningTitle,
    ]);
    expect(sections.at(-1)?.body.split("\n")).toStrictEqual(["12세 무렵: 열둘 전환 문장", "34세 무렵: 서른넷 전환 문장"]);
  });
});

import { describe, expect, it } from "vitest";

import type { LuckReport, MatchReport } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

import { luckReportToContent, matchReportToContent } from "../report-sections";

const ui = getMessages("ko").ui;

// 실제 `report.now` 문장처럼 카드의 '지금' 배지를 보라고 말하는 안내다. 연 뒤 화면에는 그 배지가 없다.
const NOW = "지금은 이 구간을 지나는 중이에요. 아래에서 '지금' 표시가 붙은 구간부터 읽어 보세요.";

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

  it("현재 구간 본문만 지금 표시 줄로 시작하고 배지를 보라는 안내 문장은 어느 본문에도 없다", () => {
    const { sections } = luckReportToContent(luckReport(10), ui);

    const firstLines = sections.map((section) => section.body.split("\n")[0]);
    expect(firstLines).toStrictEqual(["0세 개요", ui.fortune.now, "20세 개요"]);
    expect(sections[1]?.body.split("\n")[1]).toBe("10세 개요");
    expect(sections.some((section) => section.body.includes(NOW))).toBe(false);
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

const TIMING = "두 사람이 같은 시기를 지난다.";
const SHARED = { color: "보라", direction: "동쪽", note: "둘이 함께 쓰기 좋다." };

function matchAxis(label: string): MatchReport["axes"][number] {
  return {
    label,
    kind: `${label} 종류 표시`,
    stance: [
      { name: "지민", side: `${label} 앞쪽` },
      { name: "현우", side: `${label} 뒤쪽` },
    ],
    daily: `${label} 일상 문장`,
    words: `${label} 할 말 문장`,
    tier: "high",
  };
}

function matchReport(timing: string | null, shared: MatchReport["shared"]): MatchReport {
  return { axes: [matchAxis("씀씀이"), matchAxis("쉬는 방식")], timing, shared };
}

describe("궁합 상세를 섹션으로 펴기", () => {
  it("타이밍과 공통 색이 있으면 섹션이 타이밍, 축들, 공통 색 순서로 나온다", () => {
    const content = matchReportToContent(matchReport(TIMING, SHARED), ui);

    expect({ title: content.title, toc: content.sections.map((section) => section.title) }).toStrictEqual({
      title: ui.premium.matchTitle,
      toc: [ui.premium.timing, "씀씀이", "쉬는 방식", ui.premium.sharedTitle],
    });
  });

  // 타이밍이나 공통 색이 빈 리포트에 빈 섹션이 붙으면 목차에 본문 없는 제목이 하나 더 보인다.
  it("타이밍과 공통 색이 없으면 축 섹션만 남는다", () => {
    const { sections } = matchReportToContent(matchReport(null, null), ui);

    expect(sections.map((section) => section.title)).toStrictEqual(["씀씀이", "쉬는 방식"]);
  });

  // 종류 표시(kind)와 등급(tier)은 카드 장식이라 본문에 넣지 않는다. 본문은 정확히 이 네 줄이다.
  it("축 섹션 본문은 두 사람의 자리 줄, 일상 문장, 이럴 때 할 말 줄 순서로만 이어진다", () => {
    const { sections } = matchReportToContent(matchReport(null, null), ui);

    expect(sections[0]?.body.split("\n")).toStrictEqual([
      "지민: 씀씀이 앞쪽",
      "현우: 씀씀이 뒤쪽",
      "씀씀이 일상 문장",
      `${ui.premium.words}: 씀씀이 할 말 문장`,
    ]);
  });
});

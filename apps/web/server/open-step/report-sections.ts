/**
 * 구조화된 리포트를 `{ title, sections }` 문자열로 펴는 순수 함수 모음이다.
 *
 * 리포트 영역은 제목·목차·본문을 문자열로만 주고받는다(ADR-0001 2절 `ReportSection`).
 * 지금 카드가 그리는 `LuckReport`·`MatchReport` 는 이 모양이 아니라서 여기서 문자열로 편다.
 * 규칙은 이렇다.
 *   - 새 문구를 만들지 않는다. 제목과 라벨은 지금 카드가 쓰는 `ui.premium.*`·`ui.fortune.ageRange` 문자열만 쓴다.
 *   - 시각에 따라 달라지는 값은 제목에 넣지 않는다. 구간의 `current` 표시는 현재 구간 본문의 첫 줄에 `ui.fortune.now` 한 줄로 둔다.
 *     열기 전 목차와 연 뒤 제목이 같아야 하기 때문이다.
 *   - `report.now` 문장은 본문에 싣지 않는다. 이 문장은 카드의 '지금' 배지가 붙은 구간부터 읽으라는 말이다.
 *     연 뒤 화면은 제목과 본문 문자열만 그리므로 그 배지가 없다.
 *   - 카드 장식과 영수증은 본문에 넣지 않는다. 궁합 축의 `kind`·`tier` 가 여기 든다.
 */

import type { LuckReport, MatchReport } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

import type { ReportContent, ReportSection } from "./report-content";

function labeled(label: string, value: string): string {
  return `${label}: ${value}`;
}

/**
 * 열 해 구간마다 섹션 하나를 만들고, 전환점이 있으면 마지막에 전환점 섹션을 하나 더한다.
 * 구간 본문은 개요 다음에 관계·일·재물·이 구간에 할 것·피할 것 줄을 카드와 같은 순서로 잇는다.
 * 현재 구간 본문만 맨 앞에 `ui.fortune.now` 줄이 하나 더 붙는다. 카드가 그 구간에 다는 '지금' 배지와 같은 역할이다.
 */
export function luckReportToContent(report: LuckReport, ui: UiMessages): ReportContent {
  const p = ui.premium;

  const sections: ReportSection[] = report.chapters.map((chapter) => ({
    title: fmt(ui.fortune.ageRange, { from: chapter.fromAge, to: chapter.toAge }),
    body: [
      ...(chapter.current ? [ui.fortune.now] : []),
      chapter.overview,
      labeled(p.relation, chapter.relation),
      labeled(p.work, chapter.work),
      labeled(p.wealth, chapter.wealth),
      labeled(p.todo, chapter.todo),
      labeled(p.avoid, chapter.avoid),
    ].join("\n"),
  }));

  if (report.turningPoints.length > 0) {
    sections.push({
      title: p.turningTitle,
      body: report.turningPoints.map((point) => labeled(fmt(p.turningAge, { age: point.age }), point.note)).join("\n"),
    });
  }

  return { title: p.luckTitle, sections };
}

/**
 * 섹션 순서는 타이밍(값이 있을 때만) 다음에 축마다 하나 그다음에 공통 색과 방향(값이 있을 때만)이다.
 * 축 섹션 제목은 축의 `label` 이다. 본문은 두 사람의 자리 줄 다음에 일상 문장과 이럴 때 할 말 줄을 잇는다.
 * 타이밍은 두 사람의 현재 대운에 따라 있다가 없다가 한다. 목차를 본 뒤 대운이 시작되면 연 뒤 제목이 하나 늘 수 있다.
 */
export function matchReportToContent(report: MatchReport, ui: UiMessages): ReportContent {
  const p = ui.premium;

  const sections: ReportSection[] = [
    ...(report.timing ? [{ title: p.timing, body: report.timing }] : []),
    ...report.axes.map((axis) => ({
      title: axis.label,
      body: [
        ...axis.stance.map((s) => labeled(s.name, s.side)),
        axis.daily,
        labeled(p.words, axis.words),
      ].join("\n"),
    })),
    ...(report.shared
      ? [
          {
            title: p.sharedTitle,
            body: [
              labeled(p.color, report.shared.color),
              labeled(p.direction, report.shared.direction),
              report.shared.note,
            ].join("\n"),
          },
        ]
      : []),
  ];

  return { title: p.matchTitle, sections };
}

import { describe, expect, it } from "vitest";

import {
  CANONICAL_GROUP_AREA,
  CANONICAL_GROUP_PAGE,
  CANONICAL_JOIN,
  textOnly,
} from "../../../../../test/acceptance/fortune-calendar/support/group-canonical";
import { findFormalEndings } from "@/lib/copy/haeyo";

import { GROUP_AREA_MESSAGES_KO, GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "../group-messages";

// 기대 문구는 context/TASK-5.md 05~09 3절 표에서 옮겼다. 함수 칸은 표의 예시 값으로 채워 견준다.
// 2026-10-14 03:00 KST 는 UTC 로 전날 18:00 이라 날짜가 KST 기준으로 읽히는지도 함께 본다.
// epic-20261104 TASK-4 가 83건 판으로 바꾼 칸(그룹 이름 제목 셋, 내 표시, 요령 소개, 남은 풀이 제목·까닭)은 새 글을 다시 적지 않는다.
// 제목 셋은 정본 대조에서 빼고 대상을 「동료」 하나로 부르는지 본다(83건 G9). 나머지 칸은 정본과 글자까지 견준다.
const CREATED_AT = new Date("2026-10-13T18:00:00.000Z");

function withoutTitle(messages: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(messages).filter(([key]) => key !== "title"));
}

function expectColleagueTitle(title: string) {
  expect(title).toContain("동료");
  expect(title).not.toContain("직장");
}

function expectHaeyo(text: string) {
  expect(text).not.toBe("");
  expect(findFormalEndings(text)).toEqual([]);
}

describe("그룹 자리 문구 (화면 명세 05)", () => {
  it("글자 칸이 표의 문구와 글자까지 같다", () => {
    expect(withoutTitle(textOnly(GROUP_AREA_MESSAGES_KO))).toEqual(withoutTitle(CANONICAL_GROUP_AREA));
    expectColleagueTitle(GROUP_AREA_MESSAGES_KO.title);
  });

  it("만든 시각을 넣으면 한국 날짜로 '에 만든 그룹' 문구가 나온다", () => {
    expect(GROUP_AREA_MESSAGES_KO.linkLabel(CREATED_AT)).toBe("2026년 10월 14일에 만든 그룹");
  });
});

describe("들어오기 문구 (화면 명세 06)", () => {
  it("글자 칸이 표의 문구와 글자까지 같다", () => {
    expect(withoutTitle(textOnly(JOIN_MESSAGES_KO))).toEqual(withoutTitle(CANONICAL_JOIN));
    expectColleagueTitle(JOIN_MESSAGES_KO.title);
  });
});

describe("그룹 페이지 문구 (화면 명세 07)", () => {
  it("글자 칸이 표의 문구와 글자까지 같다", () => {
    expect(withoutTitle(textOnly(GROUP_PAGE_MESSAGES_KO))).toEqual(withoutTitle(CANONICAL_GROUP_PAGE));
    expectColleagueTitle(GROUP_PAGE_MESSAGES_KO.title);
  });

  it("번호와 점수를 넣으면 내 표시, 동료 표시, 종합 점수, 그해 한 줄이 표의 예시와 같다", () => {
    expect(GROUP_PAGE_MESSAGES_KO.selfLabel(2)).toContain("동료 2");
    expect(GROUP_PAGE_MESSAGES_KO.selfLabel(2)).not.toBe(GROUP_PAGE_MESSAGES_KO.memberLabel(2));
    expect(GROUP_PAGE_MESSAGES_KO.memberLabel(3)).toBe("동료 3");
    expect(GROUP_PAGE_MESSAGES_KO.overallScore(78)).toBe("종합 78점");
    expect(GROUP_PAGE_MESSAGES_KO.yearLine(2026, "서로 일정을 먼저 알려 주면 일이 부드럽게 굴러가요.")).toBe(
      "2026년: 서로 일정을 먼저 알려 주면 일이 부드럽게 굴러가요.",
    );
  });

  it("축 이름과 해를 넣으면 축 점수 줄, 요령 머리말, 요령 소개가 표의 예시와 같다", () => {
    expect(GROUP_PAGE_MESSAGES_KO.axisLine("축 이름 1", 72)).toBe("축 이름 1 · 72점");
    expect(GROUP_PAGE_MESSAGES_KO.tipsTitle(2028)).toBe("2028년 같이 일하는 요령");
    expect(GROUP_PAGE_MESSAGES_KO.tipsIntro(2028)).toContain("2028년 같이 일하는 요령은 새로 사면 열려요.");
    expect(GROUP_PAGE_MESSAGES_KO.tipsIntro(2028)).not.toContain("축별");
    expectHaeyo(GROUP_PAGE_MESSAGES_KO.tipsIntro(2028));
  });
});

describe("남은 그룹 상세 문구 (화면 명세 09)", () => {
  it("해를 넣으면 제목이 표의 예시와 같다", () => {
    expect(KEPT_PANEL_MESSAGES_KO.title(2027)).toContain("2027년");
    expect(KEPT_PANEL_MESSAGES_KO.title(2027)).toBe(`2027년 ${GROUP_PAGE_MESSAGES_KO.deepTitle}`);
  });

  it("지워진 그룹이면 그룹 줄과 까닭 문장이 지운 때 문구다", () => {
    const created = new Date("2027-02-02T18:00:00.000Z");
    expect(KEPT_PANEL_MESSAGES_KO.groupLine(created, "deleted")).toBe("2027년 2월 3일에 만든 그룹 · 지워진 그룹");
    const notice = KEPT_PANEL_MESSAGES_KO.reasonNotice("deleted");
    expect(notice).toMatch(/^그룹은 지워졌지만 /);
    expect(notice).toContain("지운 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요.");
    expectHaeyo(notice);
  });

  it("내가 나온 그룹이면 그룹 줄과 까닭 문장이 나온 때 문구다", () => {
    expect(KEPT_PANEL_MESSAGES_KO.groupLine(CREATED_AT, "left")).toBe("2026년 10월 14일에 만든 그룹 · 내가 나온 그룹");
    const notice = KEPT_PANEL_MESSAGES_KO.reasonNotice("left");
    expect(notice).toMatch(/^그룹에서 나왔지만 /);
    expect(notice).toContain("나온 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요.");
    expectHaeyo(notice);
  });

  it("동료 번호와 축을 넣으면 동료 표시와 축 점수 줄이 표의 예시와 같고 모두 떠난 문구가 표와 같다", () => {
    expect(KEPT_PANEL_MESSAGES_KO.memberLabel(3)).toBe("동료 3");
    expect(KEPT_PANEL_MESSAGES_KO.axisLine("축 이름 2", 58)).toBe("축 이름 2 · 58점");
    expect(KEPT_PANEL_MESSAGES_KO.allLeft).toBe("동료가 모두 떠나 보여 줄 궁합이 없어요.");
  });
});

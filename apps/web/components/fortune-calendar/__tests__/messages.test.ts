import { describe, expect, it } from "vitest";

import {
  LOTTO_NOTE_KO,
  periodDeepMessagesKo,
  WEEK_AREA_MESSAGES_KO,
  WEEK_DEEP_TITLES_KO,
  YEAR_AREA_MESSAGES_KO,
  YEAR_MATCH_TITLE_KO,
} from "../messages";

// 기대 문구는 context/TASK-5.md 01·03·07·09 3절 표에서 옮겼다. 구현을 보고 쓰지 않았다.
const HOME_SCREEN = "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.";

describe("이번 주 영역 문구 (화면 명세 01)", () => {
  it("월요일 키를 넣으면 제목, 다음 주 안내, 홈 화면 안내가 표의 문구로 나온다", () => {
    expect(WEEK_AREA_MESSAGES_KO.title).toBe("이번 주 운세");
    expect(WEEK_AREA_MESSAGES_KO.nextChange("2026-10-19")).toBe("이번 주 운세는 10월 19일 월요일에 바뀌어요.");
    expect(WEEK_AREA_MESSAGES_KO.homeScreen).toBe(HOME_SCREEN);
  });

  it("월이 한 자리인 월요일 키를 넣으면 앞에 0 없이 9월 28일로 나온다", () => {
    expect(WEEK_AREA_MESSAGES_KO.nextChange("2026-09-28")).toBe("이번 주 운세는 9월 28일 월요일에 바뀌어요.");
  });

  it("로또 번호 아래 한 줄과 이번 주 섹션 제목 셋이 표의 문구다", () => {
    expect(LOTTO_NOTE_KO).toBe("재미로 보는 번호예요.");
    expect([...WEEK_DEEP_TITLES_KO]).toEqual(["상세 풀이", "데이트 코스", "로또 번호 5게임"]);
  });
});

describe("올해 영역 문구 (화면 명세 03)", () => {
  it("연도를 넣으면 제목, 새해 안내, 홈 화면 안내가 표의 문구로 나온다", () => {
    expect(YEAR_AREA_MESSAGES_KO.title(2026)).toBe("2026년 올해 운세");
    expect(YEAR_AREA_MESSAGES_KO.nextChange(2027)).toBe("올해 운세는 2027년 1월 1일에 바뀌어요.");
    expect(YEAR_AREA_MESSAGES_KO.homeScreen).toBe(HOME_SCREEN);
  });
});

describe("그해 궁합 제목 (화면 명세 01)", () => {
  it("연도를 넣으면 그해 두 사람 제목이 나온다", () => {
    expect(YEAR_MATCH_TITLE_KO(2026)).toBe("2026년 두 사람");
  });
});

describe("이번 주 상세 문구 (화면 명세 01)", () => {
  it("지금 주면 제목, 사지 않은 표시, 열기 전 표시, 결제 확인, 지난 주 머리말이 표의 문구로 나온다", () => {
    const messages = periodDeepMessagesKo("week-deep", "2026-10-12", true);
    expect(messages.title).toBe("이번 주 상세");
    expect(messages.notBought.intro).toBe("이 궁합의 이번 주에 맞춘 상세가 담겨요. 사면 이 궁합 링크로 여는 누구나 볼 수 있어요.");
    expect([...messages.notBought.contents]).toEqual(["상세 풀이", "데이트 코스", "로또 번호 5게임"]);
    expect(messages.notBought.buyButton).toBe("이번 주 상세 구매하기 · 1,000원");
    expect(messages.preOpen).toEqual({
      tocHeading: "목차",
      preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 상세 제공이 시작돼요.",
      openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: "이번 주 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
      errorOffline: "인터넷에 연결되어 있지 않아 이번 주 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
    });
    expect(messages.paidNotice).toBe("결제가 확인됐어요. 10월 12일(월)부터 시작하는 주의 이번 주 상세예요.");
    expect(messages.pastHeading).toBe("지난 주 상세");
  });

  it("지난 주를 열면 제목이 그 주의 월요일 날짜를 담은 문구로 나온다", () => {
    expect(periodDeepMessagesKo("week-deep", "2026-10-05", false).title).toBe("10월 5일 주 상세");
  });

  it("지난 주 항목은 월이 한 자리든 두 자리든 날짜 뒤에 주가 붙는다", () => {
    const { pastItem } = periodDeepMessagesKo("week-deep", "2026-10-12", true);
    expect(pastItem("2026-10-05")).toBe("10월 5일 주");
    expect(pastItem("2026-09-28")).toBe("9월 28일 주");
  });
});

describe("올해 상세 문구 (화면 명세 03)", () => {
  it("지금 해면 제목, 사지 않은 표시, 열기 전 표시, 결제 확인, 지난해 머리말이 표의 문구로 나온다", () => {
    const messages = periodDeepMessagesKo("year-deep", "2026", true);
    expect(messages.title).toBe("2026년 올해 상세");
    expect(messages.notBought.intro).toBe("이 결과의 올해에 맞춘 상세가 담겨요. 산 해의 상세는 해가 바뀐 뒤에도 다시 볼 수 있어요.");
    expect([...messages.notBought.contents]).toEqual(["올해의 큰 흐름", "달마다 흐름", "올해의 조언"]);
    expect(messages.notBought.buyButton).toBe("올해 상세 구매하기 · 1,000원");
    expect(messages.preOpen).toEqual({
      tocHeading: "목차",
      preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 올해 상세 제공이 시작돼요.",
      openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: "올해 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
      errorOffline: "인터넷에 연결되어 있지 않아 올해 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
    });
    expect(messages.paidNotice).toBe("결제가 확인됐어요. 2026년 올해 상세예요.");
    expect(messages.pastHeading).toBe("지난해 올해 상세");
  });

  it("지난해를 열어도 제목이 그 해의 올해 상세로 나오고 지난해 항목은 연도 뒤에 년이 붙는다", () => {
    const past = periodDeepMessagesKo("year-deep", "2025", false);
    expect(past.title).toBe("2025년 올해 상세");
    expect(past.pastItem("2026")).toBe("2026년");
  });
});

describe("그룹 상세 문구 (화면 명세 07·09)", () => {
  it("지금 해면 제목, 사지 않은 표시, 열기 전 표시, 결제 확인, 지난해 머리말이 표의 문구로 나온다", () => {
    const messages = periodDeepMessagesKo("group-deep", "2026", true);
    expect(messages.title).toBe("내 기준 그룹 상세");
    expect(messages.notBought.intro).toBe(
      "동료마다 일하는 방식 축별 점수와 풀이, 그해 같이 일하는 요령이 담겨요. 내 기준 상세만 열리고, 산 뒤 들어오는 동료도 더해져요.",
    );
    expect([...messages.notBought.contents]).toEqual(["축별 점수", "축별 풀이", "같이 일하는 요령"]);
    expect(messages.notBought.buyButton).toBe("2026년 그룹 상세 구매하기 · 1,000원");
    expect(messages.preOpen).toEqual({
      tocHeading: "목차",
      preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 그룹 상세 제공이 시작돼요.",
      openNotice: "내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: "그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
      errorOffline: "인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
    });
    expect(messages.paidNotice).toBe("결제가 확인됐어요. 2026년 내 기준 그룹 상세예요.");
    expect(messages.pastHeading).toBe("지난해 같이 일하는 요령");
  });

  it("해를 바꿔 넣으면 구매 버튼과 결제 확인 문구에 그 해가 들어가고 지난 기간의 제목은 그대로다", () => {
    const past = periodDeepMessagesKo("group-deep", "2028", false);
    expect(past.title).toBe("내 기준 그룹 상세");
    expect(past.notBought.buyButton).toBe("2028년 그룹 상세 구매하기 · 1,000원");
    expect(periodDeepMessagesKo("group-deep", "2027", true).paidNotice).toBe("결제가 확인됐어요. 2027년 내 기준 그룹 상세예요.");
    expect(past.pastItem("2027")).toBe("2027년");
  });
});

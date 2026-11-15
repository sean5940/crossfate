import { describe, expect, it } from "vitest";

import { findFormalEndings } from "@/lib/copy/haeyo";

import {
  LOTTO_NOTE_KO,
  periodCheckoutMessagesKo,
  periodDeepMessagesKo,
  WEEK_AREA_MESSAGES_KO,
  WEEK_DEEP_TITLES_KO,
  YEAR_AREA_MESSAGES_KO,
  YEAR_MATCH_TITLE_KO,
} from "../messages";

// 기대 문구는 context/TASK-5.md 01·03·07·09 3절 표에서 옮겼다. 구현을 보고 쓰지 않았다.
// epic-20261104 TASK-4 가 해요체·83건 판으로 바꾼 칸은 새 글을 여기 다시 적지 않는다(정본은 TC-030·031).
// 그 칸은 비지 않았는지, 합쇼체 끝맺음이 없는지, 날짜·연도처럼 넣은 값과 지켜야 할 조건 글이 들었는지를 본다.
const HOME_SCREEN = "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.";

function expectHaeyo(text: string) {
  expect(text).not.toBe("");
  expect(findFormalEndings(text)).toEqual([]);
}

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
    expect(YEAR_AREA_MESSAGES_KO.title(2026)).toContain("2026년");
    expectHaeyo(YEAR_AREA_MESSAGES_KO.title(2026));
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
    expectHaeyo(messages.title);
    expectHaeyo(messages.notBought.intro);
    expect([...messages.notBought.contents]).toEqual(["상세 풀이", "데이트 코스", "로또 번호 5게임"]);
    expect(messages.notBought.buyButton).toContain("1,000원");
    expect(messages.preOpen).toMatchObject({
      tocHeading: "목차",
      openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
    });
    expect(messages.preOpen.preOpenNotice).toContain("열어보면 단순 변심으로는 환불할 수 없어요.");
    expectHaeyo(messages.preOpen.preOpenNotice);
    expectHaeyo(messages.preOpen.errorServer);
    expectHaeyo(messages.preOpen.errorOffline);
    expect(messages.paidNotice).toContain("10월 12일(월)부터 시작하는 주");
    expectHaeyo(messages.paidNotice);
    expectHaeyo(messages.pastHeading);
  });

  it("지난 주를 열면 제목이 그 주의 월요일 날짜를 담은 문구로 나온다", () => {
    expect(periodDeepMessagesKo("week-deep", "2026-10-05", false).title).toContain("10월 5일 주");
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
    expect(messages.title).toContain("2026년");
    expectHaeyo(messages.title);
    expectHaeyo(messages.notBought.intro);
    expect([...messages.notBought.contents]).toEqual(["올해의 큰 흐름", "달마다 흐름", "올해의 조언"]);
    expect(messages.notBought.buyButton).toContain("1,000원");
    expect(messages.preOpen).toMatchObject({
      tocHeading: "목차",
      openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
    });
    expect(messages.preOpen.preOpenNotice).toContain("열어보면 단순 변심으로는 환불할 수 없어요.");
    expectHaeyo(messages.preOpen.preOpenNotice);
    expectHaeyo(messages.preOpen.errorServer);
    expectHaeyo(messages.preOpen.errorOffline);
    expect(messages.paidNotice).toContain("2026년");
    expectHaeyo(messages.paidNotice);
    expectHaeyo(messages.pastHeading);
  });

  it("지난해를 열어도 제목이 그 해의 올해 상세로 나오고 지난해 항목은 연도 뒤에 년이 붙는다", () => {
    const past = periodDeepMessagesKo("year-deep", "2025", false);
    expect(past.title).toBe(periodDeepMessagesKo("year-deep", "2025", true).title);
    expect(past.title).toContain("2025년");
    expect(past.pastItem("2026")).toBe("2026년");
  });
});

describe("그룹 상세 문구 (화면 명세 07·09)", () => {
  it("지금 해면 제목, 사지 않은 표시, 열기 전 표시, 결제 확인, 지난해 머리말이 표의 문구로 나온다", () => {
    const messages = periodDeepMessagesKo("group-deep", "2026", true);
    expectHaeyo(messages.title);
    expectHaeyo(messages.notBought.intro);
    expect(messages.notBought.contents).toHaveLength(3);
    expect(messages.notBought.contents[2]).toBe("같이 일하는 요령");
    for (const title of messages.notBought.contents) {
      expect(title).not.toBe("");
      expect(title).not.toContain("축별");
    }
    expect(messages.notBought.buyButton).toContain("2026년");
    expect(messages.notBought.buyButton).toContain("1,000원");
    expect(messages.preOpen).toMatchObject({
      tocHeading: "목차",
      openButton: "열어보기",
      opening: "여는 중…",
    });
    expect(messages.preOpen.preOpenNotice).toContain("열어보면 단순 변심으로는 환불할 수 없어요.");
    expect(messages.preOpen.openNotice).toContain(
      "내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요.",
    );
    expectHaeyo(messages.preOpen.preOpenNotice);
    expectHaeyo(messages.preOpen.openNotice);
    expectHaeyo(messages.preOpen.errorServer);
    expectHaeyo(messages.preOpen.errorOffline);
    expect(messages.paidNotice).toContain("2026년");
    expectHaeyo(messages.paidNotice);
    expect(messages.pastHeading).toBe("지난해 같이 일하는 요령");
  });

  it("해를 바꿔 넣으면 구매 버튼과 결제 확인 문구에 그 해가 들어가고 지난 기간의 제목은 그대로다", () => {
    const past = periodDeepMessagesKo("group-deep", "2028", false);
    expect(past.title).toBe(periodDeepMessagesKo("group-deep", "2026", true).title);
    expect(past.notBought.buyButton).toContain("2028년");
    expect(past.notBought.buyButton).not.toContain("2026년");
    expect(periodDeepMessagesKo("group-deep", "2027", true).paidNotice).toContain("2027년");
    expect(past.pastItem("2027")).toBe("2027년");
  });
});

// 기대 문구는 context/TASK-5.md 02·04·08 3절 표에서 옮겼다. 구현을 보고 쓰지 않았다.
const CHECKOUT_PRICE = "1,000원 · 한 번만 결제";
/** 청약철회 안내는 끝맺음만 해요체로 바꿨다. 기한·조건 글은 그대로여야 한다. */
const CHECKOUT_WITHDRAWAL_CONDITIONS = [
  "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
  "결제 금액 전액을 환불해",
  "열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없",
];
const CHANGED_CHECKOUT_FIELDS = ["productName", "description", "deliveryMethod", "openNotice", "consentLabel"] as const;

function expectCheckoutCommon(messages: ReturnType<typeof periodCheckoutMessagesKo>) {
  expect(messages).toMatchObject({
    price: CHECKOUT_PRICE,
    deliveryMethodHeading: "상품 제공 방법",
    withdrawalHeading: "청약철회 안내",
    payButton: "결제하기",
  });
  for (const condition of CHECKOUT_WITHDRAWAL_CONDITIONS) expect(messages.withdrawalNotice).toContain(condition);
  expectHaeyo(messages.withdrawalNotice);
  for (const field of CHANGED_CHECKOUT_FIELDS) expectHaeyo(messages[field]);
  expect(messages.consentLabel).toContain("단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의");
}

describe("결제 화면 문구 (화면 명세 02·04·08)", () => {
  it("이번 주 상세는 월요일 키로 대상 줄을 만들고 나머지 열 칸이 표의 문구다", () => {
    const messages = periodCheckoutMessagesKo("week-deep", "2026-10-12");
    expect(Object.keys(messages)).toHaveLength(11);
    expect(messages.target).toBe("대상: 이 궁합 · 10월 12일(월)부터 시작하는 주");
    expectCheckoutCommon(messages);
    expect(messages.description).toContain("로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)");
    expect(messages.openNotice).toContain("짝을 포함해 누구나 어느 브라우저에서나");
  });

  it("이번 주 상세의 대상 줄은 월이 한 자리인 월요일 키도 앞에 0 없이 만든다", () => {
    expect(periodCheckoutMessagesKo("week-deep", "2026-09-28").target).toBe(
      "대상: 이 궁합 · 9월 28일(월)부터 시작하는 주",
    );
  });

  it("올해 상세는 연도 키로 대상 줄을 만들고 나머지 열 칸이 표의 문구다", () => {
    const messages = periodCheckoutMessagesKo("year-deep", "2026");
    expect(Object.keys(messages)).toHaveLength(11);
    expect(messages.target).toBe("대상: 이 결과 · 2026년");
    expectCheckoutCommon(messages);
    expect(messages.openNotice).toContain("누구나 어느 브라우저에서나");
  });

  it("그룹 상세는 연도 키로 대상 줄을 만들고 나머지 열 칸이 표의 문구다", () => {
    const messages = periodCheckoutMessagesKo("group-deep", "2026");
    expect(Object.keys(messages)).toHaveLength(11);
    expect(messages.target).toBe("대상: 이 그룹의 내 기준 · 2026년");
    expectCheckoutCommon(messages);
    expect(messages.description).toContain("추가 결제 없이");
    expect(messages.openNotice).toContain("내 결과가 저장된 이 브라우저에서만 열 수 있고");
  });

  it("연도 키를 바꿔 넣으면 올해·그룹 상세의 대상 줄 연도가 따라 바뀐다", () => {
    expect(periodCheckoutMessagesKo("year-deep", "2027").target).toBe("대상: 이 결과 · 2027년");
    expect(periodCheckoutMessagesKo("group-deep", "2027").target).toBe("대상: 이 그룹의 내 기준 · 2027년");
  });
});

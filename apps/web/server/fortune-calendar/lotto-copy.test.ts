import { describe, expect, it } from "vitest";

import { periodCheckoutMessagesKo, periodDeepMessagesKo } from "@/components/fortune-calendar/messages";

import { ADVICE_BANNED_PHRASES_KO, LOTTO_BANNED_PHRASES_KO, countBannedMatches, lottoCopySurfaces } from "./lotto-copy";

// epic-20261104 TASK-4 가 해요체·83건 판으로 바꾼 칸(상품 이름·담긴 것·사지 않은 주 소개·구매 버튼)은 운영 상수에서 가져온다.
const WEEK_CHECKOUT = periodCheckoutMessagesKo("week-deep", "2026-10-12");
const WEEK_NOT_BOUGHT = periodDeepMessagesKo("week-deep", "2026-10-12", true).notBought;

// UXDR-0006 2절 표와 화면 명세 02·01 3절 표에서 옮긴 값이다. 구현 상수를 읽지 않고 따로 적었다(위 네 칸은 빼고).
const EXPECTED_SURFACE_TEXTS = [
  "로또 번호 5게임",
  "재미로 보는 번호예요.",
  WEEK_CHECKOUT.productName,
  "대상: 이 궁합 · 10월 12일(월)부터 시작하는 주",
  "1,000원 · 한 번만 결제",
  WEEK_CHECKOUT.description,
  "상품 제공 방법",
  "청약철회 안내",
  "결제하기",
  WEEK_NOT_BOUGHT.intro,
  WEEK_NOT_BOUGHT.buyButton,
];

const ALL_BANNED = [...LOTTO_BANNED_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO];

describe("로또 문구 금지 표현 검사", () => {
  it("표면 목록에 로또 제목·로또 아래 한 줄·결제 화면 문구·사지 않은 주 소개가 모두 든다", () => {
    const listed = lottoCopySurfaces();
    const missing = EXPECTED_SURFACE_TEXTS.filter((text) => !listed.some((surface) => surface.text.includes(text)));
    expect(missing).toEqual([]);
  });

  it("결제 화면 문구 열한 칸이 칸 이름이 든 표면 이름으로 따로 올라온다", () => {
    const checkoutNames = lottoCopySurfaces()
      .map((surface) => surface.name)
      .filter((name) => name.startsWith("02 결제 화면 "));
    expect(checkoutNames).toHaveLength(11);
    expect(checkoutNames).toContain("02 결제 화면 productName");
  });

  it("금지 표현 하나를 넣은 표면을 더하면 일치가 1건이고 그 표면 이름과 낱말이 hits 에 나온다", () => {
    const control = { name: "대조 픽스처", text: "이번 주 행운 번호 를 알려 드려요" };
    const result = countBannedMatches([...lottoCopySurfaces(), control], ALL_BANNED);
    expect(result).toEqual({ count: 1, hits: [{ name: "대조 픽스처", phrase: "행운 번호" }] });
  });

  it("표면 목록의 금지 표현 일치는 0건이다", () => {
    const result = countBannedMatches(lottoCopySurfaces(), ALL_BANNED);
    console.log(`금지 표현 일치: ${result.count}`);
    expect(result).toEqual({ count: 0, hits: [] });
  });

  it("같은 낱말이 목록에 두 번 들어 있어도 한 번만 센다", () => {
    const result = countBannedMatches([{ name: "표면", text: "당첨 소식" }], ["당첨", "당첨"]);
    expect(result.count).toBe(1);
  });

  it("한 문구에 서로 다른 금지 표현이 둘 있으면 두 건으로 센다", () => {
    const result = countBannedMatches([{ name: "표면", text: "당첨 확률" }], LOTTO_BANNED_PHRASES_KO);
    expect(result).toEqual({
      count: 2,
      hits: [
        { name: "표면", phrase: "당첨" },
        { name: "표면", phrase: "확률" },
      ],
    });
  });

  it("금지 표현 목록이 비면 어떤 문구도 일치하지 않는다", () => {
    expect(countBannedMatches([{ name: "표면", text: "행운 번호 당첨" }], [])).toEqual({ count: 0, hits: [] });
  });
});

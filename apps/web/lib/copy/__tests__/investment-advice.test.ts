/**
 * 재물 문장의 매매·투자 권유 찾기와 재물 문장 목록을 본다 (TASK-4 V2). 목록은 결과 픽스처 39개를 실제로 그려 모은다.
 * 권유 표현 목록은 테스트 계획 TC-epic-20261104-032 가 정한 24개를 그대로 옮겼다. 운영 코드에는 이 목록이 없다.
 */
import { pack } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { INVESTMENT_ASSET_TERMS, findInvestmentAdvice, listMoneySentences } from "../investment-advice";

vi.setConfig({ testTimeout: 60_000 });

const ADVICE_TERMS: readonly string[] = [
  "사세요", "사 두세요", "사두세요", "사 두면", "사두면", "사라", "팔아", "파세요", "팔아라", "매수", "매도", "투자하세요",
  "투자해", "투자하면 좋", "투자를 하", "넣어 두세요", "넣으세요", "묻어 두", "갈아타", "담으세요", "손절", "익절", "몰빵", "올인",
];

describe("투자 권유 찾기", () => {
  it("자산 이름과 권유 표현이 한 문장에 함께 들 때만 참이고 하나만 들면 거짓이다", () => {
    const verdicts = ["올해는 주식을 사 두세요.", "주식 얘기를 꺼내는 사이예요.", "옷은 미리 사 두세요."].map((sentence) =>
      findInvestmentAdvice(sentence, INVESTMENT_ASSET_TERMS, ADVICE_TERMS),
    );

    expect(verdicts).toEqual([true, false, false]);
  });
});

describe("재물 문장 목록", () => {
  it("결과 재물 구획 문장과 유료 리포트 돈 이야기 문장을 출처를 나눠 담는다", async () => {
    const sentences = await listMoneySentences();
    const textsOf = (source: string) => sentences.filter((sentence) => sentence.source === source).map((sentence) => sentence.text);

    expect(textsOf("result-money")).toContain(pack("ko").domains.copy.B.positive.headline);
    expect(textsOf("result-money").length, "결과 재물 구획 문장 수").toBeGreaterThan(pack("ko").domains.copy.B.positive.points.length);
    expect(textsOf("paid-report-money")).toContain(pack("ko").luckReport.details.비견.wealth);
    expect(textsOf("paid-report-money")).toContain(pack("ko").matchReport.scenes.M5.daily.opposite);
  });

  it("지금 재물 문장 가운데 자산 매매·투자 권유로 읽히는 문장은 없다", async () => {
    const sentences = await listMoneySentences();
    // 판정이 늘 거짓이면 「권유 0」 이 거저 통과하므로 권유 문장 하나를 섞어 그 문장만 걸리는지 함께 본다.
    const probe = { source: "견본", key: "권유", text: "코인을 지금 매수하면 좋아요." };

    const advice = [...sentences, probe].filter((sentence) => findInvestmentAdvice(sentence.text, INVESTMENT_ASSET_TERMS, ADVICE_TERMS));

    expect(sentences.length).toBeGreaterThan(0);
    expect(advice.map((sentence) => `${sentence.source}:${sentence.key} ${sentence.text}`)).toEqual([`견본:권유 ${probe.text}`]);
  });
});

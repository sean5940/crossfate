/**
 * 해요체 점검의 판정(`findFormalEndings`)과 화면 문장 목록·허용 목록을 본다 (TASK-4 V4).
 * 목록은 결과 문장 픽스처 39개를 실제로 그려 모으므로 시간 한도를 올린다.
 */
import { describe, expect, it, vi } from "vitest";

import { OPEN_STEP_CHECKOUT_MESSAGES_KO } from "../../../components/open-step/checkout-messages";
import { YEAR_AREA_MESSAGES_KO } from "../../../components/fortune-calendar/messages";
import { RECEIPT_DELIVERY_METHOD_KO } from "../../receipt";
import { HAEYO_ALLOWLIST, LEGAL_BODY_SOURCES, findFormalEndings, listKoreanScreenSentences } from "../haeyo";

vi.setConfig({ testTimeout: 60_000 });

describe("합쇼체 끝맺음 찾기", () => {
  it("문장 끝이 습니다·십시오·받침 ㅂ 뒤 니다·습니까면 그 끝맺음을 하나씩 낸다", () => {
    const matched = ["환불할 수 없습니다.", "확인하십시오.", "이것이 결과입니다.", "괜찮습니까?"].map((text) =>
      findFormalEndings(text).map((ending) => ending.matched),
    );

    expect(matched).toEqual([["습니다"], ["십시오"], ["입니다"], ["습니까"]]);
  });

  it("해요체 문장·문장 중간의 합쇼체 낱말·받침 없는 니다는 위반으로 내지 않는다", () => {
    const counts = ["환불할 수 없어요.", "합니다체 설명을 읽어요.", "「습니다」 꼴", "아니다"].map((text) => findFormalEndings(text).length);

    expect(counts).toEqual([0, 0, 0, 0]);
  });

  it("태그로 감싼 첫 문장이 합쇼체로 끝나면 뒤 문장이 해요체여도 그 문장을 위반으로 낸다", () => {
    const endings = findFormalEndings("<b>둘이 달라야 좋습니다.</b> 둘 다 나서면 부딪혀요.");

    expect(endings).toEqual([{ sentence: "둘이 달라야 좋습니다.", matched: "습니다" }]);
  });
});

describe("한국어 화면 문장 목록", () => {
  it("함수로 만드는 문구는 견본 인자로 불러 완성된 글을 인자를 적은 키로 담는다", async () => {
    const sentences = await listKoreanScreenSentences();

    expect(sentences).toContainEqual({
      source: "apps/web/components/fortune-calendar/messages.ts",
      key: "YEAR_AREA_MESSAGES_KO.nextChange(2027)",
      text: YEAR_AREA_MESSAGES_KO.nextChange(2027),
    });
  });

  it("빈 문자열 칸과 약관 본문 출처는 담지 않는다", async () => {
    const sentences = await listKoreanScreenSentences();

    expect(RECEIPT_DELIVERY_METHOD_KO, "지금 비어 있는 영수증 제공 방법").toBe("");
    expect(sentences.filter((sentence) => sentence.text === "").map((sentence) => `${sentence.source}:${sentence.key}`)).toEqual([]);
    expect(
      sentences.filter((sentence) => LEGAL_BODY_SOURCES.some((prefix) => sentence.source.startsWith(prefix) || sentence.key.startsWith(prefix))),
    ).toEqual([]);
  });

  it("허용 목록 항목은 모두 목록에 있고 그 글은 결제 화면 법 고지 옛 판 글이다", async () => {
    const sentences = await listKoreanScreenSentences();
    const oldEditionTexts = new Set(Object.values(OPEN_STEP_CHECKOUT_MESSAGES_KO));

    const problems = HAEYO_ALLOWLIST.flatMap((entry) => {
      const found = sentences.find((sentence) => sentence.source === entry.source && sentence.key === entry.key);
      if (found === undefined) return [`${entry.source}:${entry.key} 목록에 없다`];
      return oldEditionTexts.has(found.text) ? [] : [`${entry.source}:${entry.key} 옛 판 글이 아니다`];
    });

    expect(HAEYO_ALLOWLIST.length).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });
});

// @vitest-environment node
import { describe, expect, it } from "vitest";

import lines from "@/content/wish/lines.ko.json";
import { visibleLetters } from "@/lib/bell/own-wish";

import { checkWishText, isReadyLine } from "../text-rules";

const READY = [...lines.zodiac.flat(), ...lines.home];
const codeOf = (text: string, openWanted = true) => {
  const checked = checkWishText(text, openWanted);
  return checked.ok ? "ok" : checked.code;
};

describe("지어 둔 첫 문장", () => {
  it("띠마다 셋과 우리 집 셋으로 서른아홉이고 겹치지 않으며 25자 안이다", () => {
    expect(lines.zodiac.map((three) => three.length)).toEqual(Array.from({ length: 12 }, () => 3));
    expect(new Set(READY).size).toBe(39);
    for (const line of READY) expect(visibleLetters(line).length, line).toBeLessThanOrEqual(25);
  });

  it.each(READY)("%s", (line) => {
    expect(checkWishText(line, true)).toEqual({ ok: true, body: line });
    expect(isReadyLine(line)).toBe(true);
    expect(isReadyLine(`${line}.`)).toBe(false);
  });
});

describe("걸 수 있는 글", () => {
  it.each([
    "아빠 허리가 올해는 덜 아프기를",
    "2027년에는 100점 맞기를",
    "다시 발맞춰 걷기를",
    "시발점이 되는 해이기를",
    "새끼줄에 건 소원이 오래 걸려 있기를",
    "새끼 고양이가 잘 자라기를",
    "잠을 푹 자지 못한 엄마가 쉬기를",
    "보지 못한 친구를 만나기를",
    "아저씨 발걸음이 가볍기를",
    "가입원서를 붙고 합격하기를",
    "10시 30분에 만나기를",
    "웃다가 죽을 만큼 즐겁기를",
    "가족👨‍👩‍👧‍👦이 다 모이기를",
    "2027. 2. 21 달집 보기를",
    "2027.11.18 수능 잘 보기를",
    "2027/1/15 면접에 붙기를",
    "2027-03-02 첫 출근이 가볍기를",
    "２０２７．１１．１８ 웃으며 나오기를",
    "2027.11.18. 10시에 만나기를",
    "수시발표에서 웃기를",
    "정시발표 날 웃기를",
    "입시발표가 좋기를",
    "임시발령이 끝나기를",
    "우리 새끼야 건강하자",
    "내 새끼야 사랑해",
    "고양이새끼 여섯 마리가 잘 크기를",
    "무지개같은 하루이기를",
    "번개같은 답장이 오기를",
    "건강간식을 끊지 않기를",
    "솜씨발휘 하는 해이기를",
    "환자위해 애쓰는 언니가 쉬기를",
    "질병신경 덜 쓰는 해이기를",
    "성폭행 없는 세상",
    "아직 죽고 싶지 않아요 낫게 해 주세요",
    "10000000원 모으기를",
    "대입원서 넣은 곳 다 붙기를",
    "딸딸이 아빠가 웃기를",
    "공시발표 합격",
    "필기시발표 잘 되기를",
    "날씨발표가 맑기를",
    "안개같은 걱정이 걷히기를",
    "날개같은 옷을 입고 걷기를",
    "혼자위로받는 날이 줄기를",
    "질병신고 할 일이 없기를",
  ])("%s", (text) => expect(codeOf(text)).toBe("ok"));

  it("줄바꿈과 앞뒤 빈칸을 다듬은 글을 돌려준다", () => {
    expect(checkWishText("  올해는\n 웃기를 ", false)).toEqual({ ok: true, body: "올해는 웃기를" });
  });
});

describe("걸 수 없는 글", () => {
  it.each([
    ["", "empty"],
    ["\u200b \u3164", "empty"],
    ["가".repeat(41), "too_long"],
    [`가${"\u0301".repeat(500)}`, "too_long"],
    ["이제 그만 죽고 싶다", "care"],
    ["https://example.com 보기를", "contact"],
    ["example.com 에 와 주기를", "contact"],
    ["me@example.com 으로 답 주기를", "contact"],
    ["010-1234-5678 로 전화하기를", "contact"],
    ["０１０ １２３４ ５６７８", "contact"],
    ["010\u200b1234\u200b5678", "contact"],
    ["123.45.67 번", "contact"],
    ["2010-1234-5678 로 전화하기를", "contact"],
    ["010-2012-12-31 로 전화하기를", "contact"],
    ["010 2012.12.31", "contact"],
    ["2012.12.31.0105", "contact"],
    ["2012.12.31 5678", "contact"],
    ["2012.12.311 번", "contact"],
    ["2027.13.45 번", "contact"],
    ["2027.11.18 에 010-1234-5678", "contact"],
    ["씨발 잘되기를", "rude"],
    ["씨1발", "rude"],
    ["씨.발", "rude"],
    ["병신들 사라지기를", "rude"],
    ["개새끼 망하기를", "rude"],
    ["야동 많이 보기를", "rude"],
    ["FUCK 2026", "rude"],
    ["ㅅㅂ 되는 일이 없네", "rude"],
    ["ㅂㅅ", "rude"],
    ["ㅄ 같은 하루", "rude"],
    ["ㅈㄹ 그만하기를", "rude"],
    ["ㅅ.ㅂ", "rude"],
    ["씨\u034f발", "rude"],
    ["씨\u115f발", "rude"],
    ["씨\u1160발", "rude"],
    ["씨\u3164발", "rude"],
    ["씨\uffa0발", "rude"],
    ["씨\ufe0f발", "rude"],
    ["죽고\u3164 싶다", "care"],
    ["0\ufe0f\u20e31\ufe0f\u20e30\ufe0f\u20e3 1234 5678", "contact"],
    ["010/1234/5678", "contact"],
    ["01012340000원", "contact"],
    ["010-10000000원", "contact"],
    ["개병신", "rude"],
    ["병신아 잘 살아라", "rude"],
    ["이새끼야", "rude"],
    ["개새끼야", "rude"],
    ["우리 개새끼들", "rude"],
    ["시발 표정 봐라", "rude"],
    ["시발표정 봐라", "rude"],
    ["시발 표를 못 구했네", "rude"],
    ["병신고생해라", "rude"],
    ["개같은 하루", "rude"],
    ["강간 생각", "rude"],
    ["성폭행 하기를", "rude"],
  ])("%s 는 %s", (text, code) => {
    expect(codeOf(text, true)).toBe(code);
    expect(codeOf(text, false)).toBe(code);
  });

  it("40자까지는 된다", () => expect(codeOf("가".repeat(40))).toBe("ok"));

  it.each(["엄마 수술이 잘되기를", "항암을 잘 견디기를", "할머니가 퇴원하기를", "암 판정이 틀렸기를", "건강 검진이 깨끗하기를", "치매가 더디기를"])(
    "병을 뜻하는 말은 펴서 걸 때만 막는다: %s",
    (text) => expect([codeOf(text, true), codeOf(text, false)]).toEqual(["sick_open", "ok"]),
  );

  it("입원 이야기는 여전히 펴서 걸 때 막는다", () => expect(codeOf("할머니 입원이 짧기를")).toBe("sick_open"));

  it("「암」 한 글자로는 막지 않는다", () => expect(codeOf("암벽 등반에 성공하기를")).toBe("ok"));
});

it("화면도 부르는 파일이라 뒤돌아보는 정규식이 없다", async () => {
  const { readFile } = await import("node:fs/promises");
  expect(await readFile(new URL("../text-rules.ts", import.meta.url), "utf8")).not.toMatch(/\(\?<[=!]/);
});

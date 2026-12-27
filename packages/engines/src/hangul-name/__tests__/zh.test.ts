/** 한자의 한국 소리를 저장소에 이미 있는 이름과 본관, 손으로 적은 대만 이름 글자와 견준다. */
import { describe, expect, it } from "vitest";

import { CLANS } from "../../jibang/clans";
import { KOREAN_NAMES } from "../../korean-name/names";
import { readsRude } from "../rude";
import { hangulOfChinese, readHanja } from "../zh";
import READINGS from "../zh-readings.json";
import SAMPLE from "./zh-sample.json";

/** 표에 적힌 첫 소리다. 첫소리 법칙은 적용하지 않은 꼴이다. */
const plain = new Map([...READINGS.table.matchAll(/([가-힣])([^가-힣]+)/g)].flatMap(([, sound, all]) => [...all!].map((hanja) => [hanja, sound!] as const)));
const first = (hanja: string): string | undefined => readHanja(hanja)?.options[0];
const options = (hanja: string): readonly string[] | undefined => readHanja(hanja)?.options;

describe("한자의 한국 소리", () => {
  it("한국 이름 143개와 본관표의 한자가 모두 같은 소리다", () => {
    // 의령의 「령」 과 배천의 「배」 는 땅 이름에만 남은 소리다.
    const places = new Set(["\u5be7령", "\u767d배"]);
    const pairs = [
      ...KOREAN_NAMES.flatMap(({ hanja, hangul }) => [...hanja].map((one, at) => [one, hangul[at]!] as const)),
      ...CLANS.flatMap(({ seat, seatHanja }) => [...seatHanja].map((one, at) => [one, seat[at]!] as const)),
      ...CLANS.flatMap(({ surname, surnameHanja }) => [...surnameHanja].map((one, at) => [one, surname[at]!] as const)),
    ].filter(([hanja, sound]) => !places.has(hanja + sound));
    expect(pairs.length).toBeGreaterThan(600);
    for (const [hanja, sound] of pairs) expect([plain.get(hanja), first(hanja)], `${hanja} ${sound}`).toContain(sound);
  });

  it("대만에 흔한 성과 이름 글자에 빠진 것이 없고 소리가 손으로 적은 것과 같다", () => {
    const [surnames, given] = [SAMPLE.surnames.split(" "), SAMPLE.given.split(" ")];
    expect(surnames.length).toBeGreaterThanOrEqual(100);
    expect(given.length).toBeGreaterThanOrEqual(300);
    // 성은 가운데 이름자를 붙여 성으로 읽힌 소리를 본다. 자료에는 첫소리 법칙을 적용하기 전의 소리를 적었다.
    for (const one of surnames) expect(readHanja(`${one[0]}\u5fd7\u660e`)!.options[0]![0], one).toBe(headOf(one[1]!));
    for (const one of given) expect(plain.get(one[0]!), one).toBe(one[1]);
  });
});

/** 성에 쓰인 첫소리 법칙이다. 셈과 따로 손으로 적었다. */
const HEADS: Readonly<Record<string, string>> = { 림: "임", 리: "이", 류: "유", 료: "요", 뢰: "뇌", 려: "여", 라: "나", 로: "노", 량: "양", 람: "남", 련: "연", 륙: "육", 락: "낙" };
const headOf = (sound: string): string => HEADS[sound] ?? sound;

describe("한자 이름", () => {
  it.each([
    ["\u9673\u6021\u541b", ["진이군"]],
    ["\u6797\u5fd7\u660e", ["임지명"]],
    ["\u674e\u4f73\u7a4e", ["이가영"]],
    ["\u5289\u5fb7\u83ef", ["유덕화"]],
    ["\u6881\u671d\u5049", ["양조위"]],
    ["\u76e7\u5ee3\u4ef2", ["노광중"]],
    ["\u6c88\u4f73\u5b9c", ["심가의"]],
    ["\u91d1\u57ce\u6b66", ["김성무"]],
    ["\u674e\u5922\u9f8d", ["이몽룡"]],
    ["\u6210\u6625\u9999", ["성춘향"]],
    ["\u623f\u5b50", ["방자"]],
    ["\u8449\u554f", ["엽문", "섭문"]],
    ["\u6b50\u967d\u5a1c\u5a1c", ["구양나나"]],
    ["\u9673\u6797\u7f8e\u9e97", ["진임미려"]],
  ])("%s 를 읽는다", (hanja, hangul) => {
    expect(readHanja(hanja)).toEqual({ options: hangul, by: hangul.map(() => "hanja") });
  });

  it("이름의 첫 글자는 첫소리 법칙을 적용한 꼴과 적용하지 않은 꼴을 함께 낸다", () => {
    expect(options("\u674e\u9023\u6770")).toEqual(["이연걸", "이련걸"]);
    expect(options("\u9127\u9e97\u541b")).toEqual(["등여군", "등려군"]);
    expect(options("\u9e97\u541b"), "성 없이 이름만").toEqual(["여군", "려군"]);
    expect(options("\u674e\u9e97"), "외자 이름은 적용하지 않은 꼴이 먼저다").toEqual(["이려", "이여"]);
    expect(options("\u6797"), "성에는 늘 적용한다").toEqual(["임"]);
    expect(options("\u5f35\u7f8e\u9e97"), "이름의 끝 글자는 그대로다").toEqual(["장미려"]);
  });

  it("이름 안의 렬·률은 홀소리나 ㄴ 받침 뒤에서 열·율을 먼저 낸다", () => {
    expect(options("\u738b\u5fd7\u70c8")).toEqual(["왕지열", "왕지렬"]);
    expect(options("\u738b\u4fca\u70c8")).toEqual(["왕준열", "왕준렬"]);
    expect(options("\u9673\u5efa\u5f8b")).toEqual(["진건율", "진건률"]);
    expect(options("\u9673\u660e\u5f8b"), "ㅇ 받침 뒤에서는 그대로다").toEqual(["진명률"]);
    expect(options("\u674e\u70c8"), "외자 이름은 적용하지 않은 꼴이 먼저다").toEqual(["이렬", "이열"]);
  });

  it("소리가 둘인 글자는 후보로 내고 되풀이한 글자는 같은 소리로 읽는다", () => {
    expect(options("\u91d1\u9cf3")).toEqual(["김봉", "금봉"]);
    expect(options("\u738b\u6a02\u6a02")).toEqual(["왕낙락", "왕락락", "왕악악"]);
    expect(options("\u5c0f\u73b2\u73b2")).toEqual(["소령령"]);
  });

  it("띄어 쓰거나 가운뎃점을 넣어도 같다", () => {
    expect(readHanja(" \u9673 \u6021\u541b ")).toEqual(readHanja("\u9673\u6021\u541b"));
    expect(readHanja("\u6b50\u967d\u00b7\u5a1c\u5a1c")).toEqual(readHanja("\u6b50\u967d\u5a1c\u5a1c"));
  });

  it("한자가 아니거나 표에 없는 글자가 있으면 읽지 않는다", () => {
    for (const typed of ["", " ", "\u9673A", "\u3042", "\u3105", "김\u7f8e", "\u9673\u3400", "\u9648"]) expect(readHanja(typed), typed).toBeNull();
    expect(hangulOfChinese("\u9673A")).toBeNull();
    expect(hangulOfChinese("Vivian")?.options).toContain("비비안");
  });

  it("많아야 셋을 내고 긴 글에도 멈추지 않는다", () => {
    const long = readHanja("\u6a02\u884c\u8eca\u5ea6\u66f4\u6613".repeat(10))!;
    expect(long.options.length).toBeLessThanOrEqual(3);
    expect(long.by).toHaveLength(long.options.length);
  });

  it("다른 꼴로 친 글자와 드문 이름 글자를 읽는다", () => {
    expect(options("\u6e29\u6021\u541b"), "\u6eab 의 다른 꼴이다").toEqual(options("\u6eab\u6021\u541b"));
    const rare = { "\u5c1a": "상", "\u7fbf": "예", "\u7814": "연", "\u9109": "향", "\u73a8": "각", "\u9ec4": "황", "\u7dd1": "록", "\u6085": "열", "\u5fb3": "덕" };
    for (const [hanja, sound] of Object.entries(rare)) expect(plain.get(hanja), hanja).toBe(sound);
  });

  it("욕으로 읽히는 이름을 욕 거르기가 알아본다", () => {
    for (const typed of ["\u7d2b\u829d", "\u6797\u7d2b\u829d"]) expect(readsRude(first(typed)!), typed).toBe(true);
  });
});

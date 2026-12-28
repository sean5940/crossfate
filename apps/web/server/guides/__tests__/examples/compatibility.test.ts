/** 「사주 궁합 보는 법」 글의 표와 본문에 적은 셈을 엔진에서 다시 얻어 견준다. */
import { BRANCHES, computeSajuBirth, isStemUnion, pillarClock, STEMS, type BirthInput, type Branch, type Element } from "@crossfate/engines";
import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";
import { describe, expect, it, vi } from "vitest";

import { STEM_ELEMENT } from "@/content/date-tools/codes";
import { readPair } from "@/lib/pair-match/read";
import { getGuideArticles } from "@/server/guides/guide-source";

// 스무 해의 사주를 모두 세우는 시험이 있다.
vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const ELEMENT_WORDS = ["나무", "불", "흙", "쇠", "물"];
const BAD: readonly ZodiacTie[] = ["chung", "wonjin", "hyeong", "pa", "hae"];
/** 글이 적은 삼합 네 묶음이다. */
const TRIOS: readonly (readonly [Branch, Branch, Branch])[] = [["신", "자", "진"], ["사", "유", "축"], ["인", "오", "술"], ["해", "묘", "미"]];

/** 한국어 화면이 태어난 곳으로 쓰는 서울이다. 도시가 있어야 시각을 서울의 태양에 맞춘다. */
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540, place: { country: "KR", city: 1835848, name: "서울", tz: "Asia/Seoul" } };
const HARAM: BirthInput = { date: "1990-08-18", time: "11:50", ...SEOUL };
const DODAM: BirthInput = { date: "1994-08-02", time: "19:50", ...SEOUL };
const DODAM_NO_TIME: BirthInput = { date: DODAM.date, ...SEOUL };

const article = getGuideArticles().find(({ lang, slug }) => lang === "ko" && slug === "compatibility");
const blocks = article?.body ?? [];
const text = blocks.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const tables = blocks.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const sajuOf = (input: BirthInput) => computeSajuBirth(input).raw;
const nameOf = (pillar: { stem: string; branch: string } | null) => (pillar === null ? "" : `${pillar.stem}${pillar.branch}`);
const tiesBetween = (a: Branch, b: Branch) => tiesOf(BRANCHES.indexOf(a), BRANCHES.indexOf(b));
const isBad = (tie: ZodiacTie) => BAD.includes(tie);
const isGood = (tie: ZodiacTie) => tie === "yukhap" || tie === "samhap";

/** 이름 하나가 붙는 지지 짝을 차례대로 낸다. */
function branchPairs(tie: ZodiacTie): readonly string[] {
  return BRANCHES.flatMap((a, index) => BRANCHES.slice(index + 1).flatMap((b) => (tiesBetween(a, b).includes(tie) ? [`${a}·${b}`] : [])));
}

describe("사주 궁합 보는 법 글의 셈", () => {
  it("두 사람의 네 기둥이 맞다", () => {
    const [haram, dodam] = [sajuOf(HARAM), sajuOf(DODAM)];
    expect(tables[0]).toEqual([
      ["해(연주)", nameOf(haram.year), nameOf(dodam.year)],
      ["달(월주)", nameOf(haram.month), nameOf(dodam.month)],
      ["날(일주)", nameOf(haram.day), nameOf(dodam.day)],
      ["시각(시주)", nameOf(haram.hour), nameOf(dodam.hour)],
    ]);
    expect(text).toContain("하람은 1990년 8월 18일 오전 11시 50분에 태어났고 도담은 1994년 8월 2일 오후 7시 50분에 태어났어요.");
    expect(text).toContain(`시계보다 ${Math.round(-(pillarClock(HARAM)?.correctionMinutes ?? 0))}분 이르게`);
  });

  it("두 사람 사이에 붙는 이름이 맞다", () => {
    const { day, sign, people } = readPair(HARAM, DODAM);
    expect(people.map((person) => person.day)).toEqual([{ stem: "을", branch: "묘" }, { stem: "경", branch: "신" }]);
    expect(day).toMatchObject({ stemUnion: true, ties: ["wonjin"] });
    expect(sign.ties).toEqual(["samhap"]);
    // 6 은 말, 10 은 개다. 두 사람 모두 설날로 세나 입춘으로 세나 같다.
    expect(people.map((person) => [person.sign, person.sajuSign])).toEqual([[6, 6], [10, 10]]);
  });

  it("다섯 기운의 개수가 맞다", () => {
    const [haram, dodam] = [sajuOf(HARAM).elements, sajuOf(DODAM).elements];
    const expected = ELEMENTS.map((element, index) => [ELEMENT_WORDS[index], ...[haram[element], dodam[element], haram[element] + dodam[element]].map(String)]);
    expect(tables[2]).toEqual(expected);
  });

  it("위 글자 백 가지를 나눈 수가 맞다", () => {
    const pairs = STEMS.flatMap((a) => STEMS.map((b) => [a, b] as const));
    const step = ([a, b]: (typeof pairs)[number]) => (ELEMENTS.indexOf(STEM_ELEMENT[b]) - ELEMENTS.indexOf(STEM_ELEMENT[a]) + 5) % 5;
    const same = pairs.filter((pair) => step(pair) === 0);
    const feeding = pairs.filter((pair) => [1, 4].includes(step(pair)));
    const pressing = pairs.filter((pair) => [2, 3].includes(step(pair)));
    const unions = pairs.filter(([a, b]) => isStemUnion(a, b));
    expect(unions.every((pair) => pressing.includes(pair))).toBe(true);
    expect(text).toContain(`서로 만나게 하면 ${pairs.length}가지가 나와요.`);
    expect(text).toContain(`같은 기운이 ${same.length}가지, 한쪽이 다른 쪽을 낳는 사이가 ${feeding.length}가지, 누르는 사이가 ${pressing.length}가지예요. 합은 ${unions.length}가지인데`);
  });

  it("글자 짝 표와 흔한 정도가 맞다", () => {
    const days = Array.from({ length: 60 }, (_, index) => ({ stem: STEMS[index % 10]!, branch: BRANCHES[index % 12]! }));
    const pairs = days.flatMap((a) => days.map((b) => [a, b] as const));
    expect(text).toContain(`${pairs.length.toLocaleString("en-US")}쌍을 세어 얻었어요.`);

    const often = (count: number) => {
      expect(pairs.length % count).toBe(0);
      return `${pairs.length / count}쌍에 1쌍`;
    };
    const oftenTie = (tie: ZodiacTie) => often(pairs.filter(([a, b]) => tiesBetween(a.branch, b.branch).includes(tie)).length);
    const stemPairs = STEMS.flatMap((a, index) => STEMS.slice(index + 1).flatMap((b) => (isStemUnion(a, b) ? [`${a}·${b}`] : [])));
    expect(tables[1]).toEqual([
      ["위 글자의 합", stemPairs.join(", "), often(pairs.filter(([a, b]) => isStemUnion(a.stem, b.stem)).length)],
      ["육합", branchPairs("yukhap").join(", "), oftenTie("yukhap")],
      ["삼합", `${TRIOS.map((trio) => trio.join("·")).join(", ")} 안의 둘`, oftenTie("samhap")],
      ["충", branchPairs("chung").join(", "), oftenTie("chung")],
      ["원진", branchPairs("wonjin").join(", "), oftenTie("wonjin")],
    ]);

    // 삼합은 세 글자 묶음으로 적었으니 묶음 안의 짝을 모두 펴서 견준다.
    const inGroups = TRIOS.flatMap(([a, b, c]) => [[a, b], [b, c], [a, c]] as const);
    expect(inGroups.every(([a, b]) => tiesBetween(a, b).includes("samhap"))).toBe(true);
    expect(inGroups).toHaveLength(branchPairs("samhap").length);
  });

  it("일지와 띠에 나쁜 이름이 붙는 비율이 맞다", () => {
    const indexes = BRANCHES.map((_, index) => index);
    const twelve = indexes.flatMap((a) => indexes.map((b) => tiesOf(a, b)));
    const all = twelve.flatMap((day) => twelve.map((sign) => [...day, ...sign]));
    const percent = (match: (ties: readonly ZodiacTie[]) => boolean) => Math.round((all.filter(match).length / all.length) * 100);
    expect(text).toContain(`충이나 원진이 있는 쌍이 100쌍 가운데 ${percent((ties) => ties.some((tie) => tie === "chung" || tie === "wonjin"))}쌍이에요.`);
    expect(text).toContain(`형, 파, 해라는 이름까지 넣으면 ${percent((ties) => ties.some(isBad))}쌍으로 절반이 넘어요.`);
    expect(text).toContain(`나쁜 이름과 함께 붙은 쌍도 ${percent((ties) => ties.some(isGood) && ties.some(isBad))}쌍이에요.`);
  });

  it("다섯 기운이 다 차는 쌍의 비율이 맞다", () => {
    // 있는 기운의 묶음마다 사주를 세면 모든 쌍을 하나씩 만나게 하지 않아도 비율이 정확히 나온다.
    const counts = new Map<number, number>();
    let total = 0;
    for (let at = Date.UTC(1990, 0, 1); at < Date.UTC(2010, 0, 1); at += DAY_MS) {
      const date = new Date(at).toISOString().slice(0, 10);
      for (let hour = 0; hour < 24; hour += 2) {
        const { elements } = sajuOf({ date, time: `${String(hour).padStart(2, "0")}:00`, ...SEOUL });
        const mask = ELEMENTS.reduce((sum, element, index) => (elements[element] > 0 ? sum | (1 << index) : sum), 0);
        counts.set(mask, (counts.get(mask) ?? 0) + 1);
        total += 1;
      }
    }
    const FULL = 31;
    let filled = 0;
    let mutual = 0;
    for (const [a, countA] of counts) {
      for (const [b, countB] of counts) {
        if ((a | b) !== FULL) continue;
        filled += countA * countB;
        if (a !== FULL && b !== FULL) mutual += countA * countB;
      }
    }
    const percent = (count: number) => Math.round((count / total ** 2) * 100);
    expect(text).toContain(`100쌍 가운데 ${percent(filled)}쌍은 둘을 더하면 다섯 기운이 다 있었어요.`);
    expect(text).toContain(`서로 채운 쌍은 ${percent(mutual)}쌍이에요.`);
  });

  it("도담의 시각을 비우거나 0시 10분으로 바꾼 값이 맞다", () => {
    const [timed, untimed] = [sajuOf(DODAM), sajuOf(DODAM_NO_TIME)];
    expect(untimed.hour).toBeNull();
    expect(nameOf(timed.hour)).toBe("병술");
    expect([timed.elements.화, untimed.elements.화, timed.elements.토, untimed.elements.토]).toEqual([1, 0, 3, 2]);
    expect(text).toContain("도담의 시각을 비우면 병과 술이 빠져요. 하나뿐이던 불이 없어지고 흙은 셋에서 둘이 돼요.");

    const early = sajuOf({ ...DODAM_NO_TIME, time: "00:10" });
    expect(nameOf(early.day)).toBe("기미");
    expect(text).toContain("0시 10분에 태어났다고 바꿔 볼게요.");
    expect(text).toContain(`일주가 ${nameOf(early.day)}로 바뀌어요.`);
    const { day } = readPair(HARAM, { ...DODAM_NO_TIME, time: "00:10" });
    expect(day).toMatchObject({ stemUnion: false, ties: ["samhap"] });
    expect(text).toContain("아래 글자는 삼합 가운데 둘이 돼요.");
  });
});

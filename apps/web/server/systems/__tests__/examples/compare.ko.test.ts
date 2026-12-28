// @vitest-environment node
/** 한국어 비교 여섯 쪽의 보기와 물음에 적은 값을 엔진에서 다시 얻어 견준다. */
import type { AxisId, Basis } from "@crossfate/axes";
import { computeBirthReadings, computePillars, type SystemId } from "@crossfate/engines";
import { signName, withJosa } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import compares from "@/i18n/ko/compares.json";

import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, LIFE_PATHS, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, compareWritten, systemsOf, type ComparePair } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const COUNTS = ["영", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉", "열"] as const;
const read = (date: string = COMPARE_PERSON.date, time: string | null = COMPARE_PERSON.time) => computeBirthReadings(birthIn("ko", { date, time }));
const person = read();
const { answer, sides } = answersIn("ko");
const page = (pair: ComparePair) => compareWritten("ko", pair);
const saju = person.saju.raw;
const thai = person.thai.raw;
const western = person.western.raw;
const numerology = person.numerology.raw;
const zodiac = (body: "sun" | "moon" | "asc") => signName(western[body]!.sign.index, "ko");

/** 표가 물음마다 쓰는 말이다. 앞이 물음의 앞쪽(양수), 뒤가 뒤쪽(음수)이다. */
const WORDS: Readonly<Record<ComparePair, Partial<Record<AxisId, readonly [string, string]>>>> = {
  "saju-vs-thai": {
    B4: ["늦게 붙음", "일찍 붙음"],
    D1: ["조직 밖", "조직 안"],
    A1: ["사람을 만나며", "혼자 있으며"],
    B2: ["굴려 키움", "모아 둠"],
    C2: ["바로 부딪힘", "한발 물러섬"],
  },
  "saju-vs-western": {
    A3: ["자주 옮김", "한곳에 머묾"],
    C1: ["빨리 다가감", "천천히 다가감"],
    D4: ["더 집중함", "여유가 있어야 함"],
    B1: ["들쭉날쭉", "일정하게"],
    D2: ["여러 갈래", "한 우물"],
  },
  "thai-vs-western": {
    A2: ["먼저 나섬", "지켜봄"],
    C3: ["짧고 강함", "오래감"],
    D3: ["평판", "실적"],
    B3: ["위험을 감수", "원금을 지킴"],
    C2: ["그 자리에서", "시간을 둠"],
  },
  "saju-vs-numerology": {
    A2: ["먼저 손댐", "지켜봄"],
    B3: ["모험하는 쪽", "지키는 쪽"],
    B4: ["늦은 나이", "이른 나이"],
    C3: ["짧고 뜨거움", "길고 잔잔함"],
    D3: ["퍼진 이름", "해낸 실적"],
  },
  "thai-vs-numerology": {
    A3: ["자주 옮김", "오래 머묾"],
    C1: ["곧장 다가감", "천천히 다가감"],
    E1: ["나이 들어", "젊어서"],
    B1: ["들쭉날쭉", "꼬박꼬박"],
    D2: ["여럿을 함께", "하나를 깊게"],
  },
  "western-vs-numerology": {
    A1: ["여럿이 있을 때", "혼자 있을 때"],
    A4: ["바로 말함", "삭인 뒤 말함"],
    C4: ["각자 시간도", "늘 붙어서"],
    B2: ["굴려서 늘림", "쥐고 있음"],
    D1: ["간섭 없는 곳", "틀 잡힌 회사"],
  },
};

/** 엔진이 낸 까닭을 표의 괄호에 적을 수 있는 말로 바꾼다. */
function reasonsOf(basis: Basis): string[] {
  switch (basis.key) {
    case "saju.list":
    case "saju.vs": {
      const terms = basis.key === "saju.list" ? basis.items : [...basis.left, ...basis.right];
      const counts: Readonly<Record<string, number>> = { ...saju.tenGods, ...saju.groups };
      // 하나도 없는 글자는 까닭으로 적지 않는다.
      return terms.flatMap(({ gods }) => gods).filter((god) => counts[god]! > 0).map((god) => `${god} ${COUNTS[counts[god]!]}`);
    }
    case "saju.wealthPosition":
      return basis.late === 2 && basis.early === 0 ? ["일지·시지", "날과 시의 재물"] : [];
    case "thai.born":
    case "thai.planet":
    case "thai.planetKeyword":
      return [thai.day.planetKo];
    case "thai.house":
      return [thai.byHouse[basis.house].day.planetKo];
    case "thai.twoHouses":
      return [`${withJosa(thai.byHouse[basis.a.house].day.planetKo, "과")} ${thai.byHouse[basis.b.house].day.planetKo}`];
    case "western.elements": {
      if (basis.parts.length === 1) return [`${zodiac("moon")} 달`];
      const elements = basis.parts.map(({ body }) => western[body]!.sign.element);
      expect(elements.toSorted()).toEqual(["공기", "공기", "불"]);
      return ["불·공기", "불과 공기", `${zodiac("moon")} 달`];
    }
    case "western.modes":
      return [basis.parts.filter(({ body }) => western[body]!.sign.mode === "고정").map(({ sign }) => signName(sign, "ko").replace("자리", "")).join("·")];
    case "western.asc":
      return [`${signName(basis.sign, "ko").replace("자리", "")} 상승궁`];
    case "numerology.blend":
    case "numerology.life":
      return [`생명수 ${basis.life}`];
    default:
      return [];
  }
}

describe.each(COMPARE_PAIRS)("한국어 %s 의 보기", (pair) => {
  const { tables, text } = page(pair);
  const rows = tables[0]!.rows;
  const axes: readonly AxisId[] = [...COMPARE_ROWS[pair].same, ...COMPARE_ROWS[pair].opposite];

  it("표의 답과 까닭이 엔진과 같다", () => {
    expect(rows).toHaveLength(axes.length);
    axes.forEach((axis, i) => {
      systemsOf(pair).forEach((system: SystemId, column) => {
        const { score, basis } = answer(system, axis)!;
        const [positive, negative] = WORDS[pair][axis]!;
        const word = score > 0 ? positive : negative;
        const cell = rows[i]![column + 1]!;
        expect(score, `${axis} ${system}`).not.toBe(0);
        expect(reasonsOf(basis).map((reason) => `${word} (${reason})`), `${axis} ${system}`).toContain(cell);
        expect(cell.length, cell).toBeLessThanOrEqual(18);
      });
    });
  });

  it("같은 쪽과 반대쪽의 개수가 엔진과 같다", () => {
    const { same, opposite, silent } = sides(pair);
    const [s, o] = [COUNTS[same.length], COUNTS[opposite.length]];
    const written: Readonly<Record<ComparePair, string>> = {
      "saju-vs-thai": `같은 쪽이 ${s}, 반대쪽이 ${o}이에요. 나머지 ${COUNTS[silent.length]}은`,
      "saju-vs-western": `같은 쪽이 ${s}, 반대쪽이 ${o}이에요. ${COUNTS[silent.length]}는 사주가 어느 쪽도 고르지 않았고`,
      "thai-vs-western": `${s}은 같은 쪽, ${o}은 반대쪽이에요. 두 가지는 태국 점성술이`,
      "saju-vs-numerology": `같은 쪽이 ${s}, 반대쪽이 ${o}로 엇갈린 답이 더 많아요. 두 가지는 사주가`,
      "thai-vs-numerology": `겹친 답은 ${s}, 엇갈린 답은 ${o}이에요. ${COUNTS[silent.length]}는 태국 점성술이`,
      "western-vs-numerology": `${s}이 같은 쪽, ${o}이 반대쪽이에요. 네 가지는 견줄 수 없어요.`,
    };
    expect(text).toContain(written[pair]);
    // 어느 방식이 가운데였는지, 몇 개를 묻지 않는지다.
    const quiet = { "saju-vs-thai": 4, "saju-vs-western": 1, "thai-vs-western": 2, "saju-vs-numerology": 2, "thai-vs-numerology": 1, "western-vs-numerology": 0 };
    expect(silent).toHaveLength(quiet[pair]);
    const blamed: Partial<Record<ComparePair, SystemId>> = { "saju-vs-western": "saju", "thai-vs-western": "thai", "saju-vs-numerology": "saju", "thai-vs-numerology": "thai" };
    const system = blamed[pair];
    if (system !== undefined) for (const axis of silent) expect(answer(system, axis)!.score, axis).toBe(0);
  });

  it("태어난 때와 곳을 적는다", () => {
    expect(new Date(COMPARE_PERSON.date).getUTCDay()).toBe(2);
    for (const word of ["1998년 2월 10일", "화요일", "밤 9시 50분", "서울"]) expect(text).toContain(word);
  });
});

describe("한국어 비교 보기의 문단", () => {
  it("네 기둥, 별자리, 두 수가 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(birthIn("ko", COMPARE_PERSON));
    for (const pair of ["saju-vs-thai", "saju-vs-western", "saju-vs-numerology"] as const) expect(page(pair).text).toContain(`${year}년, ${month}월, ${day}일, ${hour}시`);
    for (const pair of ["saju-vs-western", "thai-vs-western"] as const) expect(page(pair).text).toContain(`해가 ${zodiac("sun")}, 달이 ${zodiac("moon")}, 상승궁이 ${zodiac("asc")}`);
    expect(page("western-vs-numerology").text).toContain(`해 ${zodiac("sun")}, 달 ${zodiac("moon")}, 상승궁 ${zodiac("asc")}를 꺼내요.`);
    expect(page("western-vs-numerology").text).toContain(`생명수 ${numerology.lifePath.n}과 태어난 날의 재능수 ${numerology.birthday.n}을`);
    expect(page("western-vs-numerology").text).toContain(`${zodiac("sun")}와 사자자리는 한번 쥔 것을 지키는`);
    const sum = [...COMPARE_PERSON.date.replaceAll("-", "").replace("02", "2")].map(Number);
    const total = sum.reduce((a, b) => a + b, 0);
    expect(page("saju-vs-numerology").text).toContain(`${sum.join("+")}을 더한 ${total}을 ${numerology.lifePath.n}으로 줄여`);
    expect(page("saju-vs-numerology").text).toContain(`‘${numerology.lifePath.keyword}’으로 풀어요`);
  });

  it("엇갈린 줄과 같은 줄을 푼 말이 재료와 같다", () => {
    expect(page("saju-vs-thai").text).toContain(`관성이 ${COUNTS[saju.groups.관성]}이나 있어요`);
    expect(saju.stages.slice(2).map(({ tenGod }) => tenGod)).toEqual(["정재", "편재"]);
    expect(page("saju-vs-thai").text).toContain(`${withJosa(thai.byHouse.mula.day.planetKo, "가")} 기반 자리에`);
    const { 정재, 편재, 편관 } = saju.tenGods;
    expect(편관).toBe(saju.groups.관성);
    expect(page("saju-vs-thai").text).toContain(`사주의 관성 ${COUNTS[편관]}은 모두 거센 쪽인 편관이라`);
    expect(page("saju-vs-thai").text).toContain(`꾸준한 돈으로 읽는 정재가 ${COUNTS[정재]}이라서`);
    expect(page("saju-vs-western").text).toContain(`정재가 ${COUNTS[정재]}, 오르내리는 돈인 편재가 ${COUNTS[편재]}라`);
    expect(page("saju-vs-numerology").text).toContain(`정재가 ${COUNTS[정재]}이고 편재가 ${COUNTS[편재]}라`);
    expect(page("saju-vs-numerology").text).toContain(`편관이 ${COUNTS[편관]} 있고`);
    expect(page("saju-vs-numerology").answers[2]).toContain(`편관이 ${COUNTS[편관]}이고 나를 돕는 인성이 없어서`);
    expect(saju.groups.인성).toBe(0);
    expect(page("thai-vs-western").text).toContain(`그 자리가 ${thai.byHouse.utsaha.day.planetKo}이고`);
    expect(page("thai-vs-numerology").text).toContain(`그 자리가 ${thai.byHouse.deja.day.planetKo}이에요`);
    expect([western.sun, western.moon, western.asc!].map(({ sign }) => sign.element)).toEqual(["공기", "불", "공기"]);
    expect([western.sun, western.moon, western.asc!].map(({ sign }) => sign.mode)).toEqual(["고정", "고정", "활동"]);
  });
});

describe("한국어 비교 물음의 셈", () => {
  const percent = (value: number) => `${value.toFixed(1)}%`;

  it("같은 쪽 비율과 우연의 비율이 셈과 같다", () => {
    for (const pair of COMPARE_PAIRS) {
      const first = page(pair).answers[0]!;
      const found = [...first.matchAll(/\d+\.\d%/g)].map(([value]) => value);
      expect(found.toSorted(), pair).toEqual([percent(AGREEMENT[pair]), percent(BY_CHANCE[pair])].toSorted());
      expect(first, pair).toContain("교차운세");
    }
    for (const pair of ["saju-vs-thai", "thai-vs-western"] as const) expect(page(pair).answers[0]).toContain(AGREEMENT_DAYS.toLocaleString("en-US"));
    const { same, opposite } = sides("saju-vs-western");
    expect([same.length, same.length + opposite.length]).toEqual([10, 14]);
    expect(page("saju-vs-western").answers[0]).toContain("열네 물음에서 열이 같았지만");
  });

  it("하루의 갈래와 48시간이 셈과 같다", () => {
    expect([ONE_DAY.saju, ONE_DAY.thai, ONE_DAY.numerology, WEDNESDAY_THAI]).toEqual([14, 2, 1, 3]);
    expect(page("saju-vs-thai").answers[1]).toContain("여덟 글자는 시각에 따라 열네 갈래");
    expect(page("saju-vs-thai").answers[1]).toContain("태국 점성술은 두 갈래예요.");
    expect(page("saju-vs-thai").answers[1]).toContain("새벽, 낮, 밤이 달라서 세 갈래");
    expect(read(COMPARE_PERSON.date, "05:59").thai.raw.day.key).toBe("mon");
    expect(read(COMPARE_PERSON.date, "06:00").thai.raw.day.key).toBe("tue");
    expect(page("saju-vs-numerology").answers[1]).toContain("여덟 글자가 열네 갈래예요.");
    expect(page("saju-vs-numerology").answers[1]).toContain(`생명수 ${numerology.lifePath.n}, 재능수 ${numerology.birthday.n}이에요`);
    expect(page("thai-vs-numerology").answers[1]).toContain(`일주일 168시간 가운데 ${THAI_SHIFTED_HOURS}시간`);
  });

  it("두 시간 일찍 태어났을 때의 시주와 지금 시주가 이어지는 시각", () => {
    const hourAt = (time: string) => computePillars(birthIn("ko", { date: COMPARE_PERSON.date, time })).hour;
    expect(page("saju-vs-numerology").answers[1]).toContain(`시주가 ${hourAt("21:50")}가 아니라 ${hourAt("19:50")}이에요.`);
    expect(["21:32", "21:33", "23:32", "23:33"].map((time) => hourAt(time) === hourAt("21:50"))).toEqual([false, true, true, false]);
    expect(page("saju-vs-western").answers[2]).toContain(`밤 9시 33분부터 11시 32분까지 모두 ${hourAt("21:50")}시예요.`);
  });

  it("상승궁이 이어지는 시간과 천칭자리가 시작한 시각", () => {
    const start = Date.parse(`${COMPARE_PERSON.date}T00:00:00Z`);
    const signAt = (minute: number) => {
      const iso = new Date(start + minute * 60_000).toISOString();
      return read(iso.slice(0, 10), iso.slice(11, 16)).western.raw.asc!.sign.index;
    };
    const turns: number[] = [];
    let previous = signAt(0);
    for (let minute = 1; turns.length < 13; minute += 1) {
      const sign = signAt(minute);
      if (sign !== previous) turns.push(minute);
      previous = sign;
    }
    const spans = turns.slice(1).map((minute, i) => minute - turns[i]!);
    expect(page("saju-vs-western").answers[2]).toContain(`짧으면 ${Math.min(...spans)}분, 길면 ${Math.max(...spans)}분 만에`);
    expect(turns).toContain(21 * 60 + 11);
    expect(page("saju-vs-western").answers[2]).toContain("천칭자리는 밤 9시 11분에 시작했으니 40분만 일찍 태어났어도 처녀자리");
    expect([signName(signAt(21 * 60 + 10), "ko"), signName(signAt(21 * 60 + 11), "ko")]).toEqual(["처녀자리", "천칭자리"]);
    // 옛 글의 「세 시간쯤 다르면 상승궁이 달라져요」 가 늘 맞으려면 가장 긴 칸이 세 시간보다 짧아야 한다.
    expect(Math.max(...spans)).toBeLessThan(180);
  });

  it("입춘과 물병자리의 자리, 교차운세의 띠", () => {
    const sunAt = (iso: string) => read(iso.slice(0, 10), iso.slice(11)).western.raw.sun;
    expect([sunAt("2026-01-20T00:00"), sunAt("2026-01-21T00:00")].map(({ sign }) => signName(sign.index, "ko"))).toEqual(["염소자리", "물병자리"]);
    expect(sunAt("2026-02-04T00:00").longitude).toBeLessThan(315);
    expect(sunAt("2026-02-05T00:00").longitude).toBeGreaterThan(315);
    expect(page("saju-vs-western").answers[1]).toContain("1월 20일에 해가 물병자리에 들고 보름 뒤인 2월 4일이 입춘");
    expect([thai.zodiac.ko, saju.year.branch]).toEqual(["호랑이해", "인"]);
    expect(read("1997-06-01").thai.raw.zodiac.ko).toBe("소해");
    expect(page("saju-vs-thai").answers[2]).toContain("둘 다 호랑이띠지만 쏭끄란으로 세면 아직 소띠예요.");
  });

  it("일주일 뒤 화요일의 생명수, 낮 12시의 달, 열두 가지 생명수", () => {
    const later = read("1998-02-17");
    expect([later.thai.raw.day.key, later.numerology.raw.lifePath.n]).toEqual([thai.day.key, 1]);
    expect(page("thai-vs-numerology").answers[0]).toContain(`생명수는 ${numerology.lifePath.n}에서 ${later.numerology.raw.lifePath.n}로 바뀌어요.`);

    // 시각을 비우면 낮 12시로 셈한다. 이날 0시 무렵은 달이 별자리를 막 넘은 때라 엔진의 어림셈이 실제 하늘과 어긋난다. 글에 쓰지 않는다.
    const noon = [read(COMPARE_PERSON.date, null), read(COMPARE_PERSON.date, "12:00")];
    expect(noon.map((birth) => signName(birth.western.raw.moon.sign.index, "ko"))).toEqual([zodiac("moon"), zodiac("moon")]);
    expect(page("western-vs-numerology").answers[1]).toContain(`낮 12시로 셈해도 달이 그대로 ${zodiac("moon")}예요.`);
    expect(Math.round(MOON_CHANGES / 10)).toBe(4);
    expect(page("western-vs-numerology").answers[1]).toContain("달은 열흘에 나흘쯤 하루 사이에");
    expect(read(COMPARE_PERSON.date, null).western.raw.asc).toBeNull();

    expect(LIFE_PATHS).toHaveLength(12);
    const old = (slug: ComparePair) => compares.find((compare) => compare.slug === slug)!;
    expect(old("saju-vs-numerology").difference[2]).toContain("1부터 9까지와 11, 22, 33을 더한 열두 가지뿐");
    expect(old("saju-vs-numerology").table[1]!.right).toBe("생명수 열두 가지");
    expect(old("western-vs-numerology").table[2]!.right).toBe("생명수는 열두 가지");
  });

  it("수비학과 서양 점성술에 묻지 않는 것", () => {
    const missing = (system: SystemId) => (["B4", "C2", "D4", "E1"] as const).filter((axis) => answer(system, axis) === undefined);
    expect(missing("numerology")).toEqual(["C2", "D4"]);
    expect(missing("western")).toEqual(["B4", "E1"]);
    expect([answer("saju", "C2")!.score > 0, answer("saju", "D4")!.score > 0]).toEqual([true, true]);
  });
});

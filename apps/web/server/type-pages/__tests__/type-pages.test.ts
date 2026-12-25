import { TYPE_KEYS, computeAxes } from "@crossfate/axes";
import { typeNames, withJosa } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { TYPE_PAGE_COPY_KO, TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { conventionsCopyCheck } from "@/server/guides/guide-copy";

import { SYSTEM_ORDER, SYSTEM_VALUE_IDS, SYSTEM_VALUE_LABELS_KO, SYSTEM_VALUE_SHORT_KO } from "../system-values";
import { otherTypes, typePageCopyViolations, validateTypePageCopy } from "../type-page-content";
import {
  TYPE_PROFILE_SCAN,
  chooseLeading,
  exampleBirthInput,
  formatTypeExampleLine,
  getTypeProfiles,
  parseTypeExampleLine,
} from "../type-profiles";
import type { TypeExample } from "../type-profiles";

describe("type profile examples resolve", () => {
  const file = getTypeProfiles();
  const profiles = Object.values(file.types);

  it("생성 파일은 유형 32개와 훑은 입력 65745 개와 체계마다 1.1 이상인 최대 끌림을 담는다", () => {
    expect(Object.keys(file.types).sort()).toEqual([...TYPE_KEYS].sort());
    expect(file.totalInputs).toBe(65_745);
    expect(file.scan).toEqual(TYPE_PROFILE_SCAN);
    for (const system of SYSTEM_ORDER) expect(file.maxLiftBySystem[system], `${system} 최대 끌림`).toBeGreaterThanOrEqual(1.1);
  });

  it("유형마다 입력이 있고 체계 통계가 값 표 순서로 비율 합 1 을 이루며 입력 합계가 훑은 수와 같다", () => {
    expect(profiles.reduce((sum, profile) => sum + profile.inputs, 0)).toBe(file.totalInputs);
    for (const profile of profiles) {
      expect(profile.inputs, `${profile.typeKey} 입력 수`).toBeGreaterThan(0);
      for (const system of SYSTEM_ORDER) {
        const stats = profile.systems[system];
        expect(stats.map((stat) => stat.value), `${profile.typeKey} ${system} 값 순서`).toEqual(SYSTEM_VALUE_IDS[system]);
        expect(stats.reduce((sum, stat) => sum + stat.share, 0), `${profile.typeKey} ${system} 비율 합`).toBeCloseTo(1, 2);
      }
    }
  });

  it("끌린 값은 체계마다 1~2개이고 통계 안의 값이며 chooseLeading 결과와 같다", () => {
    for (const profile of profiles) {
      for (const system of SYSTEM_ORDER) {
        const leading = profile.leading[system];
        expect(leading.length, `${profile.typeKey} ${system} 끌린 값 수`).toBeGreaterThanOrEqual(1);
        expect(leading.length, `${profile.typeKey} ${system} 끌린 값 수`).toBeLessThanOrEqual(2);
        expect(leading, `${profile.typeKey} ${system} 끌린 값`).toEqual(chooseLeading(profile.systems[system]));
      }
    }
  });

  it("예시는 유형마다 1~2개이고 계산에 넣으면 그 유형이 나오며 예시 줄이 왕복한다", () => {
    for (const profile of profiles) {
      expect(profile.examples.length, `${profile.typeKey} 예시 수`).toBeGreaterThanOrEqual(1);
      expect(profile.examples.length, `${profile.typeKey} 예시 수`).toBeLessThanOrEqual(2);
      for (const example of profile.examples) {
        expect(computeAxes(exampleBirthInput(example)).typeKey, `${profile.typeKey} 예시 ${example.date}`).toBe(profile.typeKey);
        expect(parseTypeExampleLine(formatTypeExampleLine(example)), `${profile.typeKey} 예시 줄 왕복`).toEqual(example);
      }
    }
  });
});

describe("type example line round trip", () => {
  const SAMPLES: readonly TypeExample[] = [
    { date: "1992-02-11", gender: null },
    { date: "1985-10-05", gender: "female" },
    { date: "2004-12-31", gender: "male" },
    { date: "1950-01-01", gender: "male" },
    { date: "2000-02-29", gender: null },
  ];

  it("월·일이 한 자리든 두 자리든 세 성별 모두 줄로 적었다가 읽으면 처음 예시로 돌아온다", () => {
    for (const sample of SAMPLES) expect(parseTypeExampleLine(formatTypeExampleLine(sample))).toEqual(sample);
  });

  it("월·일에 0 을 채우지 않고 성별이 있으면 뒤에 붙여 쓴다", () => {
    expect(formatTypeExampleLine({ date: "1992-02-11", gender: null })).toBe("1992년 2월 11일생");
    expect(formatTypeExampleLine({ date: "1985-10-05", gender: "female" })).toBe("1985년 10월 5일생 여성");
    expect(formatTypeExampleLine({ date: "1950-01-01", gender: "male" })).toBe("1950년 1월 1일생 남성");
  });

  it("공백이 겹치거나 앞뒤에 있어도 읽고 날짜는 두 자리로 채운다", () => {
    expect(parseTypeExampleLine("  1992년  2월 1일생   여성 ")).toEqual({ date: "1992-02-01", gender: "female" });
  });

  it("줄 꼴이 아니거나 없는 날짜거나 성별 낱말이 틀리면 던진다", () => {
    expect(() => parseTypeExampleLine("1992-02-11")).toThrow();
    expect(() => parseTypeExampleLine("2001년 2월 30일생")).toThrow();
    expect(() => parseTypeExampleLine("1992년 2월 11일생 여자")).toThrow();
    expect(() => parseTypeExampleLine("")).toThrow();
  });

  it("예시를 계산 입력으로 바꾸면 성별이 없을 때 날짜만 담고 있을 때 성별을 더한다", () => {
    expect(exampleBirthInput({ date: "1992-02-11", gender: null })).toEqual({ date: "1992-02-11" });
    expect(exampleBirthInput({ date: "1992-02-11", gender: "male" })).toEqual({ date: "1992-02-11", gender: "male" });
  });
});

/** 수비학 값 이름 끝 숫자를 읽는 소리로 바꾼다. 받침은 글자가 아니라 소리로 정한다. */
const NUMBER_READING: Readonly<Record<string, string>> = {
  "1": "일",
  "2": "이",
  "3": "삼",
  "4": "사",
  "5": "오",
  "6": "육",
  "7": "칠",
  "8": "팔",
  "9": "구",
  "11": "십일",
  "22": "이십이",
  "33": "삼십삼",
};
const JOSA_AFTER_NAME = ["이에요", "예요", "으로", "은", "는", "이", "가", "을", "를", "과", "와", "로"] as const;

/** 값 이름 바로 뒤에 붙은 조사가 그 이름의 받침과 맞는지 보고 어긋난 것을 `이름+조사` 로 모은다. */
function josaProblems(text: string, names: readonly string[]): string[] {
  const problems: string[] = [];
  for (const name of names) {
    const reading = name.replace(/\d+$/, (digits) => NUMBER_READING[digits] ?? digits);
    const found = text.matchAll(new RegExp(`${name}(${JOSA_AFTER_NAME.join("|")})(?![가-힣])`, "g"));
    for (const [, josa = ""] of found) {
      if (withJosa(reading, josa as (typeof JOSA_AFTER_NAME)[number]) !== `${reading}${josa}`) problems.push(`${name}${josa}`);
    }
  }
  return problems;
}

describe("type page copy 조사 점검 함수", () => {
  it("받침에 맞는 조사만 붙은 글에서는 어긋난 조사를 내지 않는다", () => {
    expect(josaProblems("정화는 7이에요. 2예요. 화요일을 봐요.", ["정화", "7", "2", "화요일"])).toEqual([]);
  });

  it("받침과 어긋난 조사를 이름과 함께 모두 낸다", () => {
    expect(josaProblems("정화은 7가 2이에요.", ["정화", "7", "2"])).toEqual(["정화은", "7가", "2이에요"]);
  });
});

const copyKeys = Object.keys(TYPE_PAGE_COPY_KO);

describe("type page copy", () => {
  const check = conventionsCopyCheck();

  it.each(copyKeys)("type page copy %s", (typeKey) => {
    const copy = { [typeKey]: TYPE_PAGE_COPY_KO[typeKey] as (typeof TYPE_PAGE_COPY_KO)[string] };
    expect(typePageCopyViolations(copy, check).filter((violation) => violation.typeKey === typeKey)).toEqual([]);
  });

  it.each(copyKeys)("type page copy rules %s", (typeKey) => {
    expect(validateTypePageCopy().filter((line) => line.startsWith(`${typeKey}:`))).toEqual([]);
  });

  it("type page copy josa", () => {
    const problems = copyKeys.flatMap((typeKey) => {
      const profile = getTypeProfiles().types[typeKey];
      const copy = TYPE_PAGE_COPY_KO[typeKey];
      if (profile === undefined || copy === undefined) return [`${typeKey}: 통계나 문구가 없다`];
      return SYSTEM_ORDER.flatMap((system) => {
        const names = profile.leading[system].flatMap((id) => [SYSTEM_VALUE_SHORT_KO[system][id] ?? "", SYSTEM_VALUE_LABELS_KO[system][id] ?? ""]);
        const texts = [copy.systems[system], ...copy.faq.flatMap((item) => [item.question, item.answer])];
        return texts.flatMap((text) => josaProblems(text, names)).map((problem) => `${typeKey}: ${problem}`);
      });
    });
    expect(problems).toEqual([]);
  });

  it("type page copy is valid", () => {
    expect(validateTypePageCopy()).toEqual([]);
  });

  it("type page copy target count", () => {
    expect(copyKeys).toHaveLength(32);
    expect([...copyKeys].sort()).toEqual([...TYPE_KEYS].sort());
    const seen: string[] = [];
    typePageCopyViolations(TYPE_PAGE_COPY_KO, (unit) => {
      seen.push(unit.id);
      return [];
    });
    expect(new Set(seen).size, "단위 id 가 겹치면 위반이 한 줄로 합쳐져 대상 수가 줄어든다").toBe(seen.length);
    for (const typeKey of TYPE_KEYS) {
      expect(seen.filter((id) => id.startsWith(`${typeKey}#`)), `${typeKey} 단위`).toHaveLength(10);
    }
  });

  it("type page copy ui", () => {
    const fields = Object.entries(TYPE_PAGE_UI_COPY_KO).flatMap(([field, value]) =>
      typeof value === "string" ? [[field, value]] : Object.entries(value).map(([inner, text]) => [`${field}.${inner}`, String(text)]),
    );
    expect(typePageCopyViolations({}, check).filter((violation) => violation.typeKey === null)).toEqual([]);
    // 예외 없이 검사기를 돌렸을 때 걸리는 사유가 `이 유형` 하나뿐이어야 건너뛰는 범위가 그 하나로 묶인다.
    const reasons = new Set(fields.flatMap(([field = "", text = ""]) => check({ id: `ui#${field}`, text, lang: "ko" })));
    expect(reasons).toEqual(new Set(["AI 투 표현: 이 유형"]));
  });
});

describe("유형 쪽 아래의 다른 유형", () => {
  it.each(["ko", "en", "ja", "th"] as const)("%s 서른두 쪽이 저마다 여덟 번씩 걸리고 자기 쪽은 걸지 않는다", (locale) => {
    const nameOf = (key: string) => typeNames(locale)[key]?.name;
    const linked = TYPE_KEYS.flatMap((key) => {
      const others = otherTypes(key, locale).map((type) => type.name);
      expect(new Set(others).size, `${key} 쪽이 거는 유형 수`).toBe(8);
      expect(others, `${key} 쪽이 자기를 건다`).not.toContain(nameOf(key));
      return others;
    });
    for (const key of TYPE_KEYS) {
      expect(linked.filter((name) => name === nameOf(key)), `${key} 쪽이 걸린 수`).toHaveLength(8);
    }
  });
});

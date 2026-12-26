/** 언어마다 손으로 옮긴 요일 색과 방향이 엔진의 타크사 원과 어긋나지 않는지 본다. */

import { THAI_DAYS, THAI_DAY_SOURCES, type ThaiDayKey } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { calculationBasisNotice } from "../calculation-basis";
import { LOCALES } from "../locale";
import { thaiDayNames } from "../names";

/** 타크사 원의 차례. 바로 앞 요일이 피할 색의 주인이다. */
const CIRCLE: readonly ThaiDayKey[] = ["sun", "mon", "tue", "wed", "sat", "thu", "wedNight", "fri"];

describe.each(LOCALES)("%s 태국 요일 이름", (locale) => {
  it("피할 색은 타크사 원에서 바로 앞 요일의 색으로 시작한다", () => {
    CIRCLE.forEach((day, seat) => {
      const before = thaiDayNames(CIRCLE.at(seat - 1)!, locale).color;
      expect(thaiDayNames(day, locale).avoidColor.startsWith(before), `${day} ${before}`).toBe(true);
    });
  });

  it("여덟 요일의 방향이 모두 다르다", () => {
    expect(new Set(CIRCLE.map((day) => thaiDayNames(day, locale).direction)).size).toBe(8);
  });
});

describe("태국 값의 출처 안내", () => {
  // 화면은 글에서 링크 낱말을 찾아 감싼다. 글에 그 낱말이 없으면 링크가 조용히 사라진다.
  it.each(["ko", "en", "ja", "zh-hant", "th", "vi"] as const)("%s 글에 링크로 바꿀 신문 이름이 있다", (locale) => {
    const { text, link } = calculationBasisNotice(locale).items.find(({ id }) => id === "thai_source")!;
    expect(link?.href).toBe(THAI_DAY_SOURCES.avoidColor.url);
    expect(text).toContain(link!.text);
  });
});

describe("태국 요일의 방향", () => {
  it("한국어 이름이 엔진 값과 같다", () => {
    for (const day of CIRCLE) {
      const { color, avoidColor, direction } = THAI_DAYS[day];
      expect(thaiDayNames(day, "ko")).toMatchObject({ color, avoidColor, direction: direction.replace("정서", "서") });
    }
  });

  it.each([
    ["en", ["Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest", "North"]],
    [
      "th",
      [
        "ทิศตะวันออกเฉียงเหนือ", "ทิศตะวันออก", "ทิศตะวันออกเฉียงใต้", "ทิศใต้",
        "ทิศตะวันตกเฉียงใต้", "ทิศตะวันตก", "ทิศตะวันตกเฉียงเหนือ", "ทิศเหนือ",
      ],
    ],
  ] as const)("%s 방향은 북동에서 시계 방향으로 돈다", (locale, directions) => {
    expect(CIRCLE.map((day) => thaiDayNames(day, locale).direction)).toEqual(directions);
  });
});

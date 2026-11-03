import { describe, expect, it } from "vitest";

import { typeNames } from "@crossfate/narrate";

import { crossLocaleTypeSlug } from "../typeSlugRedirect";
import { toSlug } from "../typeSlug";

describe("다른 언어 유형 이름으로 들어온 주소", () => {
  const ko = typeNames("ko");
  const en = typeNames("en");

  it("유형 32개 모두 한국어 이름으로 영어 주소에 들어오면 같은 유형의 영어 주소 조각을 돌려준다", () => {
    const keys = Object.keys(ko);
    expect(keys).toHaveLength(32);
    for (const key of keys) {
      expect(crossLocaleTypeSlug(ko[key]!.name, "en")).toBe(toSlug(en[key]!.name));
    }
  });

  it("영어 이름으로 한국어 주소에 들어와도 같은 유형의 한국어 주소 조각을 돌려준다", () => {
    for (const key of Object.keys(en)) {
      expect(crossLocaleTypeSlug(en[key]!.name, "ko")).toBe(toSlug(ko[key]!.name));
    }
  });

  it("그 언어 이름표에 이미 있는 이름은 옮기지 않는다", () => {
    for (const t of Object.values(en)) expect(crossLocaleTypeSlug(t.name, "en")).toBeNull();
  });

  it("어느 언어에도 없는 이름은 옮기지 않는다", () => {
    expect(crossLocaleTypeSlug("없는 유형", "en")).toBeNull();
  });
});

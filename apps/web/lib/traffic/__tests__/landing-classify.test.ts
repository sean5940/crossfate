// @vitest-environment node
import { LOCALES } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { SUPPORTED_LOCALES } from "@/i18n/config";
import {
  LANDING_BLOB_FIELDS,
  UTM_MAX_LENGTH,
  isInternalHost,
  landingPointFor,
  pathGroupOf,
  toDataPoint,
} from "../landing-classify";

const srcClassOf = (query: string, referer: string | null) =>
  landingPointFor(new URL(`https://crossfate.app/type/x${query}`), referer).src_class;

describe("출처 분류 순서", () => {
  it("utm_medium 이 share 면 검색 Referer 보다 먼저 share 가 된다", () => {
    expect(srcClassOf("?utm_medium=share", "https://www.google.com/")).toBe("share");
    expect(srcClassOf("", "https://www.google.com/")).toBe("search_google");
  });

  it("gemini.google.com 은 search_google 이 아니라 ai 다", () => {
    expect(srcClassOf("", "https://gemini.google.com/")).toBe("ai");
  });

  it("네이버 검색과 그 「광고 더보기」 화면은 search_naver 이고 블로그는 아니다", () => {
    for (const host of ["search.naver.com", "m.search.naver.com", "ad.search.naver.com", "m.ad.search.naver.com"]) {
      expect(srcClassOf("", `https://${host}/`), host).toBe("search_naver");
    }
    expect(srcClassOf("", "https://blog.naver.com/")).toBe("referral");
  });

  it("구글 국가 도메인은 search_google 이고 google.evil.com 은 아니다", () => {
    expect(srcClassOf("", "https://www.google.co.kr/")).toBe("search_google");
    expect(srcClassOf("", "https://google.de/")).toBe("search_google");
    expect(srcClassOf("", "https://google.evil.com/")).toBe("referral");
    expect(srcClassOf("", "https://notgoogle.com/")).toBe("referral");
  });
});

describe("utm 값 다듬기", () => {
  it("같은 이름의 utm 값이 여럿이면 첫 값만 쓴다", () => {
    const point = landingPointFor(new URL("https://crossfate.app/?utm_source=First&utm_source=second"), null);

    expect(point.utm_source).toBe("first");
  });

  it("63자와 64자는 그대로 남고 65자는 64자로 잘린다", () => {
    const sourceOf = (length: number) =>
      landingPointFor(new URL(`https://crossfate.app/?utm_source=${"a".repeat(length)}`), null).utm_source;

    expect(UTM_MAX_LENGTH).toBe(64);
    expect(sourceOf(63)).toHaveLength(63);
    expect(sourceOf(64)).toHaveLength(64);
    expect(sourceOf(65)).toHaveLength(64);
  });
});

describe("경로 묶음과 언어", () => {
  it("지원 언어 아홉 코드는 모두 언어로 떼고 narrate 의 언어 목록과 같다", () => {
    expect([...SUPPORTED_LOCALES]).toEqual([...LOCALES]);
    for (const locale of LOCALES) {
      expect(pathGroupOf(`/${locale}/type/x`), locale).toEqual({ pathGroup: "type", locale });
    }
  });

  it("지원하지 않는 언어 접두어는 언어로 떼지 않고 other 가 된다", () => {
    expect(pathGroupOf("/fr/type/x")).toEqual({ pathGroup: "other", locale: "ko" });
  });

  it("경로 아이디는 어느 칸에도 들지 않는다", () => {
    const point = landingPointFor(new URL("https://crossfate.app/result/probe_id_42"), null);

    expect(point.path_group).toBe("result");
    expect(Object.values(point).some((value) => value.includes("probe_id_42"))).toBe(false);
  });
});

describe("내부 호스트", () => {
  it("isInternalHost 는 crossfate.app 과 하위 호스트만 참이다", () => {
    expect(isInternalHost("crossfate.app")).toBe(true);
    expect(isInternalHost("www.crossfate.app")).toBe(true);
    expect(isInternalHost("a.b.crossfate.app")).toBe(true);
    expect(isInternalHost("notcrossfate.app")).toBe(false);
    expect(isInternalHost("crossfate.app.evil.com")).toBe(false);
  });
});

describe("데이터 포인트", () => {
  it("toDataPoint 는 blobs 를 LANDING_BLOB_FIELDS 순서로 내고 indexes 는 src_class 하나다", () => {
    const point = landingPointFor(
      new URL("https://crossfate.app/en/result/x?utm_source=s&utm_medium=post&utm_campaign=c"),
      "https://disquiet.io/",
    );

    const dataPoint = toDataPoint(point);

    expect([...LANDING_BLOB_FIELDS]).toEqual([
      "src_class",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "path_group",
      "locale",
      "ref_host",
    ]);
    expect(dataPoint.blobs).toEqual(["post", "s", "post", "c", "result", "en", "disquiet.io"]);
    expect(dataPoint.indexes).toEqual(["post"]);
    expect(dataPoint.doubles).toEqual([]);
  });
});

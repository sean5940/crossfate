// @vitest-environment node
/**
 * 공유 링크 표지 함수(`share-tag.ts`) 인수 테스트. TC-epic-20261115-2-001.
 * 표지 붙은 주소는 원문 글자 그대로의 기대 문자열과 견주고, 이미 표지가 있는 입력의 결과는 `splitTag` 로 조각을 나눠 본다.
 * 제품 `stripShareTag` 는 (4)의 대상일 뿐 기대값을 만드는 데 쓰지 않는다.
 */

import { describe, expect, it, vi } from "vitest";

import { SHARE_UTM_KEYS, SHARE_UTM_MEDIUM, shareCampaignOf, stripShareTag, tagShareUrl } from "@/lib/traffic/share-tag";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const O = "https://crossfate.app";

interface SplitTag {
  /** utm 셋 조각만 뺀 원문 그대로의 주소다. 쿼리가 비면 `?` 도 뗀다. */
  base: string;
  tag: { source: string | null; medium: string | null; campaign: string | null };
  /** utm 셋 조각이 나온 순서(키 이름)다. */
  order: string[];
  /** `utm_` 로 시작하는 쿼리 조각 수다. */
  utmPieces: number;
  /** utm 이 아닌 쿼리 조각이다. 원문 순서와 글자 그대로다. */
  kept: string[];
}

const TAG_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

/** 원문 쿼리를 `&` 로 나눠 utm 셋 조각을 떼고 나머지는 글자 그대로 둔다. */
function splitTag(url: string): SplitTag {
  const hashAt = url.indexOf("#");
  const hash = hashAt < 0 ? "" : url.slice(hashAt);
  const beforeHash = hashAt < 0 ? url : url.slice(0, hashAt);
  const queryAt = beforeHash.indexOf("?");
  const path = queryAt < 0 ? beforeHash : beforeHash.slice(0, queryAt);
  const query = queryAt < 0 ? "" : beforeHash.slice(queryAt + 1);
  const pieces = query === "" ? [] : query.split("&");

  const kept: string[] = [];
  const order: string[] = [];
  const values = new Map<string, string>();
  for (const piece of pieces) {
    const eq = piece.indexOf("=");
    const key = eq < 0 ? piece : piece.slice(0, eq);
    if ((TAG_KEYS as readonly string[]).includes(key)) {
      order.push(key);
      values.set(key, eq < 0 ? "" : piece.slice(eq + 1));
    } else {
      kept.push(piece);
    }
  }
  return {
    base: `${path}${kept.length === 0 ? "" : `?${kept.join("&")}`}${hash}`,
    tag: {
      source: values.get("utm_source") ?? null,
      medium: values.get("utm_medium") ?? null,
      campaign: values.get("utm_campaign") ?? null,
    },
    order,
    utmPieces: pieces.filter((piece) => piece.startsWith("utm_")).length,
    kept,
  };
}

describe("공유 링크 표지 함수", () => {
  it("TC-epic-20261115-2-001 표지 함수가 자리별 캠페인을 정하고 utm 셋만 한 벌 붙이며 다른 쿼리와 해시를 글자 그대로 둔다", () => {
    // 전제: 6절 상수
    expect(SHARE_UTM_MEDIUM, "SHARE_UTM_MEDIUM").toBe("share");
    expect([...SHARE_UTM_KEYS], "SHARE_UTM_KEYS").toEqual(["utm_source", "utm_medium", "utm_campaign"]);

    // (1) 자리별 캠페인
    const campaignPaths = [
      `${O}/result/r1`,
      `${O}/en/result/r1`,
      `${O}/match/m1`,
      `${O}/invite/i1`,
      `${O}/en/invite/i1`,
      `${O}/group/g1`,
      `${O}/group/g1/join`,
      `${O}/en/group/g1/join`,
      `${O}/type/x`,
      `${O}/`,
    ];
    expect(campaignPaths.map((path) => shareCampaignOf(path)), "shareCampaignOf 열 곳").toEqual([
      "result",
      "result",
      "match",
      "match",
      "match",
      "group",
      "group",
      "group",
      null,
      null,
    ]);

    // (2) 수단 셋
    const resultUrl = `${O}/result/r1`;
    const methods = ["kakao", "copy", "native"] as const;
    const tagged = methods.map((method) => tagShareUrl(resultUrl, method));
    expect(tagged, "tagShareUrl 수단 셋").toEqual([
      `${O}/result/r1?utm_source=kakao&utm_medium=share&utm_campaign=result`,
      `${O}/result/r1?utm_source=copy&utm_medium=share&utm_campaign=result`,
      `${O}/result/r1?utm_source=native&utm_medium=share&utm_campaign=result`,
    ]);

    // (3) 다른 쿼리·인코딩·해시 / 이미 표지가 있는 주소 / 캠페인 없는 주소
    const plainMatch = `${O}/match/m1?ref=a%20b&x=1#top`;
    const matchTagged = tagShareUrl(plainMatch, "copy");
    expect(matchTagged, "다른 쿼리·해시가 있는 주소").toBe(
      `${O}/match/m1?ref=a%20b&x=1&utm_source=copy&utm_medium=share&utm_campaign=match#top`,
    );

    const alreadyTagged = `${O}/invite/i1?utm_source=kakao&keep=1&utm_medium=share&utm_campaign=match`;
    const retagged = tagShareUrl(alreadyTagged, "copy");
    const parts = splitTag(retagged);
    expect(parts.utmPieces, "utm_ 로 시작하는 조각 수").toBe(3);
    expect(parts.kept, "남은 조각").toEqual(["keep=1"]);
    expect(parts.tag, "표지 세 값").toEqual({ source: "copy", medium: "share", campaign: "match" });
    expect(parts.order, "표지 순서").toEqual(["utm_source", "utm_medium", "utm_campaign"]);

    const noCampaign = `${O}/type/x?y=1`;
    const noCampaignTagged = tagShareUrl(noCampaign, "copy");
    expect(noCampaignTagged, "캠페인 없는 주소").toBe(noCampaign);

    // (4) 표지를 붙였던 주소는 붙이기 전 주소로 돌아간다
    expect(tagged.map((url) => stripShareTag(url)), "(2) 결과의 표지 뺀 주소").toEqual([resultUrl, resultUrl, resultUrl]);
    expect(stripShareTag(matchTagged), "(3) 첫째의 표지 뺀 주소").toBe(plainMatch);
    expect(stripShareTag(retagged), "(3) 둘째의 표지 뺀 주소").toBe(`${O}/invite/i1?keep=1`);
    expect(stripShareTag(noCampaignTagged), "(3) 셋째의 표지 뺀 주소").toBe(noCampaign);
  });
});

// @vitest-environment node
import { describe, expect, it } from "vitest";

import { TrafficArgsError, landingQuery, parseLandingRows, parseTrafficArgs, sqlUrlFor } from "../traffic-report";

const BASE = ["--from", "2026-12-01", "--to", "2026-12-14"];

describe("parseTrafficArgs", () => {
  it("--post 를 게시처마다 한 번씩 주면 게시 시각을 오프셋대로 읽는다", () => {
    const args = parseTrafficArgs([
      ...BASE,
      "--post",
      "disquiet=2026-12-08T10:00:00+09:00",
      "--post",
      "x=2026-12-08T01:00:00Z",
    ]);

    expect(args.from).toBe("2026-12-01");
    expect(args.to).toBe("2026-12-14");
    expect(args.posts.map((post) => [post.publisher, post.at.toISOString()])).toEqual([
      ["disquiet", "2026-12-08T01:00:00.000Z"],
      ["x", "2026-12-08T01:00:00.000Z"],
    ]);
  });

  it("--from 과 --to 가 같은 날이면 받고 --from 이 하루라도 늦으면 던진다", () => {
    expect(parseTrafficArgs(["--from", "2026-12-14", "--to", "2026-12-14"]).posts).toEqual([]);
    expect(() => parseTrafficArgs(["--from", "2026-12-15", "--to", "2026-12-14"])).toThrow(TrafficArgsError);
  });

  it.each([
    ["없는 날짜 2026-02-30", ["--from", "2026-02-30", "--to", "2026-03-05"]],
    ["--to 없음", ["--from", "2026-12-01"]],
    ["모르는 플래그", [...BASE, "--verbose"]],
    ["게시처와 시각 사이 = 없음", [...BASE, "--post", "disquiet"]],
  ])("%s 이면 인자 오류를 던진다", (_label, argv) => {
    expect(() => parseTrafficArgs(argv)).toThrow(TrafficArgsError);
  });
});

describe("sqlUrlFor", () => {
  it("덮어쓰기 주소가 있으면 계정이 있어도 덮어쓰기 주소를 낸다", () => {
    expect(sqlUrlFor({ TRAFFIC_REPORT_SQL_URL: "http://127.0.0.1:1/sql", CLOUDFLARE_ACCOUNT_ID: "acct" })).toBe(
      "http://127.0.0.1:1/sql",
    );
  });

  it("덮어쓰기 주소가 비어 있으면 계정으로 만든 Cloudflare 주소를 낸다", () => {
    expect(sqlUrlFor({ TRAFFIC_REPORT_SQL_URL: "", CLOUDFLARE_ACCOUNT_ID: "acct" })).toBe(
      "https://api.cloudflare.com/client/v4/accounts/acct/analytics_engine/sql",
    );
  });

  it("덮어쓰기 주소도 계정도 없거나 비어 있으면 null 을 낸다", () => {
    expect(sqlUrlFor({})).toBeNull();
    expect(sqlUrlFor({ CLOUDFLARE_ACCOUNT_ID: "" })).toBeNull();
  });
});

describe("landingQuery", () => {
  it("시작과 끝을 초 단위 정수 둘로만 넣고 FORMAT JSON 으로 끝난다", () => {
    const query = landingQuery(new Date(1_700_000_000_900), new Date(1_700_086_400_000));

    expect(query).toContain("toDateTime(1700000000)");
    expect(query).toContain("toDateTime(1700086400)");
    expect(query.match(/\d+/g)?.filter((digits) => digits.length > 5)).toEqual(["1700000000", "1700086400"]);
    expect(query.endsWith("FORMAT JSON")).toBe(true);
  });
});

describe("parseLandingRows", () => {
  const row = {
    ts: 1_700_000_000,
    src_class: "share",
    utm_source: "kakao",
    utm_medium: "share",
    utm_campaign: "match",
    ref_host: "",
    sample_interval: 1,
  };

  it("ts 와 sample_interval 이 숫자 문자열이어도 숫자로 읽는다", () => {
    const [parsed] = parseLandingRows({ data: [{ ...row, ts: "1700000000", sample_interval: "10" }] });

    expect(parsed?.at.getTime()).toBe(1_700_000_000_000);
    expect(parsed?.weight).toBe(10);
    expect(parsed?.srcClass).toBe("share");
    expect(parsed?.utmCampaign).toBe("match");
  });

  it("가중치가 0·빠짐·숫자 아님이면 1 로 읽고 1 이상이면 그대로 읽는다", () => {
    const withoutInterval: Record<string, unknown> = { ...row };
    delete withoutInterval.sample_interval;

    const weights = parseLandingRows({
      data: [
        { ...row, sample_interval: 0 },
        withoutInterval,
        { ...row, sample_interval: "abc" },
        { ...row, sample_interval: 1 },
        { ...row, sample_interval: 20 },
      ],
    }).map((parsed) => parsed.weight);

    expect(weights).toEqual([1, 1, 1, 1, 20]);
  });

  it.each([
    ["data 목록이 없는 본문", { rows: 0 }],
    ["ts 가 숫자가 아닌 줄", { data: [{ ...row, ts: "어제" }] }],
    ["src_class 가 글이 아닌 줄", { data: [{ ...row, src_class: 3 }] }],
  ])("%s 이면 던진다", (_label, body) => {
    expect(() => parseLandingRows(body)).toThrow();
  });
});

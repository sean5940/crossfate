// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  type LandingRow,
  type TrafficArgs,
  buildTrafficReport,
  formatTrafficReport,
} from "../traffic-report";

function row(iso: string, srcClass: string, extra: Partial<Omit<LandingRow, "at" | "srcClass">> = {}): LandingRow {
  return {
    at: new Date(iso),
    srcClass,
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    refHost: "",
    weight: 1,
    ...extra,
  };
}

function args(from: string, to: string, posts: TrafficArgs["posts"] = []): TrafficArgs {
  return { from, to, posts };
}

const DISQUIET_POST = { publisher: "disquiet", at: new Date("2026-12-08T10:00:00+09:00") } as const;
const RAN_AT = new Date("2026-12-16T09:00:00+09:00");

describe("주 경계와 기간", () => {
  it("KST 자정 1초 전은 첫 주이고 자정 정각은 둘째 주로 센다", () => {
    const report = buildTrafficReport(
      [row("2026-12-07T23:59:59+09:00", "unknown"), row("2026-12-08T00:00:00+09:00", "unknown")],
      args("2026-12-01", "2026-12-14"),
    );

    expect(report.weeks.map((week) => [week.start, week.end, week.total])).toEqual([
      ["2026-12-01", "2026-12-07", 1],
      ["2026-12-08", "2026-12-14", 1],
    ]);
  });

  it("기간 시작 1초 전과 끝 다음 날 자정은 세지 않고 시작 시각과 끝 1초 전은 센다", () => {
    const report = buildTrafficReport(
      [
        row("2026-11-30T23:59:59+09:00", "unknown"),
        row("2026-12-01T00:00:00+09:00", "unknown"),
        row("2026-12-07T23:59:59+09:00", "unknown"),
        row("2026-12-08T00:00:00+09:00", "unknown"),
      ],
      args("2026-12-01", "2026-12-07"),
    );

    expect(report.total.total).toBe(2);
  });

  it("마지막 주가 7일보다 짧으면 그 주의 end 는 --to 날짜다", () => {
    const report = buildTrafficReport([], args("2026-12-01", "2026-12-10"));

    expect(report.weeks.map((week) => [week.start, week.end])).toEqual([
      ["2026-12-01", "2026-12-07"],
      ["2026-12-08", "2026-12-10"],
    ]);
  });
});

describe("가중 합산과 unknown 비율", () => {
  it("줄을 가중치만큼 더해 출처별 수와 전체를 낸다", () => {
    const report = buildTrafficReport(
      [row("2026-12-02T10:00:00+09:00", "search_google", { weight: 10 }), row("2026-12-02T11:00:00+09:00", "ai")],
      args("2026-12-01", "2026-12-07"),
    );

    expect(report.total.bySrc.search_google).toBe(10);
    expect(report.total.bySrc.ai).toBe(1);
    expect(report.total.total).toBe(11);
    expect(report.total.identified).toBe(11);
  });

  it("전체가 0 이면 unknown 비율은 null 이다", () => {
    const report = buildTrafficReport([], args("2026-12-01", "2026-12-07"));

    expect(report.weeks[0]?.unknownPercent).toBeNull();
    expect(report.total.unknownPercent).toBeNull();
  });

  it("unknown 비율은 소수 한 자리로 반올림한다", () => {
    const shares = Array.from({ length: 23 }, () => row("2026-12-02T10:00:00+09:00", "share"));
    const unknowns = Array.from({ length: 5 }, () => row("2026-12-02T11:00:00+09:00", "unknown"));
    const oneThird = [row("2026-12-02T10:00:00+09:00", "unknown"), ...shares.slice(0, 2)];

    expect(buildTrafficReport([...shares, ...unknowns], args("2026-12-01", "2026-12-07")).total.unknownPercent).toBe(17.9);
    expect(buildTrafficReport(oneThird, args("2026-12-01", "2026-12-07")).total.unknownPercent).toBe(33.3);
  });
});

describe("출처 나눔", () => {
  it("share 와 post 만 utm 쌍별로 세고 수가 많은 순에 같으면 이름순으로 낸다", () => {
    const at = "2026-12-02T10:00:00+09:00";
    const report = buildTrafficReport(
      [
        row(at, "post", { utmSource: "disquiet", utmCampaign: "maker" }),
        row(at, "share", { utmSource: "naver", utmCampaign: "match" }),
        row(at, "share", { utmSource: "naver", utmCampaign: "match" }),
        row(at, "share", { utmSource: "kakao", utmCampaign: "match" }),
        row(at, "share", { utmSource: "kakao", utmCampaign: "match" }),
        row(at, "post", { utmSource: "geeknews", utmCampaign: "maker", weight: 3 }),
        row(at, "referral", { refHost: "blog.naver.com" }),
      ],
      args("2026-12-01", "2026-12-07"),
    );

    expect(report.breakdown).toEqual([
      { srcClass: "post", utmSource: "geeknews", utmCampaign: "maker", count: 3 },
      { srcClass: "share", utmSource: "kakao", utmCampaign: "match", count: 2 },
      { srcClass: "share", utmSource: "naver", utmCampaign: "match", count: 2 },
      { srcClass: "post", utmSource: "disquiet", utmCampaign: "maker", count: 1 },
    ]);
  });
});

describe("게시처 7일 창", () => {
  const post = (iso: string) => row(iso, "post", { utmSource: "disquiet", utmMedium: "post", utmCampaign: "maker" });

  it("게시 시각 정각부터 7일 뒤 1초 전까지만 세고 게시 1초 전과 7일 뒤 정각은 세지 않는다", () => {
    const report = buildTrafficReport(
      [
        post("2026-12-08T09:59:59+09:00"),
        post("2026-12-08T10:00:00+09:00"),
        post("2026-12-15T09:59:59+09:00"),
        post("2026-12-15T10:00:00+09:00"),
      ],
      args("2026-12-08", "2026-12-14", [DISQUIET_POST]),
    );

    expect(report.posts[0]?.postLandings).toBe(2);
  });

  it("referral 은 그 게시처 호스트 목록에 있는 호스트만 세고 다른 게시처 줄은 세지 않는다", () => {
    const inWindow = "2026-12-09T12:00:00+09:00";
    const report = buildTrafficReport(
      [
        row(inWindow, "referral", { refHost: "disquiet.io" }),
        row(inWindow, "referral", { refHost: "www.disquiet.io" }),
        row(inWindow, "referral", { refHost: "news.hada.io" }),
        row(inWindow, "referral", { refHost: "evil-disquiet.io" }),
        row(inWindow, "post", { utmSource: "geeknews" }),
      ],
      args("2026-12-08", "2026-12-14", [DISQUIET_POST]),
    );

    expect(report.posts[0]?.referralLandings).toBe(2);
    expect(report.posts[0]?.postLandings).toBe(0);
  });

  it("보고 기간이 끝난 뒤의 착지도 게시 창 안이면 게시처 줄에 세고 주별 표에는 넣지 않는다", () => {
    const report = buildTrafficReport(
      [post("2026-12-10T12:00:00+09:00")],
      args("2026-12-01", "2026-12-07", [{ publisher: "disquiet", at: new Date("2026-12-06T12:00:00+09:00") }]),
    );

    expect(report.posts[0]?.postLandings).toBe(1);
    expect(report.total.total).toBe(0);
  });
});

describe("출력", () => {
  it("끝 줄이 JSON 이고 게시 시각과 실행 시각을 오프셋 붙은 KST 글로 적는다", () => {
    const report = buildTrafficReport([], args("2026-12-08", "2026-12-14", [DISQUIET_POST]));

    const lines = formatTrafficReport(report, RAN_AT);
    const json = JSON.parse(lines.at(-1) ?? "") as { record: string; ranAt: string; posts: Array<{ publisher: string; at: string }> };

    expect(json.record).toBe("traffic_report");
    expect(json.ranAt).toBe("2026-12-16T09:00:00+09:00");
    expect(json.posts).toEqual([expect.objectContaining({ publisher: "disquiet", at: "2026-12-08T10:00:00+09:00" })]);
  });

  it("게시처를 주지 않으면 게시처 줄이 사람이 읽는 줄에도 JSON 에도 없다", () => {
    const report = buildTrafficReport(
      [row("2026-12-09T12:00:00+09:00", "referral", { refHost: "disquiet.io" })],
      args("2026-12-08", "2026-12-14"),
    );

    const lines = formatTrafficReport(report, RAN_AT);
    const json = JSON.parse(lines.at(-1) ?? "") as { posts: unknown[] };

    expect(json.posts).toEqual([]);
    expect(lines.slice(0, -1).some((line) => line.includes("게시처별"))).toBe(false);
  });

  it("사람이 읽는 줄은 unknown 비율을 50.0% 처럼 소수 한 자리로 적고 JSON 은 숫자 50 으로 적는다", () => {
    const report = buildTrafficReport(
      [row("2026-12-02T10:00:00+09:00", "unknown"), row("2026-12-02T11:00:00+09:00", "share")],
      args("2026-12-01", "2026-12-07"),
    );

    const lines = formatTrafficReport(report, RAN_AT);

    expect(lines.slice(0, -1).some((line) => line.includes("unknown 50.0%"))).toBe(true);
    expect(lines.at(-1)).toContain('"unknownPercent":50}');
  });
});

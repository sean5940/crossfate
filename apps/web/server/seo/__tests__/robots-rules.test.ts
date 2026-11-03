import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import robots from "../../../app/robots";
import { LEGACY_ROBOTS } from "../legacy";
import { buildRobots, privateDisallowPaths } from "../robots-rules";

const ORIGIN = "https://crossfate.app";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots.txt 규칙", () => {
  it("ko·en 이 켜져 있으면 비공개 세 마디를 두 언어 몫 여섯 경로로 막는다", () => {
    expect(privateDisallowPaths({ ENABLED_LOCALES: "ko,en" })).toEqual([
      "/result/",
      "/match/",
      "/invite/",
      "/en/result/",
      "/en/match/",
      "/en/invite/",
    ]);
  });

  it("ja 를 더 켜면 막는 경로가 일본어 몫까지 아홉 개가 된다", () => {
    const paths = privateDisallowPaths({ ENABLED_LOCALES: "ko,en,ja" });
    expect(paths).toHaveLength(9);
    expect(paths).toContain("/ja/result/");
  });

  it("한 묶음(*)에 전체 허용과 비공개 경로 차단을 담고 사이트맵 주소를 운영 주소로 알린다", () => {
    expect(buildRobots()).toEqual({
      rules: [{ userAgent: "*", allow: "/", disallow: [...privateDisallowPaths({ ENABLED_LOCALES: "ko,en" })] }],
      sitemap: `${ORIGIN}/sitemap.xml`,
    });
  });

  it("규칙 값에 와일드카드와 /ko/ 접두어가 없다", () => {
    for (const path of privateDisallowPaths({ ENABLED_LOCALES: "ko,en,ja" })) {
      expect(path.includes("*") || path.includes("$") || path.startsWith("/ko/"), path).toBe(false);
    }
  });

  it("표지가 꺼지면 사이트 주소 환경값이 없어도 옛 전체 허용 규칙을 낸다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(robots()).toEqual(LEGACY_ROBOTS);
  });
});

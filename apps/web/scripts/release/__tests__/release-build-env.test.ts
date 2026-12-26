import { describe, expect, it } from "vitest";

import { RELEASE_BUILD_DEFAULTS, withReleaseDefaults } from "../build-env.mjs";

describe("배포 빌드 환경 기본값", () => {
  it("값이 없으면 영어·일본어·번체·태국어 화면과 색인 스위치를 켠다", () => {
    const env = withReleaseDefaults({});
    expect(env.GLOBAL_LAUNCH).toBe("on");
    expect(env.ENABLED_LOCALES).toBe("ko,en,ja,zh-hant,th");
    expect(env.SEO_GEO_AEO_INDEXING).toBe("on");
  });

  it("빈 문자열과 공백도 없는 값으로 본다", () => {
    const env = withReleaseDefaults({ GLOBAL_LAUNCH: "", ENABLED_LOCALES: "  " });
    expect(env.GLOBAL_LAUNCH).toBe("on");
    expect(env.ENABLED_LOCALES).toBe("ko,en,ja,zh-hant,th");
  });

  it("이미 넘어온 값은 덮어쓰지 않는다", () => {
    const env = withReleaseDefaults({ SEO_GEO_AEO_INDEXING: "off", ENABLED_LOCALES: "ko" });
    expect(env.SEO_GEO_AEO_INDEXING).toBe("off");
    expect(env.ENABLED_LOCALES).toBe("ko");
  });

  it("다른 환경 변수는 그대로 두고 원본 객체를 바꾸지 않는다", () => {
    const source = { NEXT_PUBLIC_SITE_URL: "https://crossfate.app" };
    const env = withReleaseDefaults(source);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://crossfate.app");
    expect(source).toEqual({ NEXT_PUBLIC_SITE_URL: "https://crossfate.app" });
  });

  it("해외 판매 스위치는 기본값으로 켜지 않는다", () => {
    expect(Object.keys(RELEASE_BUILD_DEFAULTS)).not.toContain("GLOBAL_SALES");
    expect(withReleaseDefaults({}).GLOBAL_SALES).toBeUndefined();
  });
});

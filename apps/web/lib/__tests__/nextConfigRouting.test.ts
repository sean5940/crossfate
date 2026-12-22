import { describe, expect, it } from "vitest";

import { defaultLocaleRewrites } from "../../i18n/config";
import nextConfig from "../../next.config";

describe("한국어 주소의 미리 받기", () => {
  it("한국어 주소를 rewrite 로 돌리는 동안 라우터의 화면 짐작을 끈다", () => {
    expect(defaultLocaleRewrites().length).toBeGreaterThan(0);
    // 켜면 /ko 에서 /type·/guides 미리 받기가 끝나지 않는다.
    expect(nextConfig.experimental?.optimisticRouting).toBe(false);
  });
});

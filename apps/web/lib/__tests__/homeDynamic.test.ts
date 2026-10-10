import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const HOME_SOURCE = readFileSync(fileURLToPath(new URL("../../app/[locale]/page.tsx", import.meta.url)), "utf8");

describe("첫 화면 렌더 방식", () => {
  it("공지 판정 전에 요청 시각 렌더를 명시한다", () => {
    const message = "첫 화면이 빌드 때 굳으면 공지 배너가 안 뜨거나 안 내려간다";
    expect(HOME_SOURCE, message).toMatch(/import \{ connection \} from "next\/server"/);
    const connectionAt = HOME_SOURCE.indexOf("await connection()");
    const noticeAt = HOME_SOURCE.indexOf("termsNotice(");
    expect(connectionAt, message).toBeGreaterThan(-1);
    expect(noticeAt, message).toBeGreaterThan(-1);
    expect(connectionAt, message).toBeLessThan(noticeAt);
  });

  it("판정한 공지를 본문 맨 위 요소로 그린다", () => {
    const mainAt = HOME_SOURCE.indexOf("<main");
    const bannerAt = HOME_SOURCE.indexOf("<NoticeBanner notice={notice} />");
    expect(bannerAt).toBeGreaterThan(mainAt);
    // main 여는 태그와 띠 사이에 다른 요소가 없어야 한다.
    expect(HOME_SOURCE.slice(HOME_SOURCE.indexOf(">", mainAt) + 1, bannerAt).trim()).toBe("");
  });
});

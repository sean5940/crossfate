import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { RESULT_REACTIONS_ENDPOINT } from "@/server/reactions/handle-reaction";

describe("반응 항목이 요청을 보내는 주소", () => {
  // 클라이언트 번들에 서버 모듈이 실리지 않게 ReactionItem 은 주소를 지역 상수로 둔다. 서버 쪽 값과 글자가 어긋나면 요청이 엉뚱한 곳으로 간다.
  it("ReactionItem 의 기본 주소가 서버 라우트 주소와 글자 그대로 같다", () => {
    const source = readFileSync(fileURLToPath(new URL("../ReactionItem.tsx", import.meta.url)), "utf8");

    expect(source.match(/const DEFAULT_ENDPOINT = "([^"]*)"/)?.[1]).toBe(RESULT_REACTIONS_ENDPOINT);
  });
});

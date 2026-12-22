import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

// 시험만 웹의 검사 도구를 빌린다. 엔진 코드는 apps 를 import 하지 않는다.
import { findClockReads } from "../../../../../apps/web/test-support/clock-scan";

describe("시계를 읽는 곳", () => {
  it("newyear 와 calendar 모듈은 시계를 읽지 않는다", async () => {
    for (const directory of ["../", "../../calendar/"]) {
      const root = fileURLToPath(new URL(directory, import.meta.url));
      expect(await findClockReads(root), directory).toEqual([]);
    }
  });
});

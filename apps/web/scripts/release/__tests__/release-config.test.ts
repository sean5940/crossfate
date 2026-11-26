import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** `wrangler.jsonc` 의 주석은 모두 줄 머리 `//` 다. 그 줄만 걷어내고 JSON 으로 읽는다. */
function readWranglerConfig(): Record<string, unknown> {
  const text = readFileSync(new URL("../../../wrangler.jsonc", import.meta.url), "utf8");
  const body = text
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n");
  return JSON.parse(body) as Record<string, unknown>;
}

describe("운영 Worker 설정", () => {
  it("R6 운영 Worker 의 버전 미리보기 주소를 끄고 workers.dev 주소는 그대로 둔다", () => {
    const config = readWranglerConfig();

    expect(config.preview_urls).toBe(false);
    expect(config.workers_dev).toBe(true);
    expect(config.name).toBe("crossfate");
  });

  it("배포 설정의 운영 Worker 이름이 wrangler 설정과 같다", () => {
    const release = JSON.parse(readFileSync(new URL("../../../release.config.json", import.meta.url), "utf8")) as {
      productionWorker: string;
    };

    expect(release.productionWorker).toBe(readWranglerConfig().name);
  });
});

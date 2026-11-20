import { describe, expect, it } from "vitest";

import { formatRecordLine, renderReleaseReport, type ReleaseDeployedRecord } from "../records.ts";
import { redactSecrets } from "../redact.ts";

const TOKEN = "token-test-0123456789";
const ENV = { CLOUDFLARE_API_TOKEN: TOKEN };

const RECORD: ReleaseDeployedRecord = {
  record: "release_deployed",
  mergeCommit: "merge",
  mergeCommitAt: "2026-11-19T00:00:00.000Z",
  previewSmokePassedAt: null,
  prodLiveAt: null,
  finishedAt: "2026-11-19T00:01:00.000Z",
  humanApprovals: 0,
  outcome: "halted",
  on_time: "no",
  elapsedSeconds: null,
  failedStep: "빌드",
  failedCheck: null,
  reason: `wrangler 가 ${TOKEN} 으로 거절됐다`,
  versionId: null,
  previousVersionId: null,
  rolledBackAt: null,
  rewindPoint: null,
  steps: [],
  watch: null,
};

describe("release records", () => {
  it("release records never contain secrets", () => {
    expect(redactSecrets(`token=${TOKEN} 끝`, ENV)).toBe("token=[redacted] 끝");

    const line = redactSecrets(formatRecordLine(RECORD), ENV);
    expect(line).not.toContain(TOKEN);
    expect(line).toContain("[redacted]");
    expect(() => JSON.parse(line)).not.toThrow();

    for (const reportLine of renderReleaseReport(RECORD, null)) {
      expect(redactSecrets(reportLine, ENV)).not.toContain(TOKEN);
    }
  });

  it("빈 환경 값은 글을 바꾸지 않는다", () => {
    expect(redactSecrets("abc", { CLOUDFLARE_API_TOKEN: "" })).toBe("abc");
    expect(redactSecrets("abc", {})).toBe("abc");
  });
});

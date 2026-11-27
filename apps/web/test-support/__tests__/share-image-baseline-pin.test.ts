// @vitest-environment node
import { describe, expect, it } from "vitest";

import { readShareImageBaseline } from "../share-image-baseline";
import { PINNED_NODE_VERSION } from "../subtype-regression";

describe("share image baseline node pin", () => {
  it("기준 파일 nodeVersion 이 PINNED_NODE_VERSION 및 process.versions.node 와 같다", () => {
    const baseline = readShareImageBaseline();

    expect(baseline.nodeVersion).toBe(PINNED_NODE_VERSION);
    expect(baseline.nodeVersion).toBe(process.versions.node);
  });

  it("기준 파일 꼴", () => {
    const baseline = readShareImageBaseline();

    expect(baseline.image.name).not.toBe("");
    expect(baseline.image.digest).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(baseline.platform).toBe("linux");
    expect(Object.keys(baseline.hashes).length).toBeGreaterThan(0);
    for (const [key, hash] of Object.entries(baseline.hashes)) {
      expect(key, key).toMatch(/^(personal|compat)\.[^.]+\.(ko|en)$/);
      expect(hash, key).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

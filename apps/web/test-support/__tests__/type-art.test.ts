// @vitest-environment node
import { createHash } from "node:crypto";
import { extname } from "node:path";

import { describe, expect, it } from "vitest";

import { TYPE_ART_PUBLIC_DIR } from "@/lib/design/type-art";

import { fetchPublicAssetForTest, workingTypeArtSha256 } from "../type-art";

/** 그림 폴더의 주소 경로다(`/types`). */
const TYPES_URL = TYPE_ART_PUBLIC_DIR.slice("apps/web/public".length);

const EXPECTED_CONTENT_TYPE: Readonly<Record<string, string>> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

// git 기록이 필요한 legacyTypeArtSha256 과 mock 이 필요한 화면 진입점은 여기서 부르지 않는다.
// CI 의 얕은 checkout 에서도 서야 하는 시험이라 mock 없이 도는 둘만 본다.
describe("유형 그림 시험 진입점", () => {
  it("작업 트리 해시는 그림 폴더의 파일을 이름 순으로 낸다", async () => {
    const hashes = await workingTypeArtSha256();
    const names = [...hashes.keys()];

    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual([...names].sort());
    for (const hash of hashes.values()) expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("정적 자산 진입점은 쿼리를 떼고 그 파일의 바이트와 확장자에 맞는 Content-Type 을 낸다", async () => {
    const hashes = await workingTypeArtSha256();

    for (const [name, hash] of hashes) {
      const asset = await fetchPublicAssetForTest(`${TYPES_URL}/${name}?v=test#top`);

      expect(asset.status, name).toBe(200);
      expect(sha256Hex(asset.bytes), name).toBe(hash);
      expect(asset.contentType, name).toBe(EXPECTED_CONTENT_TYPE[extname(name)] ?? null);
    }
  });

  it("정적 자산 진입점은 public 밖 경로와 폴더와 없는 파일에 404 를 낸다", async () => {
    const paths = ["/../package.json", `${TYPES_URL}/../../package.json`, TYPES_URL, `${TYPES_URL}/no-such-file.webp`, ""];

    for (const path of paths) {
      const asset = await fetchPublicAssetForTest(path);

      expect(asset.status, path).toBe(404);
      expect(asset.contentType, path).toBeNull();
      expect(asset.bytes.length, path).toBe(0);
    }
  });
});

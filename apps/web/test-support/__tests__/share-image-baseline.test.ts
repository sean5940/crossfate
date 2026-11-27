// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  currentShareImageEnv,
  dumpShareImageBaseline,
  serializeShareImageBaseline,
  shareImageEnvMatches,
  type ShareImageBaseline,
  type ShareImageEnv,
} from "../share-image-baseline";

const DIGEST = `sha256:${"a".repeat(64)}`;
const IMAGE = `node:22.23.4-bookworm@${DIGEST}`;

const baseline: ShareImageBaseline = {
  image: { name: "node:22.23.4-bookworm", digest: DIGEST },
  nodeVersion: "22.23.4",
  os: "Debian GNU/Linux 12 (bookworm)",
  platform: "linux",
  arch: "arm64",
  hashes: { "personal.s000.ko": "1".repeat(64) },
};

const sameEnv: ShareImageEnv = { image: IMAGE, nodeVersion: "22.23.4", platform: "linux", arch: "arm64" };

/** 컨테이너 안에서 뽑을 때 바깥 값을 대신 넘기는 인자다. 해시는 렌더하지 않고 손 자료를 낸다. */
const insideContainer = {
  env: { SHARE_IMAGE_BASELINE_IMAGE: IMAGE },
  platform: "linux",
  inContainer: () => true,
  osRelease: () => 'PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\nID=debian\n',
  hashes: async () => ({ "compat.p01.en": "2".repeat(64), "compat.p01.ko": "3".repeat(64) }),
};

describe("shareImageEnvMatches", () => {
  it("shareImageEnvMatches: 네 값이 모두 같으면 참이다", () => {
    expect(shareImageEnvMatches(baseline, sameEnv)).toBe(true);
  });

  it.each([
    ["image digest", { ...sameEnv, image: `node:22.23.4-bookworm@sha256:${"b".repeat(64)}` }],
    ["image 없음", { ...sameEnv, image: null }],
    ["nodeVersion", { ...sameEnv, nodeVersion: "22.23.5" }],
    ["platform", { ...sameEnv, platform: "darwin" }],
    ["arch", { ...sameEnv, arch: "x64" }],
  ])("image·nodeVersion·platform·arch 중 하나만 달라도 거짓이다: %s", (_name, env) => {
    expect(shareImageEnvMatches(baseline, env)).toBe(false);
  });
});

describe("currentShareImageEnv", () => {
  it("currentShareImageEnv: 환경 변수가 없으면 image 가 null 이다", () => {
    expect(currentShareImageEnv({}).image).toBeNull();
  });

  it("환경 변수가 있으면 그 값을 image 로 내고 Node 판·플랫폼·아키텍처는 지금 프로세스 값이다", () => {
    expect(currentShareImageEnv({ SHARE_IMAGE_BASELINE_IMAGE: IMAGE })).toEqual({
      image: IMAGE,
      nodeVersion: process.versions.node,
      platform: process.platform,
      arch: process.arch,
    });
  });
});

describe("serializeShareImageBaseline", () => {
  it("serializeShareImageBaseline: 키를 정렬하고 들여쓰기 2칸에 끝 개행을 붙인다", () => {
    const unsorted: ShareImageBaseline = {
      ...baseline,
      hashes: { "personal.s001.ko": "b".repeat(64), "compat.p01.ko": "a".repeat(64) },
    };

    const text = serializeShareImageBaseline(unsorted);

    expect(text.endsWith("}\n")).toBe(true);
    expect(text.split("\n").slice(1, 3)).toEqual(['  "arch": "arm64",', '  "hashes": {']);
    expect(text.indexOf("compat.p01.ko")).toBeLessThan(text.indexOf("personal.s001.ko"));
    expect(text.indexOf('"digest"')).toBeLessThan(text.indexOf('"name"'));
    expect(JSON.parse(text)).toEqual(unsorted);
  });
});

describe("dumpShareImageBaseline", () => {
  it("dumpShareImageBaseline: 컨테이너 밖이면 던진다", async () => {
    await expect(dumpShareImageBaseline({ ...insideContainer, inContainer: () => false })).rejects.toThrow("컨테이너 안이 아니다");
  });

  it("환경 변수 SHARE_IMAGE_BASELINE_IMAGE 가 없으면 던진다", async () => {
    await expect(dumpShareImageBaseline({ ...insideContainer, env: {} })).rejects.toThrow("SHARE_IMAGE_BASELINE_IMAGE");
  });

  it("플랫폼이 linux 가 아니면 던진다", async () => {
    await expect(dumpShareImageBaseline({ ...insideContainer, platform: "darwin" })).rejects.toThrow("linux");
  });

  it("환경 변수가 이름@sha256:64자 꼴이 아니면 던진다", async () => {
    await expect(
      dumpShareImageBaseline({ ...insideContainer, env: { SHARE_IMAGE_BASELINE_IMAGE: "node:22.23.4-bookworm" } }),
    ).rejects.toThrow("꼴이 아니다");
  });

  it("컨테이너 안이면 이미지 이름과 digest 를 나눠 담고 해시 키를 정렬한 글을 낸다", async () => {
    const written = JSON.parse(await dumpShareImageBaseline(insideContainer)) as ShareImageBaseline;

    expect(written).toEqual({
      image: { name: "node:22.23.4-bookworm", digest: DIGEST },
      nodeVersion: process.versions.node,
      os: "Debian GNU/Linux 12 (bookworm)",
      platform: "linux",
      arch: process.arch,
      hashes: { "compat.p01.en": "2".repeat(64), "compat.p01.ko": "3".repeat(64) },
    });
    expect(Object.keys(written.hashes)).toEqual(["compat.p01.en", "compat.p01.ko"]);
  });
});

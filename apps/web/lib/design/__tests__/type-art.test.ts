// @vitest-environment node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { SVG_ERA_ART_VERSION } from "@/test-support/type-art";

import { ART_VERSION } from "../../artVersion";
import { TYPE_ART_MANIFEST_PATH, TYPE_ART_PUBLIC_DIR, typeArtFileName, typeArtSrc } from "../type-art";
import { typeArtDataUri } from "../type-art-server";

const REPO_ROOT = fileURLToPath(new URL("../../../../..", import.meta.url));
const ART_VERSION_FILE = `${REPO_ROOT}apps/web/lib/artVersion.ts`;
const MANIFEST_FILE = `${REPO_ROOT}${TYPE_ART_MANIFEST_PATH}`;
const TYPES_DIR = `${REPO_ROOT}${TYPE_ART_PUBLIC_DIR}`;
const JPEG_DATA_PREFIX = "data:image/jpeg;base64,";

/** 파일이 없으면 null 이다. */
function readOrNull(file: string): string | null {
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** 폴더 아래 소스 파일(.ts·.tsx·.mjs) 경로를 모두 낸다. node_modules 와 빌드 결과물은 건너뛴다. */
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".open-next") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(ts|tsx|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

// 반입 스크립트 계산과 그림 64장 해시가 병렬 부하에서 기본 5초 한도를 넘기지 않게 올린다.
describe("type art", { timeout: 60_000 }, () => {
  // 반입 스크립트는 import 만으로 그림이나 해시 파일을 쓰면 안 된다. 시험이 스크립트를 불러오는 순간 그림 판 값이 바뀌면 안 되기 때문이다.
  it("type art script import has no side effects", async () => {
    const versionBefore = readFileSync(ART_VERSION_FILE, "utf8");
    const manifestBefore = readOrNull(MANIFEST_FILE);

    const script = await import("../../../../../scripts/import-type-art.mjs");

    expect(readFileSync(ART_VERSION_FILE, "utf8")).toBe(versionBefore);
    expect(readOrNull(MANIFEST_FILE)).toBe(manifestBefore);
    expect(typeof script.buildTypeArtOutputs).toBe("function");
  });

  // 그림 폴더에는 예전 일러스트 webp·jpg 만 있다. 평면 그림이 남으면 어느 화면이 옛 주소를 가리키는지 알아채기 어렵다.
  it("type art files are legacy raster only", () => {
    const names = readdirSync(TYPES_DIR);
    expect(names.filter((name) => name.endsWith(".svg"))).toEqual([]);
    for (const key of TYPE_KEYS) {
      const webp = readFileSync(join(TYPES_DIR, typeArtFileName(key, "webp")));
      expect(webp.toString("latin1", 0, 4), `${key} webp 머리`).toBe("RIFF");
      expect(webp.toString("latin1", 8, 12), `${key} webp 머리`).toBe("WEBP");
      const jpg = readFileSync(join(TYPES_DIR, typeArtFileName(key, "jpg")));
      expect(jpg.subarray(0, 3).toString("hex"), `${key} jpg 머리`).toBe("ffd8ff");
    }
    expect(names.filter((name) => /\.(webp|jpg)$/.test(name))).toHaveLength(64);
    const manifest = JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) as Record<string, unknown>;
    expect(Object.keys(manifest).sort()).toEqual([...TYPE_KEYS].sort());
  });

  // 매니페스트와 그림 판 값은 스크립트만 쓴다. 손으로 고치면 디스크와 계산이 어긋나 이 시험이 잡는다.
  it("type art outputs match import script", async () => {
    const { buildTypeArtOutputs } = (await import("../../../../../scripts/import-type-art.mjs")) as {
      buildTypeArtOutputs: (dir: string) => Promise<{ artVersion: string; files: { path: string; content: string }[] }>;
    };
    const out = await buildTypeArtOutputs(TYPES_DIR);
    expect(out.files.map((file) => file.path).sort()).toEqual(["apps/web/lib/artVersion.ts", TYPE_ART_MANIFEST_PATH].sort());
    for (const file of out.files) {
      expect(readOrNull(`${REPO_ROOT}${file.path}`), file.path).toBe(file.content);
    }
    expect(out.artVersion).toBe(ART_VERSION);
  });

  // 그림은 1년 캐시라 주소의 판 값이 그림과 함께 바뀌어야 한다. 평면 그림 시절 값이 남으면 옛 그림이 캐시에서 나간다.
  it("type art src is versioned webp", () => {
    const sources = TYPE_KEYS.map((key) => {
      const src = typeArtSrc(key);
      expect(src).toBe(`/types/${typeArtFileName(key, "webp")}?v=${ART_VERSION}`);
      return src;
    });
    expect(new Set(sources).size).toBe(32);
    expect(ART_VERSION).not.toBe(SVG_ERA_ART_VERSION);
  });

  // 공유 이미지는 jpg 바이트를 다시 인코딩하지 않고 싣는다.
  it("type art data uri is the jpg bytes", async () => {
    for (const key of TYPE_KEYS) {
      const uri = await typeArtDataUri(key);
      expect(uri.startsWith(JPEG_DATA_PREFIX), key).toBe(true);
      const decoded = Buffer.from(uri.slice(JPEG_DATA_PREFIX.length), "base64");
      expect(sha256(decoded), key).toBe(sha256(readFileSync(join(TYPES_DIR, typeArtFileName(key, "jpg")))));
    }
  });

  // 평면 그림 모듈을 걷은 뒤 그 이름이 소스에 남으면 지운 모듈을 다시 찾게 된다. 이름은 조각을 이어 붙여 이 파일이 걸리지 않게 한다.
  it("type emblem module leaves no strings", () => {
    const oldModule = "type-" + "emblems";
    expect(existsSync(`${REPO_ROOT}apps/web/lib/design/${oldModule}.ts`)).toBe(false);
    expect(existsSync(`${REPO_ROOT}apps/web/lib/design/${oldModule}.sha256.json`)).toBe(false);
    const oldNames = ["typeEmblem" + "Path", "svgPaint" + "Colors", "TYPE_EMBLEM_" + "MANIFEST_PATH", oldModule];
    const files = [
      ...["app", "components", "lib", "server", "test-support"].flatMap((dir) => sourceFiles(`${REPO_ROOT}apps/web/${dir}`)),
      `${REPO_ROOT}scripts/import-type-art.mjs`,
    ];
    const hits = files.flatMap((file) => {
      const text = readFileSync(file, "utf8");
      return oldNames.filter((name) => text.includes(name)).map((name) => `${file.slice(REPO_ROOT.length)}: ${name}`);
    });
    expect(hits).toEqual([]);
  });
});

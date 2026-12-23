/**
 * 산통 모델·정지 그림 셋과 뽑기 결과 해돋이 그림을 들여온다(Product ADR-0078 2.8).
 *
 *   node scripts/import-santong-kit.mjs <소재 디렉토리>          파일과 매니페스트를 쓴다
 *   node scripts/import-santong-kit.mjs <소재 디렉토리> --check  아무것도 쓰지 않고 점검만 한다(0/1)
 *
 * 소재 디렉토리는 Product 저장소의 루트다. 원본은 건드리지 않고 바이트 그대로 옮긴다.
 * `.lottie` 만 안에 든 애니메이션 JSON 을 꺼낸다. `lottie-web` 이 zip 을 못 읽기 때문이다.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { motionProblems, readZip } from "./import-newyear-motion.mjs";

const PUBLIC_DIR = fileURLToPath(new URL("../apps/web/public/omikuji/", import.meta.url));
const MANIFEST_FILE = "santong/manifest.json";
const KIT = "references/korean-3d-kit";
const GRADE = "epics/crossfate-s3-design-md/ux/assets";

/** 원본 경로와 `public/omikuji/` 아래 자리의 짝이다. */
export const SANTONG_FILES = [
  { source: `${KIT}/model/santong.glb`, output: "santong/santong.glb" },
  { source: `${KIT}/render/santong.webp`, output: "santong/santong.webp" },
  { source: `${KIT}/render/santong-top.webp`, output: "santong/santong-top.webp" },
  { source: `${KIT}/render/sangaji.webp`, output: "santong/sangaji.webp" },
  { source: `${GRADE}/gfx-01.svg`, output: "grade/gfx-01.svg" },
  { source: `${GRADE}/gfx-02.lottie`, output: "grade/gfx-02.json" },
];

/** 뽑기 장면이 이름으로 찾는 노드다. */
const REQUIRED_NODES = ["Santong", "Stick"];

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** GLB 의 첫 덩이(JSON)에서 노드 이름을 읽는다. */
export function glbNodeNames(glb) {
  if (glb.toString("latin1", 0, 4) !== "glTF") throw new Error("glb 가 아니다");
  const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  return (json.nodes ?? []).map((node) => node.name);
}

/** 옮길 바이트를 낸다. `.lottie` 는 애니메이션 하나를 꺼낸다. */
function outputBytes(source, bytes) {
  if (!source.endsWith(".lottie")) return bytes;
  const animations = readZip(bytes).filter(({ name }) => /^(a|animations)\/[^/]+\.json$/.test(name));
  if (animations.length !== 1) throw new Error(`애니메이션이 하나가 아니다: ${animations.length}개`);
  return animations[0].read();
}

/** 파일 내용에서 화면이 못 쓰게 되는 문제를 찾는다. */
function contentProblems(output, bytes) {
  try {
    if (output.endsWith(".glb")) {
      const names = glbNodeNames(bytes);
      return REQUIRED_NODES.filter((name) => !names.includes(name)).map((name) => `노드가 없다: ${name}`);
    }
    if (output.endsWith(".json")) return motionProblems(JSON.parse(bytes.toString("utf8")));
    return [];
  } catch {
    return ["내용을 읽지 못했다"];
  }
}

/**
 * 들여온 파일을 매니페스트와 견준다. `sourceDir` 가 있으면 원본 해시도 본다.
 *
 * @param {string} publicDir
 * @param {string} [sourceDir]
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function checkSantongOutputs(publicDir, sourceDir) {
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(publicDir, MANIFEST_FILE), "utf8"));
  } catch {
    return { ok: false, problems: [`${MANIFEST_FILE} 을 읽지 못했다`] };
  }

  const problems = [];
  for (const { source, output } of SANTONG_FILES) {
    const entry = manifest[output];
    if (entry === undefined) {
      problems.push(`매니페스트에 없다: ${output}`);
      continue;
    }
    try {
      const bytes = readFileSync(join(publicDir, output));
      if (sha256(bytes) !== entry.sha256) problems.push(`파일이 매니페스트와 다르다: ${output}`);
      for (const problem of contentProblems(output, bytes)) problems.push(`${output}: ${problem}`);
    } catch {
      problems.push(`파일이 없다: ${output}`);
    }
    if (sourceDir === undefined) continue;
    try {
      if (sha256(readFileSync(join(sourceDir, source))) !== entry.sourceSha256) {
        problems.push(`원본이 매니페스트와 다르다: ${source}`);
      }
    } catch {
      problems.push(`원본을 읽지 못했다: ${source}`);
    }
  }
  return { ok: problems.length === 0, problems };
}

/**
 * 원본을 모두 읽고 점검한 뒤에 쓴다. 하나라도 어긋나면 아무것도 쓰지 않는다.
 *
 * @param {string} sourceDir
 * @param {string} publicDir
 */
export function importSantongKit(sourceDir, publicDir) {
  const files = SANTONG_FILES.map(({ source, output }) => {
    const original = readFileSync(join(sourceDir, source));
    const bytes = outputBytes(source, original);
    const problems = contentProblems(output, bytes);
    if (problems.length > 0) throw new Error(`${source}: ${problems.join(", ")}`);
    return { output, bytes, entry: { sourceSha256: sha256(original), sha256: sha256(bytes), bytes: bytes.length } };
  });

  for (const { output, bytes } of files) {
    mkdirSync(dirname(join(publicDir, output)), { recursive: true });
    writeFileSync(join(publicDir, output), bytes);
  }
  const manifest = Object.fromEntries(files.map(({ output, entry }) => [output, entry]));
  writeFileSync(join(publicDir, MANIFEST_FILE), `${JSON.stringify(manifest, null, 2)}\n`);
}

/** 이 파일을 직접 실행했을 때만 참이다. */
function isDirectRun() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  const args = process.argv.slice(2);
  const sourceDir = args.find((arg) => !arg.startsWith("--"));
  // `--check` 를 잘못 적었을 때 점검 대신 파일을 쓰지 않게 모르는 옵션은 거절한다.
  const unknownOption = args.some((arg) => arg.startsWith("--") && arg !== "--check");
  if (sourceDir === undefined || unknownOption) {
    console.error("사용법: node scripts/import-santong-kit.mjs <소재 디렉토리> [--check]");
    process.exitCode = 1;
  } else {
    if (!args.includes("--check")) importSantongKit(sourceDir, PUBLIC_DIR);
    const { ok, problems } = checkSantongOutputs(PUBLIC_DIR, sourceDir);
    for (const problem of problems) console.error(problem);
    console.log(ok ? `산통 소재 ${SANTONG_FILES.length}개가 원본·매니페스트와 맞다` : `산통 소재 문제 ${problems.length}건`);
    process.exitCode = ok ? 0 : 1;
  }
}

/**
 * 결과를 기다리는 움직임 파일을 들여온다(ADR-0077 2.14·6절).
 *
 *   node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로>          JSON·매니페스트·판 값을 쓴다
 *   node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로> --check  아무것도 쓰지 않고 점검만 한다(0/1)
 *
 * `.lottie` 는 zip 이다. 그 안의 애니메이션 JSON 하나를 바이트 그대로 꺼낸다.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const PUBLIC_DIR = fileURLToPath(new URL("../apps/web/public/newyear/motion/", import.meta.url));
const VERSION_FILE = fileURLToPath(new URL("../apps/web/server/newyear/motion-version.ts", import.meta.url));
const OUTPUT_FILE = "gfx-06.json";
/** `NEWYEAR_MOTION_BUDGET.animationBytes` 와 같다. */
const MAX_BYTES = 40960;

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** 움직임 바이트가 바뀌면 달라지는 주소 꼬리표다. */
export function motionVersionOf(jsonBytes) {
  return sha256(jsonBytes).slice(0, 10);
}

/** 바깥 자원과 가벼운 재생기(`lottie_light`)가 못 그리는 기능을 찾는다. */
export function motionProblems(animation) {
  const problems = [];
  if ((animation.assets ?? []).some((asset) => typeof asset.p === "string")) problems.push("그림 자원이 들어 있다");
  if ((animation.fonts?.list ?? []).length > 0) problems.push("글꼴이 들어 있다");

  let expressions = 0;
  let effects = 0;
  const walk = (node) => {
    if (typeof node !== "object" || node === null) return;
    if (!Array.isArray(node)) {
      if ("k" in node && typeof node.x === "string") expressions += 1;
      if (Array.isArray(node.ef) && node.ef.length > 0) effects += 1;
    }
    for (const child of Object.values(node)) walk(child);
  };
  walk(animation);
  if (expressions > 0) problems.push(`표현식이 ${expressions}개 있다`);
  if (effects > 0) problems.push(`효과가 ${effects}개 있다`);
  return problems;
}

/**
 * 움직임 JSON 과 용량 상한을 점검한다. `lottiePath` 가 있으면 원본 해시도 본다.
 *
 * @param {string} publicMotionDir
 * @param {string} [lottiePath]
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function checkMotionOutputs(publicMotionDir, lottiePath) {
  let manifest;
  let bytes;
  let animation;
  try {
    manifest = JSON.parse(readFileSync(join(publicMotionDir, "manifest.json"), "utf8"));
    bytes = readFileSync(join(publicMotionDir, OUTPUT_FILE));
    animation = JSON.parse(bytes.toString("utf8"));
  } catch {
    return { ok: false, problems: [`manifest.json 이나 ${OUTPUT_FILE} 을 읽지 못했다`] };
  }

  const problems = motionProblems(animation);
  if (bytes.length > MAX_BYTES) problems.push(`${OUTPUT_FILE} 이 ${bytes.length}바이트로 상한 ${MAX_BYTES} 을 넘는다`);
  if (bytes.length !== manifest.output?.bytes) problems.push(`${OUTPUT_FILE} 크기가 매니페스트와 다르다`);
  if (lottiePath !== undefined) {
    try {
      if (sha256(readFileSync(lottiePath)) !== manifest.source?.sha256) problems.push("원본이 매니페스트와 다르다");
    } catch {
      problems.push("원본을 읽지 못했다");
    }
  }
  return { ok: problems.length === 0, problems };
}

/** zip 의 중앙 목록을 읽어 파일마다 이름과 푼 바이트를 낸다. 저장(0)과 deflate(8)만 다룬다. */
export function readZip(zip) {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end === -1) throw new Error("zip 이 아니다");
  const entries = [];
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i += 1) {
    if (zip.readUInt32LE(at) !== 0x02014b50) throw new Error("zip 중앙 목록이 깨졌다");
    const method = zip.readUInt16LE(at + 10);
    const packedSize = zip.readUInt32LE(at + 20);
    const nameSize = zip.readUInt16LE(at + 28);
    const local = zip.readUInt32LE(at + 42);
    const name = zip.toString("utf8", at + 46, at + 46 + nameSize);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const packed = zip.subarray(start, start + packedSize);
    if (method !== 0 && method !== 8) throw new Error(`다루지 않는 압축이다: ${name}`);
    entries.push({ name, read: () => (method === 0 ? packed : inflateRawSync(packed)) });
    at += 46 + nameSize + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return entries;
}

function importMotion(lottiePath) {
  const source = readFileSync(lottiePath);
  const animations = readZip(source).filter(({ name }) => /^(a|animations)\/[^/]+\.json$/.test(name));
  if (animations.length !== 1) throw new Error(`애니메이션이 하나가 아니다: ${animations.length}개`);
  const bytes = animations[0].read();
  const problems = motionProblems(JSON.parse(bytes.toString("utf8")));
  if (problems.length > 0) throw new Error(problems.join(", "));

  mkdirSync(PUBLIC_DIR, { recursive: true });
  writeFileSync(join(PUBLIC_DIR, OUTPUT_FILE), bytes);
  const manifest = { source: { sha256: sha256(source), bytes: source.length }, output: { bytes: bytes.length } };
  writeFileSync(join(PUBLIC_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(
    VERSION_FILE,
    `/** \`scripts/import-newyear-motion.mjs\` 가 쓰는 파일이다. 손으로 고치지 않는다. */\nexport const MOTION_VERSION: string = "${motionVersionOf(bytes)}";\n`,
  );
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
  const lottiePath = args.find((arg) => !arg.startsWith("--"));
  if (lottiePath === undefined) {
    console.error("사용법: node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로> [--check]");
    process.exitCode = 1;
  } else {
    if (!args.includes("--check")) importMotion(lottiePath);
    const { ok, problems } = checkMotionOutputs(PUBLIC_DIR, lottiePath);
    for (const problem of problems) console.error(problem);
    console.log(ok ? "움직임 원본과 JSON 이 맞다" : `움직임 문제 ${problems.length}건`);
    process.exitCode = ok ? 0 : 1;
  }
}

/**
 * 유형 그림(예전 일러스트 webp·jpg)을 넣고 매니페스트와 그림 판 값을 쓴다 (Product ADR-0051 2.1).
 *
 * 유형 그림은 32 유형마다 화면용 webp 와 공유 이미지용 jpg 한 쌍이다. 공유 이미지를 그리는 Satori 는
 * 웹피를 못 읽어 jpg 를 따로 둔다. 그림 이름은 `packages/narrate/src/typeNames.ts` 의 유형 이름 대응을 따르고
 * 확장자만 `.webp`·`.jpg` 다.
 *
 * 그림은 바이트 그대로 옮긴다. 다시 인코딩·압축·크기 변형을 하지 않는다. 그래서 래스터 시절 판(커밋 edd23e00 바로 앞)의
 * 원본 PNG 를 줄여 만드는 단계(sharp)는 되살리지 않았다. 그 판에서 되살린 것은 그림 판 값 계산식이다.
 *
 * 쓰는 파일 둘:
 * - 매니페스트(`apps/web/lib/design/type-art.manifest.json`, `type-art.ts` 의 `TYPE_ART_MANIFEST_PATH`):
 *   유형 키마다 webp·jpg 의 sha256.
 * - `apps/web/lib/artVersion.ts`: 그림 묶음 해시. 그림은 1년 immutable 캐시라 주소 뒤 `?v=` 가 바뀌어야 새 그림이 나간다.
 *   폴더의 webp·jpg 를 이름 차례로 이름과 내용을 이어 sha256 한 앞 10자다. 폴더 자리는 섞지 않는다.
 *
 * 32 쌍이 다 없거나 파일 머리가 webp·jpg 가 아니면 아무것도 쓰지 않는다(그림만 일부 바꿔 내보내지 않는다).
 *
 * 사용법(저장소 루트 기준이 아니어도 된다. 저장소 안 파일은 이 스크립트 자리에서 찾는다):
 *   node scripts/import-type-art.mjs <그림 폴더>            그림을 public/types 로 옮기고 두 파일을 쓴다
 *   node scripts/import-type-art.mjs <그림 폴더> --check    쓸 내용이 디스크와 같으면 종료 0, 다르면 다른 경로를 내고 종료 1. 쓰지 않는다
 */

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_TYPES_DIR = path.join("apps", "web", "public", "types");
const MANIFEST_PATH = path.join("apps", "web", "lib", "design", "type-art.manifest.json");
const ART_VERSION_PATH = path.join("apps", "web", "lib", "artVersion.ts");
const FORMATS = ["webp", "jpg"];

/** 유형 키와 그림 이름 쌍을 코드에 적힌 차례대로 읽는다. */
function typeArtPairs() {
  const src = readFileSync(path.join(REPO_ROOT, "packages", "narrate", "src", "typeNames.ts"), "utf8");
  const pairs = [...src.matchAll(/"([^"]+)": "([a-z-]+)\.\w+",/g)].map((m) => ({ key: m[1], name: m[2] }));
  if (pairs.length !== 32) {
    throw new Error(`유형 이름 대응에서 ${pairs.length} 쌍을 읽었습니다. 32 쌍이어야 합니다(typeNames.ts 의 TYPE_ART 꼴이 바뀌었는지 보세요).`);
  }
  return pairs;
}

/** 파일 머리로 형식을 본다. 그림을 디코딩하지 않는다. */
function hasFormatHead(bytes, format) {
  if (format === "jpg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return bytes.length >= 12 && bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP";
}

function sha256Hex(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

/** 폴더의 그림 64장을 읽어 검사한다. 하나라도 빠지거나 머리가 틀리면 던진다. */
function readArt(dir) {
  const problems = [];
  const art = [];
  for (const { key, name } of typeArtPairs()) {
    const entry = { key, name, bytes: {} };
    for (const format of FORMATS) {
      const file = path.join(dir, `${name}.${format}`);
      if (!existsSync(file)) {
        problems.push(`${name}.${format}: 없다`);
        continue;
      }
      const bytes = readFileSync(file);
      if (!hasFormatHead(bytes, format)) problems.push(`${name}.${format}: 파일 머리가 ${format} 가 아니다`);
      entry.bytes[format] = bytes;
    }
    art.push(entry);
  }
  if (problems.length > 0) throw new Error(`그림 폴더 ${dir} 를 쓸 수 없습니다.\n  ${problems.join("\n  ")}`);
  return art;
}

/**
 * 그림 묶음의 해시다. 래스터 시절 판의 식 그대로 폴더의 webp·jpg 를 이름 차례로 이름과 내용을 이어 sha256 한 앞 10자다.
 */
function artVersionOf(dir) {
  const hash = createHash("sha256");
  for (const f of readdirSync(dir).filter((f) => /\.(webp|jpg)$/.test(f)).sort()) {
    hash.update(f);
    hash.update(readFileSync(path.join(dir, f)));
  }
  return hash.digest("hex").slice(0, 10);
}

/**
 * 폴더의 그림으로 스크립트가 쓸 파일 내용을 계산만 한다(아무것도 쓰지 않는다).
 * `files[].path` 는 저장소 루트 기준이다. cwd 와 상관없이 같은 값을 낸다.
 * @param {string} dir 그림 폴더
 * @returns {Promise<{ manifest: Record<string, unknown>, artVersion: string, files: { path: string, content: string }[] }>}
 */
export async function buildTypeArtOutputs(dir) {
  const art = readArt(dir);
  const manifest = {};
  for (const { key, bytes } of art) {
    manifest[key] = { webp: sha256Hex(bytes.webp), jpg: sha256Hex(bytes.jpg) };
  }
  const artVersion = artVersionOf(dir);
  const versionBefore = readFileSync(path.join(REPO_ROOT, ART_VERSION_PATH), "utf8");
  // 치환할 줄이 없으면 내용이 그대로라 --check 가 틀린 판 값을 같다고 본다. 그래서 던진다.
  if (!/ART_VERSION = "[^"]*"/.test(versionBefore)) throw new Error(`${ART_VERSION_PATH} 에서 ART_VERSION = "…" 줄을 찾지 못했습니다.`);
  const files = [
    { path: MANIFEST_PATH.split(path.sep).join("/"), content: `${JSON.stringify(manifest, null, 2)}\n` },
    {
      path: ART_VERSION_PATH.split(path.sep).join("/"),
      content: versionBefore.replace(/ART_VERSION = "[^"]*"/, `ART_VERSION = "${artVersion}"`),
    },
  ];
  return { manifest, artVersion, files };
}

/** 그림을 public/types 로 옮기고(같은 폴더면 건너뛴다) 두 파일을 쓴다. */
async function runImport(sourceDir) {
  const outDir = path.join(REPO_ROOT, PUBLIC_TYPES_DIR);
  const art = readArt(sourceDir);
  console.log(`\n유형 ${art.length} 가지, 그림 ${art.length * FORMATS.length} 장\n`);
  if (realpathSync(sourceDir) !== realpathSync(outDir)) {
    for (const { name } of art) {
      for (const format of FORMATS) copyFileSync(path.join(sourceDir, `${name}.${format}`), path.join(outDir, `${name}.${format}`));
    }
  }
  const { artVersion, files } = await buildTypeArtOutputs(outDir);
  for (const file of files) {
    writeFileSync(path.join(REPO_ROOT, file.path), file.content);
    console.log(`썼다: ${file.path}`);
  }
  console.log(`그림 해시: ${artVersion}\n`);
}

/** 쓸 내용을 디스크와 견준다. 같으면 0, 다르면 다른 경로를 한 줄씩 내고 1 이다. */
async function runCheck(sourceDir) {
  const { files } = await buildTypeArtOutputs(sourceDir);
  const differing = files.filter((file) => {
    const target = path.join(REPO_ROOT, file.path);
    return !existsSync(target) || readFileSync(target, "utf8") !== file.content;
  });
  for (const file of differing) console.log(file.path);
  return differing.length === 0 ? 0 : 1;
}

/** 이 파일을 직접 실행했을 때만 참이다. 다른 모듈이나 시험이 import 하면 거짓이다. */
function isDirectRun() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const sourceDir = args.find((arg) => arg !== "--check");

  if (!sourceDir) {
    console.error("그림 폴더를 알려주세요.\n  node scripts/import-type-art.mjs apps/web/public/types");
    process.exit(1);
  }
  try {
    if (check) process.exit(await runCheck(sourceDir));
    await runImport(sourceDir);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

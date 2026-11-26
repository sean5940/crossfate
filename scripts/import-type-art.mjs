/**
 * 유형 그림 SVG 를 넣는다 (ADR-0029 2.10).
 *
 * 유형 그림은 32 유형마다 SVG 한 장이다. 결과 화면·궁합 카드·유형 해설·공유 이미지가
 * 같은 파일(`apps/web/public/types/<그림 이름>.svg`)을 쓴다. 그림 이름은
 * `packages/narrate/src/typeNames.ts` 의 유형 이름 대응을 따르고 확장자만 `.svg` 다.
 *
 * 넣기 전에 그림마다 규칙을 본다. 하나라도 어기면 아무것도 쓰지 않고 멈춘다.
 * - 칠 색(`fill`·`stroke`·`stop-color` 와 `style` 안 같은 속성)은 파스텔 토큰 값만 쓴다.
 *   `none`·`currentColor`·그라데이션 참조(`url(#…)`)는 색으로 치지 않는다.
 * - `filter`·`mask`·`opacity`(어느 꼴이든)·`xlink:href`·외부 주소 `href` 를 쓰지 않는다.
 *   공유 이미지를 그리는 satori 가 이것들을 그리지 못한다(ADR-0029 3절).
 *
 * 다 통과하면 SVG 를 옮기고 두 해시를 다시 쓴다.
 * - `apps/web/lib/design/type-emblems.sha256.json`: 유형 키마다 SVG 파일 sha256. 시각 회귀 기준이다.
 * - `apps/web/lib/artVersion.ts`: 그림 묶음 해시. 그림은 1년 immutable 캐시라 주소 뒤 `?v=` 가 바뀌어야
 *   새 그림이 나간다. 계산 방식은 `apps/web/lib/__tests__/typeArt.test.ts` 와 같아야 한다.
 *
 * 32장이 다 없으면 해시를 쓰지 않는다(그림만 일부 바꿔 내보내지 않는다, UXDR-0022).
 *
 * 사용법:
 *   node scripts/import-type-art.mjs <SVG 폴더>
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** 유형 키와 그림 이름 쌍을 코드에 적힌 차례대로 읽는다. */
function typeArtPairs() {
  const src = readFileSync(path.join(REPO_ROOT, "packages", "narrate", "src", "typeNames.ts"), "utf8");
  const pairs = [...src.matchAll(/"([^"]+)": "([a-z-]+)\.\w+",/g)].map((m) => ({ key: m[1], name: m[2] }));
  if (pairs.length !== 32) {
    throw new Error(`유형 이름 대응에서 ${pairs.length} 쌍을 읽었습니다. 32 쌍이어야 합니다(typeNames.ts 의 TYPE_ART 꼴이 바뀌었는지 보세요).`);
  }
  return pairs;
}

/** 파스텔 토큰 값을 소문자로 읽는다. 정본은 `apps/web/lib/design/pastel-tokens.ts` 다. */
function pastelTokenValues() {
  const src = readFileSync(path.join("apps", "web", "lib", "design", "pastel-tokens.ts"), "utf8");
  const block = src.match(/PASTEL_TOKENS = \{([\s\S]*?)\}/)?.[1] ?? "";
  return [...block.matchAll(/:\s*"(#[0-9a-fA-F]+)"/g)].map((m) => m[1].toLowerCase());
}

/** `apps/web/lib/design/type-emblems.ts` 의 `svgPaintColors` 와 같은 규칙이다. */
function svgPaintColors(svg) {
  const found = new Set();
  const add = (raw) => {
    const value = raw.trim().replace(/\s+/g, "").toLowerCase();
    if (value === "" || value === "none" || value === "currentcolor" || value === "transparent" || value.startsWith("url(")) return;
    found.add(value);
  };
  for (const m of svg.matchAll(/(?<![\w-])(?:fill|stroke|stop-color)\s*=\s*(["'])(.*?)\1/gi)) add(m[2]);
  for (const m of svg.matchAll(/(?<![\w-])style\s*=\s*(["'])(.*?)\1/gi)) {
    for (const declaration of m[2].split(";")) {
      const [property, ...rest] = declaration.split(":");
      if (/^\s*(?:fill|stroke|stop-color)\s*$/i.test(property)) add(rest.join(":"));
    }
  }
  return [...found];
}

const FORBIDDEN = [
  [/<filter\b/i, "filter"],
  [/<mask\b/i, "mask"],
  [/opacity/i, "opacity"],
  [/xlink:href/i, "xlink:href"],
  [/href\s*=\s*["']https?:/i, "외부 href"],
  // 아래 셋은 칠 색 검사(속성·style 속성만 본다)를 비켜 갈 수 있어 쓰지 않는다.
  [/<style\b/i, "style 요소"],
  [/<use\b/i, "use 요소"],
  [/<image\b/i, "image 요소"],
];

/** 폴더의 그림을 검사하고 통과하면 SVG 와 두 해시를 쓴다. 저장소 루트를 cwd 로 가정한다. */
function runImport(sourceDir) {
  const pairs = typeArtPairs();
  const allowed = new Set(pastelTokenValues());
  const outDir = path.join("apps", "web", "public", "types");
  mkdirSync(outDir, { recursive: true });

  const missing = [];
  const problems = [];
  const ready = [];

  for (const { key, name } of pairs) {
    const source = path.join(sourceDir, `${name}.svg`);
    if (!existsSync(source)) {
      missing.push(`${name}.svg`);
      continue;
    }
    const svg = readFileSync(source, "utf8");
    for (const [pattern, label] of FORBIDDEN) {
      if (pattern.test(svg)) problems.push(`${name}.svg: ${label} 를 쓴다`);
    }
    const colors = svgPaintColors(svg);
    if (colors.length === 0) problems.push(`${name}.svg: 칠 색이 없다`);
    for (const color of colors) {
      if (!allowed.has(color)) problems.push(`${name}.svg: 토큰 밖 색 ${color}`);
    }
    ready.push({ key, name, svg });
  }

  console.log(`\n유형 ${pairs.length} 가지, 준비된 그림 ${ready.length} 장\n`);

  if (problems.length > 0) {
    console.error("규칙을 어긴 그림이 있어 아무것도 쓰지 않았습니다.");
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  if (missing.length > 0) {
    console.error(`아직 없는 그림 ${missing.length} 장이 있어 아무것도 쓰지 않았습니다.`);
    for (const m of missing) console.error(`  ${m}`);
    process.exit(1);
  }

  const manifest = {};
  for (const { key, name, svg } of ready) {
    const target = path.join(outDir, `${name}.svg`);
    writeFileSync(target, svg);
    manifest[key] = createHash("sha256").update(readFileSync(target)).digest("hex");
  }

  const manifestFile = path.join("apps", "web", "lib", "design", "type-emblems.sha256.json");
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`유형별 해시: ${manifestFile}`);

  /**
   * 그림 묶음의 해시를 다시 쓴다. 파일 이름 차례대로 이름과 내용을 이어 sha256 을 구한 앞 10자다.
   * 계산 방식은 apps/web/lib/__tests__/typeArt.test.ts 와 같아야 한다.
   */
  const hash = createHash("sha256");
  for (const f of readdirSync(outDir).filter((f) => /\.svg$/.test(f)).sort()) {
    hash.update(f);
    hash.update(readFileSync(path.join(outDir, f)));
  }
  const version = hash.digest("hex").slice(0, 10);
  const versionFile = path.join("apps", "web", "lib", "artVersion.ts");
  const before = readFileSync(versionFile, "utf8");
  writeFileSync(versionFile, before.replace(/ART_VERSION = "[^"]*"/, `ART_VERSION = "${version}"`));
  console.log(`그림 해시: ${version}\n`);
}

const MANIFEST_PATH = path.join("apps", "web", "lib", "design", "type-art.manifest.json");
const ART_VERSION_PATH = path.join("apps", "web", "lib", "artVersion.ts");
const FORMATS = ["webp", "jpg"];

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
  const files = [
    { path: MANIFEST_PATH.split(path.sep).join("/"), content: `${JSON.stringify(manifest, null, 2)}\n` },
    {
      path: ART_VERSION_PATH.split(path.sep).join("/"),
      content: versionBefore.replace(/ART_VERSION = "[^"]*"/, `ART_VERSION = "${artVersion}"`),
    },
  ];
  return { manifest, artVersion, files };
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
    console.error("SVG 폴더를 알려주세요.\n  node scripts/import-type-art.mjs ~/Downloads/유형그림");
    process.exit(1);
  }
  if (check) {
    console.error("--check 는 아직 구현하지 않았다(TASK-1). 아무것도 쓰지 않았다.");
    process.exit(1);
  }
  runImport(sourceDir);
}

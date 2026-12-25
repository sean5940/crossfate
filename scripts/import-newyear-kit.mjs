/**
 * 신년 그림 13장을 크기별 사본 49장으로 들여온다(ADR-0077 2.11·6절).
 *
 *   node scripts/import-newyear-kit.mjs <render 디렉토리>          사본·매니페스트·판 값을 쓴다
 *   node scripts/import-newyear-kit.mjs <render 디렉토리> --check  아무것도 쓰지 않고 점검만 한다(0/1)
 *
 * 원본은 건드리지 않는다. 띠 동물마다 `-720.webp`·`-384.webp`·`-160.webp`·`-og.png`, 옛 책은 `-384.webp` 만 만든다.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC_DIR = fileURLToPath(new URL("../apps/web/public/newyear/kit/", import.meta.url));
const VERSION_FILE = fileURLToPath(new URL("../apps/web/server/newyear/kit-version.ts", import.meta.url));

/** 띠 열둘이 지지 차례로 오고 책이 끝에 온다. `KIT_ASSETS` 와 같은지는 단위 시험이 본다. */
export const KIT_SOURCE_NAMES = [
  "zodiac-rat",
  "zodiac-ox",
  "zodiac-tiger",
  "zodiac-rabbit",
  "zodiac-dragon",
  "zodiac-snake",
  "zodiac-horse",
  "zodiac-sheep",
  "zodiac-monkey",
  "zodiac-rooster",
  "zodiac-dog",
  "zodiac-pig",
  "book-tojeong",
];

/** 연하장 그림(1080×1350)에 크게 앉힌다. */
const WEBP_720 = { suffix: "-720.webp", edge: 720 };
const WEBP_384 = { suffix: "-384.webp", edge: 384 };
const WEBP_160 = { suffix: "-160.webp", edge: 160 };
/** Satori 가 웹피를 못 읽어 공유 이미지에는 PNG 를 쓴다. */
const OG_PNG = { suffix: "-og.png", edge: 320 };

const variantsOf = (name) => (name.startsWith("zodiac-") ? [WEBP_720, WEBP_384, WEBP_160, OG_PNG] : [WEBP_384]);

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** 원본이나 사본이 바뀌면 달라지는 주소 꼬리표다. */
export function kitVersionOf(manifest) {
  return sha256(JSON.stringify(manifest)).slice(0, 10);
}

/**
 * 사본과 매니페스트를 점검한다. `renderDir` 가 있으면 원본 해시도 본다.
 *
 * @param {string} publicKitDir
 * @param {string} [renderDir]
 * @returns {{ ok: boolean, problems: string[] }}
 */
export function checkKitOutputs(publicKitDir, renderDir) {
  const problems = [];
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(publicKitDir, "manifest.json"), "utf8"));
  } catch {
    return { ok: false, problems: ["manifest.json 을 읽지 못했다"] };
  }

  for (const name of KIT_SOURCE_NAMES) {
    const source = manifest.source?.[name];
    if (source === undefined) problems.push(`매니페스트에 원본이 없다: ${name}`);
    else if (renderDir !== undefined) {
      try {
        if (sha256(readFileSync(join(renderDir, `${name}.webp`))) !== source.sha256) {
          problems.push(`원본이 매니페스트와 다르다: ${name}.webp`);
        }
      } catch {
        problems.push(`원본을 읽지 못했다: ${name}.webp`);
      }
    }
    for (const { suffix } of variantsOf(name)) {
      const file = `${name}${suffix}`;
      const output = manifest.outputs?.[file];
      if (output === undefined) problems.push(`매니페스트에 사본이 없다: ${file}`);
      const size = statSync(join(publicKitDir, file), { throwIfNoEntry: false })?.size;
      if (size === undefined) problems.push(`사본이 없다: ${file}`);
      else if (output !== undefined && size !== output.bytes) problems.push(`사본 크기가 매니페스트와 다르다: ${file}`);
    }
  }
  return { ok: problems.length === 0, problems };
}

/** 원본을 모두 읽은 뒤에 쓴다. 하나라도 없으면 아무것도 쓰지 않는다. */
async function importKit(renderDir) {
  const { default: sharp } = await import("sharp");
  const originals = KIT_SOURCE_NAMES.map((name) => ({ name, bytes: readFileSync(join(renderDir, `${name}.webp`)) }));
  const manifest = { source: {}, outputs: {} };
  mkdirSync(PUBLIC_DIR, { recursive: true });

  for (const { name, bytes } of originals) {
    const { width, height } = await sharp(bytes).metadata();
    manifest.source[name] = { sha256: sha256(bytes), width, height, bytes: bytes.length };
    for (const { suffix, edge } of variantsOf(name)) {
      const resized = sharp(bytes).resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true });
      const encoded = suffix.endsWith(".png")
        ? resized.png({ compressionLevel: 9, palette: true, quality: 90 })
        : resized.webp({ quality: 82, alphaQuality: 90, effort: 6 });
      const { data, info } = await encoded.toBuffer({ resolveWithObject: true });
      writeFileSync(join(PUBLIC_DIR, `${name}${suffix}`), data);
      manifest.outputs[`${name}${suffix}`] = { width: info.width, height: info.height, bytes: data.length };
    }
  }

  writeFileSync(join(PUBLIC_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(
    VERSION_FILE,
    `/** \`scripts/import-newyear-kit.mjs\` 가 쓰는 파일이다. 손으로 고치지 않는다. */\nexport const KIT_VERSION: string = "${kitVersionOf(manifest)}";\n`,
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
  const renderDir = args.find((arg) => !arg.startsWith("--"));
  if (renderDir === undefined) {
    console.error("사용법: node scripts/import-newyear-kit.mjs <render 디렉토리> [--check]");
    process.exitCode = 1;
  } else {
    if (!args.includes("--check")) await importKit(renderDir);
    const { ok, problems } = checkKitOutputs(PUBLIC_DIR, renderDir);
    for (const problem of problems) console.error(problem);
    console.log(ok ? `키트 원본 ${KIT_SOURCE_NAMES.length}장과 사본 49장이 맞다` : `키트 문제 ${problems.length}건`);
    process.exitCode = ok ? 0 : 1;
  }
}

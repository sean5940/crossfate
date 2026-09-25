/**
 * 유형 그림을 옮기고 줄인다.
 *
 * 만들어 온 그림은 한 변이 1024 픽셀에 장당 1.5메가쯤 된다. 화면에서는
 * 170 픽셀로 쓰고 유형 페이지에서도 180 픽셀이라 그대로 두면 쓰지도 않을
 * 화소를 내려받게 된다. 저장소에도 부담이다.
 *
 * 한 변 512 픽셀 웹피로 줄여 넣는다. 레티나 화면에서도 넉넉하고 크기는
 * 스무 배 넘게 줄어든다.
 *
 * 공유 이미지용으로 jpeg 도 하나 더 만든다. 공유 이미지를 그리는 Satori 는
 * png, jpeg, gif, svg 만 읽고 웹피를 넘기면 오류를 낸다. 공유 이미지에서는
 * 가장 크게 써도 380 픽셀이라 한 변 400 픽셀이면 된다. 공유 이미지가 이
 * jpeg 를 자기 주소로 가져가므로 웹피와 같은 public/types 에 둔다.
 *
 * 원본 파일 이름은 만든 도구가 붙인 차례를 따른다. 유형 순서와 맞춰
 * 이름을 바꾼다.
 *
 * 사용법:
 *   node scripts/import-type-art.mjs <원본 폴더> [--prefix hawk_] [--offset 3]
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import sharp from "sharp";

const [, , sourceDir, ...rest] = process.argv;

if (!sourceDir) {
  console.error(
    "원본 폴더를 알려주세요.\n" +
      "  node scripts/import-type-art.mjs ~/Downloads/그림폴더",
  );
  process.exit(1);
}

function flag(name, fallback) {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 && rest[i + 1] ? rest[i + 1] : fallback;
}

const prefix = flag("prefix", "hawk_");
/** 원본의 첫 번째 그림이 몇 번으로 시작하는지. */
const offset = Number(flag("offset", "3"));
/** 한 변 길이. 화면에서 170 픽셀로 쓰므로 레티나까지 넉넉하다. */
const size = Number(flag("size", "512"));

/** 코드에 적힌 유형 순서를 그대로 쓴다. 문서 표와 같은 차례다. */
function typeOrder() {
  const src = readFileSync(
    path.join("packages", "narrate", "src", "typeNames.ts"),
    "utf8",
  );
  return [...src.matchAll(/art: "([a-z-]+)\.\w+"/g)].map((m) => m[1]);
}

const names = typeOrder();
// 화면용 웹피와 공유 이미지용 jpeg 를 같은 폴더에 나란히 둔다. 공유 이미지가
// jpeg 를 자기 주소로 가져가므로 브라우저가 받는 정적 자산 자리에 있어야 한다.
const outDir = path.join("apps", "web", "public", "types");
mkdirSync(outDir, { recursive: true });

console.log(`\n유형 ${names.length} 가지, 원본 ${prefix}${String(offset).padStart(2, "0")} 부터\n`);

let done = 0;
let bytesIn = 0;
let bytesOut = 0;
const missing = [];

for (let i = 0; i < names.length; i += 1) {
  const num = String(i + offset).padStart(2, "0");
  const source = path.join(sourceDir, `${prefix}${num}.png`);

  if (!existsSync(source)) {
    missing.push(`${String(i + 1).padStart(2, " ")}. ${names[i]} (${prefix}${num}.png)`);
    continue;
  }

  const target = path.join(outDir, `${names[i]}.webp`);
  await sharp(source)
    .resize(size, size, { fit: "cover" })
    .webp({ quality: 82 })
    .toFile(target);

  const shareTarget = path.join(outDir, `${names[i]}.jpg`);
  await sharp(source)
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(shareTarget);

  bytesIn += statSync(source).size;
  bytesOut += statSync(target).size + statSync(shareTarget).size;
  done += 1;
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)}MB`;
console.log(`옮김: ${done} 장`);
if (done > 0) {
  console.log(`크기: ${mb(bytesIn)} -> ${mb(bytesOut)}`);
}

/**
 * 그림 묶음의 해시를 다시 쓴다.
 *
 * 그림은 1년 동안 캐시되므로(public/_headers) 그림이 바뀌면 주소가 바뀌어야
 * 브라우저가 새 그림을 받는다. 화면과 공유 이미지가 이 값을 주소 뒤에 붙인다.
 * 계산 방식은 lib/__tests__/typeArt.test.ts 와 같아야 한다.
 */
const hash = createHash("sha256");
for (const f of readdirSync(outDir).filter((f) => /\.(webp|jpg)$/.test(f)).sort()) {
  hash.update(f);
  hash.update(readFileSync(path.join(outDir, f)));
}
const version = hash.digest("hex").slice(0, 10);
const versionFile = path.join("apps", "web", "lib", "artVersion.ts");
const before = readFileSync(versionFile, "utf8");
writeFileSync(
  versionFile,
  before.replace(/ART_VERSION = "[^"]*"/, `ART_VERSION = "${version}"`),
);
console.log(`그림 해시: ${version}`);

if (missing.length > 0) {
  console.log(`\n아직 없는 것 ${missing.length} 장:`);
  for (const m of missing) console.log(`  ${m}`);
  console.log("\n나머지가 준비되면 같은 명령을 다시 돌리면 됩니다.");
}
console.log();

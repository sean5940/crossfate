/** 화면을 열어서는 다 볼 수 없는 글의 글자를 자료 파일에서 모은다. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { Face } from "./faces.mts";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** 화면에 나올 글이 든 폴더 */
const TEXT_DIRS = [
  ...["app", "components", "content", "i18n", "lib", "server"].map((dir) => `apps/web/${dir}`),
  ...["axes", "engines", "match", "narrate"].map((dir) => `packages/${dir}/src`),
];
/** 시험과 기기 글꼴로 그리는 언어의 글, 넣은 이름마다 다른 글자가 나오는 이름 읽기 사전이다. 드문 이름의 글자는 나머지 벌이 맡는다. */
const SKIP = /__tests__|__golden__|hangul-name\/|\.test\.|(^|[/.])(ar|id|ja|th|vi|zh-hans|zh-hant)([/.]|$)|-(ja|th|vi|zh-hant)\./;

interface WholeText {
  /** 저장소 루트 기준 파일이나 폴더 */
  from: string;
  /** 이 모양의 첫 묶음만 읽는다. 없으면 글 전체다. */
  only?: RegExp;
}

/** 자기 칸 이름(「봇짐을 꾸리는」 「새벽지기」)이다. 태어난 날마다 달라 결과를 다 열어 볼 수 없다. */
const CELL_NAMES: WholeText = { from: "packages/narrate/src/birth-cell", only: /(?:prefix|suffix): "([^"]+)"/g };
/** 환갑·희수 같은 잔치 이름이다. 태어난 해를 넣어야 나온다. */
const FEAST_NAMES: WholeText = { from: "apps/web/content/hwangap/ko.json", only: /"name": "([^"]+)"/g };
/** 결과의 축 이름과 두 끝의 이름이다. */
const AXIS_NAMES: WholeText = { from: "packages/axes/src/definitions.ts", only: /(?:label|negative|positive): "([^"]+)"/g };
/** 종을 칠 때 바뀌는 글이다. 서른세 번을 다 쳐야 나오는 글도 있다. */
const BELL_COPY: WholeText = { from: "apps/web/content/bell/copy" };
/** 본관과 성이다. 다른 나라 판의 지방 쓰는 법에서 성을 넣어야 목록으로 나온다. */
const CLANS: WholeText = { from: "packages/engines/src/jibang/clans.ts" };
/** 1,000원 소원지의 글이다. 2026년 12월 30일부터 종 화면에 나와서 그 전에는 개발 서버를 돌아도 보이지 않는다. */
const WISH_SALE: WholeText = { from: "apps/web/content/wish" };
/** 소원지를 묻는 글의 답이다. 소원지 글 가운데 이것만 제목 400 으로 그린다. */
const WISH_ANSWER: WholeText = { from: "apps/web/content/wish/copy.ko.json", only: /"faq": \{[^}]*"body": "([^"]+)"/g };
/** 이름 궁합 그림의 글이다. */
const NAME_PICTURE: WholeText = { from: "apps/web/content/name-match/ko.json", only: /"picture": \{([^}]+)\}/g };

/**
 * 갈래가 많아 화면을 다 열지 못하거나 캔버스에만 그리는 글이다. 그 굵기의 핵심 벌에 모두 담는다.
 * 산통의 시조는 제목 400(`KR_READING`)이고 소원지와 이름 궁합·띠 궁합 그림의 글은 제목 700 과 500 이다.
 */
const WHOLE_TEXTS: Partial<Record<Face["name"], readonly WholeText[]>> = {
  "serif-400": [{ from: "apps/web/content/omikuji" }, WISH_ANSWER],
  "serif-500": [NAME_PICTURE, { from: "apps/web/content/zodiac-match/ui/ko.json", only: /"eye": "([^"]+)"/g }],
  "serif-700": [NAME_PICTURE, BELL_COPY, { from: "apps/web/content/bell/wish/ko.json" }, WISH_SALE],
  "sans-500": [CELL_NAMES, AXIS_NAMES, CLANS, WISH_SALE],
  "sans-700": [CELL_NAMES, AXIS_NAMES, FEAST_NAMES, BELL_COPY, WISH_SALE],
};
/** 숫자와 이름 뒤에 붙는 조사다. 자료에는 자리 이름으로만 적혀 있다. */
const JOSA = "은는이가을를과와";

/** 주석을 빼고 `\uXXXX` 를 글자로 바꾼 글이다. */
function textOf(file: string): string {
  return readFileSync(`${REPO_ROOT}/${file}`, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\\u([0-9a-f]{4})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
}

function textFiles(from: readonly string[]): string[] {
  return execFileSync("git", ["ls-files", ...from], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    .split("\n")
    .filter((file) => /\.(tsx?|json)$/.test(file) && !SKIP.test(file));
}

export function wholeTextChars(name: Face["name"]): string[] {
  const texts = (WHOLE_TEXTS[name] ?? []).map(({ from, only }) => {
    const text = textFiles([from]).map(textOf).join("\n");
    const found = only === undefined ? text : Array.from(text.matchAll(only), ([, part]) => part).join("");
    if (found === "") throw new Error(`${from} 에서 글을 찾지 못했다`);
    return found;
  });
  return texts.length === 0 ? [] : [...texts.join(""), ...JOSA].filter((char) => char > " ");
}

/** 한국어 자료에 나오는 한글을 잦은 차례로 낸다. 같은 횟수면 가나다 차례다. */
export function hangulByFrequency(): string[] {
  const counts = new Map<string, number>();
  for (const file of textFiles(TEXT_DIRS)) for (const char of textOf(file).match(/[가-힣]/g) ?? []) counts.set(char, (counts.get(char) ?? 0) + 1);
  return [...counts].sort(([a, m], [b, n]) => n - m || (a < b ? -1 : 1)).map(([char]) => char);
}

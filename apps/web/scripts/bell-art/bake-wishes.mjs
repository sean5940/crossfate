/**
 * 소원 주소(`/bell?w=<번호>`)의 공유 그림을 굽는다. `corepack pnpm --filter @crossfate/web bell:bake-wishes` 로 돌린다.
 *
 * 언어마다 열두 장(1200x630 JPEG)을 `public/bell-art/v1/wish/<언어>/` 에 쓴다. 화면의 저장 그림과 같은 붓(`lib/bell/wish-picture.ts`)을 쓴다.
 * 소원 글을 고치면 다시 굽는다. 운영에 나간 뒤에 고쳤으면 `lib/bell/art.ts` 의 판 번호도 올린다(1년 캐시라 주소가 바뀌어야 한다).
 * 일본어 글꼴(Noto Serif JP, OFL)은 구울 때 Google Fonts 에서 받는다. 그림 안에 글자로만 남고 저장소에 두지 않는다.
 * 태국어는 공유 카드의 글꼴(`scripts/share-preview/fonts/th.ttf`)로 굽는다. 번체는 Noto Sans TC(OFL) 굵은 파일을 `--tc=<파일>` 로 건넨다. 없으면 번체를 건너뛴다.
 * 몇 언어만 구울 때는 `--only=th,zh-hant` 처럼 고른다. 일본어를 고르지 않으면 아무것도 내려받지 않는다.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright";

import { bellWishPreviewSrc } from "../../lib/bell/art.ts";

const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ORIGIN = "http://bake.invalid";
const SCENE = {
  width: 1200,
  height: 630,
  ropeY: 44,
  rope: 34,
  paper: { width: 640, length: 440, knot: 210 },
  text: { size: 62, line: 86, y: 370 },
};
/** 접힌 종이는 가늘어서 매듭을 키운다. */
const FOLDED = { ...SCENE, paper: { width: 300, length: 480, knot: 260 } };
const TC_FONT = "/tc.ttf";
const ALL_FONTS = { ko: "Hahmlet", en: "Hahmlet", ja: "'Noto Serif JP'", "zh-hant": "BakeTC", th: "BakeThai" };

const { values: options } = parseArgs({ args: process.argv.slice(2).filter((arg) => arg !== "--"), options: { tc: { type: "string" }, only: { type: "string" } } });
const only = options.only?.split(",") ?? Object.keys(ALL_FONTS);
const unknown = only.filter((locale) => !(locale in ALL_FONTS));
if (unknown.length > 0) throw new Error(`모르는 언어입니다: ${unknown.join(", ")}`);
if (only.includes("zh-hant") && options.tc === undefined) console.warn("번체 글꼴(--tc=<파일>)이 없어 번체 그림은 굽지 않습니다.");
const FONTS = Object.fromEntries(Object.entries(ALL_FONTS).filter(([locale]) => only.includes(locale) && (locale !== "zh-hant" || options.tc !== undefined)));

const texts = Object.fromEntries(
  await Promise.all(Object.keys(FONTS).map(async (locale) => [locale, JSON.parse(await readFile(path.join(WEB, `content/bell/wish/${locale}.json`), "utf8"))])),
);
const japanese = texts.ja === undefined ? "" : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@700&text=${encodeURIComponent([...new Set(texts.ja.wishes.join(""))].join(""))}">`;
const PAGE = `<!doctype html><meta charset="utf-8">
<style>@font-face{font-family:Hahmlet;src:url(/assets/fonts/hahmlet-var.woff2);font-weight:100 900}
@font-face{font-family:BakeThai;src:url(/scripts/share-preview/fonts/th.ttf);font-weight:700}
@font-face{font-family:BakeTC;src:url(${TC_FONT});font-weight:700}</style>
${japanese}
<script type="importmap">{"imports":{"@/":"/"}}</script>
<script type="module">import { paintWishScene } from "/lib/bell/wish-picture"; window.paintWishScene = paintWishScene;</script>`;

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error));
// 굽는 쪽에는 서버가 없다. 저장소의 파일을 브라우저가 읽을 수 있는 꼴로 바꿔 건넨다.
await page.route(`${ORIGIN}/**`, async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") return route.fulfill({ contentType: "text/html", body: PAGE });
  if (pathname === TC_FONT) return route.fulfill({ body: await readFile(options.tc) });
  if (path.extname(pathname) !== "") return route.fulfill({ body: await readFile(path.join(WEB, pathname)) });
  return route.fulfill({ contentType: "text/javascript", body: stripTypeScriptTypes(await readFile(path.join(WEB, `${pathname}.ts`), "utf8")) });
});
await page.goto(ORIGIN);
await page.waitForFunction(() => window.paintWishScene);

let bytes = 0, count = 0;
for (const [locale, font] of Object.entries(FONTS)) {
  const { wishes, rows } = texts[locale];
  for (const [i, text] of wishes.entries()) {
    const wish = i + 1;
    const image = await page.evaluate(
      async ({ scene, wish, letter, font }) => {
        const loaded = await document.fonts.load(`700 40px ${font}`, letter.text);
        if (loaded.length === 0) throw new Error(`글꼴을 받지 못했습니다: ${font}`);
        const canvas = document.createElement("canvas");
        canvas.width = scene.width;
        canvas.height = scene.height;
        window.paintWishScene(canvas.getContext("2d"), scene, wish, letter, `${font}, serif`);
        return canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
      },
      { scene: wish === wishes.length ? FOLDED : SCENE, wish, letter: { text, rows: rows?.[i] }, font },
    );
    const file = path.join(WEB, "public", bellWishPreviewSrc(locale, wish));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(image, "base64"));
    bytes += Buffer.byteLength(image, "base64");
    count += 1;
  }
}
await browser.close();
console.log(`소원 공유 그림 ${count}장, 모두 ${Math.round(bytes / 1024)}KB`);

/**
 * 소원 주소(`/bell?w=<번호>`)의 공유 그림을 굽는다. `corepack pnpm --filter @crossfate/web bell:bake-wishes` 로 돌린다.
 *
 * 언어마다 열두 장(1200x630 JPEG)을 `public/bell-art/v1/wish/<언어>/` 에 쓴다. 화면의 저장 그림과 같은 붓(`lib/bell/wish-picture.ts`)을 쓴다.
 * 소원 글을 고치면 다시 굽는다. 운영에 나간 뒤에 고쳤으면 `lib/bell/art.ts` 의 판 번호도 올린다(1년 캐시라 주소가 바뀌어야 한다).
 * 일본어 글꼴(Noto Serif JP, OFL)은 구울 때 Google Fonts 에서 받는다. 그림 안에 글자로만 남고 저장소에 두지 않는다.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
const FONTS = { ko: "Hahmlet", en: "Hahmlet", ja: "'Noto Serif JP'" };

const texts = Object.fromEntries(
  await Promise.all(Object.keys(FONTS).map(async (locale) => [locale, JSON.parse(await readFile(path.join(WEB, `content/bell/wish/${locale}.json`), "utf8"))])),
);
const japanese = encodeURIComponent([...new Set(texts.ja.wishes.join(""))].join(""));
const PAGE = `<!doctype html><meta charset="utf-8">
<style>@font-face{font-family:Hahmlet;src:url(/assets/fonts/hahmlet-var.woff2);font-weight:100 900}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@700&text=${japanese}">
<script type="importmap">{"imports":{"@/":"/"}}</script>
<script type="module">import { paintWishScene } from "/lib/bell/wish-picture"; window.paintWishScene = paintWishScene;</script>`;

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error));
// 굽는 쪽에는 서버가 없다. 저장소의 파일을 브라우저가 읽을 수 있는 꼴로 바꿔 건넨다.
await page.route(`${ORIGIN}/**`, async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") return route.fulfill({ contentType: "text/html", body: PAGE });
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

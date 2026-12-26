// @vitest-environment node
/**
 * 공유 이미지의 태국어 부호가 제자리에 서는지 본다.
 *
 * `next/og` 로 그린 그림을 HarfBuzz 로 글자를 놓는 satori 의 그림과 낱말마다 견준다. 두 그림은 같은 글꼴 파일을 쓴다.
 * 떨어지면 `corepack pnpm --filter @crossfate/web og:fonts --thai-marks` 로 글꼴과 표를 다시 짝지어 만든다.
 */
import { register } from "node:module";
import type { ReactElement } from "react";

import { Resvg } from "@resvg/resvg-js";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { expect, it, vi } from "vitest";

import { fallbackTexts, newyearOgTexts, sheetTexts } from "@/scripts/og-fonts/texts";
import { fontCodes } from "@/server/newyear/font-codes";
import { ogNames, ogTitleFonts, type OgFont } from "@/server/newyear/og-fonts";
import { thaiOgText } from "@/server/newyear/thai-og-text";

import { ogElement } from "../og-element";

vi.setConfig({ testTimeout: 60_000 });

/**
 * satori 0.63.2 는 HarfBuzz 가 준 세로 자리를 거꾸로 더한다. 「จิ้」 의 성조가 내려올 만큼 올라간다(`hb-view` 의 그림과 견줘 확인했다).
 * 견주는 그림이 HarfBuzz 와 같도록 그 셈의 부호만 바꿔 읽는다. satori 가 고쳐지면 아래에서 멈추니 이 조각을 지운다.
 */
const FLIP_VERTICAL = `
export async function load(url, context, next) {
  const loaded = await next(url, context);
  if (!url.endsWith("/satori/dist/index.js")) return loaded;
  const parts = String(new TextDecoder().decode(loaded.source)).split(/\\+(?=\\w+\\.dy\\*)/);
  if (parts.length !== 2) throw new Error("satori 의 세로 자리 셈이 바뀌었다");
  return { ...loaded, source: parts.join("-") };
}`;
register(`data:text/javascript,${encodeURIComponent(FLIP_VERTICAL)}`);

const WORDS = [
  // 윗모음과 성조
  "ที่", "นี่", "พี่", "สี่", "กี่", "คี่", "ซื่อ", "มื้อ", "เพื่อน", "เรื่อง", "ผึ้ง", "ซึ่ง", "หนึ่ง", "ครึ่ง", "สิ่ง", "นิ่ง", "ยิ้ม", "ตั้ง", "ครั้ง", "มั่นใจ", "ก็", "เป็น", "เห็น",
  // 성조와 ำ
  "น้ำ", "ค่ำ", "ย้ำ", "ทำ", "จำ", "คำ", "ร่ำ", "ช้ำ",
  // 키 큰 자음
  "ปี่", "ปีใหม่", "ป้า", "ปั้น", "เป้า", "ป๊อป", "ฝัน", "ฝั่ง", "ฝ้าย", "ฟ้า", "ฟื้น", "ฟัน", "ฬี", "ปุ๊ก", "ฝู่", "ป่ำ",
  // 아랫모음을 만나 꼴이 바뀌는 자음
  "ญู", "กตัญญู", "ฐุ", "ฐู", "ฤดู", "กฎุ", "ปฏู", "ผู้ใหญ่", "รู้", "คู่",
  // 소리 없는 글자와 그 밖
  "สิทธิ์", "ศุกร์", "จันทร์", "พันธุ์", "เสาร์", "โน้ต", "โต๊ะ", "เจ๊", "จ๋า", "เดี๋ยว", "ไม่", "ให้",
  // 별명
  "น้ำผึ้ง", "พี่ปุ๊กกี้", "กุ๊กไก่", "ฟลุ๊ค", "ปิ่น", "มิ้นท์", "ตี๋", "อุ้ม", "น้ำฝน", "จั๊ก",
];

const COLUMNS = 5;
const CELL = { width: 240, height: 100 };
/** 새 satori 는 같은 글을 한 점 위에 놓는다. 부호가 없는 글도 같다. */
const SHAPED_TOP = 1;
/** 밝기가 이보다 크게 다르면 다른 점으로 센다. 테두리를 다듬는 방법의 차이는 이보다 작다. */
const TONE = 96;
/** 글자가 칠한 점에 견준 다른 점의 비율이다. 이보다 크면 낱말의 모양이 다르다. */
const LIMIT = 0.01;

/** 낱말마다 자리가 정해져 있어 앞 낱말의 너비가 뒤 낱말을 밀지 않는다. */
function sheet(words: readonly string[], { top = 0, wordBreak = "normal" }: { top?: number; wordBreak?: "normal" | "keep-all" } = {}): ReactElement {
  return (
    // `next/og` 는 태국어 글자 사이를 좁히지 않는다. 부호와 상관없는 차이라 견주는 쪽에서도 끈다.
    <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: "#fff", color: "#000", fontSize: 48, wordBreak, fontFeatureSettings: '"kern" 0' }}>
      {words.map((word, at) => (
        <div key={word} style={{ display: "flex", position: "absolute", left: (at % COLUMNS) * CELL.width + 20, top: Math.floor(at / COLUMNS) * CELL.height + top, lineHeight: 2 }}>
          {word}
        </div>
      ))}
    </div>
  );
}

async function thaiFonts(): Promise<OgFont[]> {
  const fonts = await ogTitleFonts("th");
  if (fonts === null) throw new Error("태국어 글꼴이 없다");
  return fonts;
}

const greyOf = (png: Uint8Array): Promise<Uint8Array> => sharp(png).flatten({ background: "#fff" }).greyscale().raw().toBuffer();

/** HarfBuzz 로 놓은 그림과 `next/og` 의 그림을 견줘 모양이 다른 낱말을 낸다. */
async function wrongWords(words: readonly string[], elementOf: (fonts: OgFont[]) => ReactElement): Promise<{ word: string; difference: number }[]> {
  const options = { width: COLUMNS * CELL.width, height: Math.ceil(words.length / COLUMNS) * CELL.height, fonts: await thaiFonts() };
  const { default: satori } = await import("satori");
  const [shaped, drawn] = await Promise.all([
    satori(sheet(words, { top: SHAPED_TOP }), options).then((svg) => greyOf(new Resvg(svg).render().asPng())),
    new ImageResponse(elementOf(options.fonts), options).arrayBuffer().then((png) => greyOf(new Uint8Array(png))),
  ]);
  expect([shaped.length, drawn.length]).toEqual([options.width * options.height, options.width * options.height]);
  const compared = words.map((word, at) => {
    let [different, inked] = [0, 0];
    for (let y = 0; y < CELL.height; y += 1) {
      const row = (Math.floor(at / COLUMNS) * CELL.height + y) * options.width + (at % COLUMNS) * CELL.width;
      for (let i = row; i < row + CELL.width; i += 1) {
        if (Math.abs(shaped[i]! - drawn[i]!) > TONE) different += 1;
        if (shaped[i]! < TONE) inked += 1;
      }
    }
    return { word, difference: different / inked };
  });
  return compared.filter(({ difference }) => difference > LIMIT);
}

// 한국어와 영어 그림은 `keep-all` 이다. 그 그림에도 태국어 별명이 들어간다.
it.each(["normal", "keep-all"] as const)("태국어 낱말의 그림이 HarfBuzz 로 놓은 그림과 같다(%s)", async (wordBreak) => {
  expect(new Set(WORDS).size).toBeGreaterThanOrEqual(60);
  expect(await wrongWords(WORDS, (fonts) => ogElement(sheet(WORDS, { wordBreak }), fonts))).toEqual([]);
  // 글자를 바꾸지 않고 그리면 낱말 대부분이 어긋난다. 견주는 방법이 어긋난 부호를 알아보는지 함께 본다.
  expect((await wrongWords(WORDS, () => sheet(WORDS, { wordBreak }))).length).toBeGreaterThan(50);
});

it("글 길이로 크기를 정하는 부품은 바꾸기 전 글을 본다", async () => {
  const seen: string[] = [];
  const Name = ({ children }: { children: string }) => {
    seen.push(children);
    return <div style={{ display: "flex" }}>{children}</div>;
  };
  const fonts = await thaiFonts();
  await new ImageResponse(ogElement(<Name>น้ำผึ้ง</Name>, fonts), { width: 200, height: 100, fonts }).arrayBuffer();
  expect(seen).toEqual(["น้ำผึ้ง"]);
});

it("카드에 나오는 자음과 부호 묶음이 모두 HarfBuzz 로 놓은 그림과 같다", async () => {
  const { title, body } = await newyearOgTexts("th");
  const text = [...sheetTexts("th"), ...fallbackTexts("th"), ...title, ...body].join(" ");
  const clusters = [...new Set(text.match(/[\u0e01-\u0e2e][\u0e31\u0e33-\u0e3a\u0e47-\u0e4e]+/g))];
  expect(clusters.length).toBeGreaterThan(100);
  expect(await wrongWords(clusters, (fonts) => ogElement(sheet(clusters), fonts))).toEqual([]);
});

it("바꾼 글자는 모두 글꼴에 있고 태국어 부호가 없는 글은 그대로다", async () => {
  const codes = fontCodes((await thaiFonts())[0]!.data);
  const placed = [...new Set([...WORDS, ...sheetTexts("th")].map(thaiOgText).join(""))].filter((char) => /\p{Co}/u.test(char));
  expect(placed.length).toBeGreaterThan(100);
  expect(placed.filter((char) => !codes.has(char.charCodeAt(0)))).toEqual([]);
  expect(thaiOgText("지우 Olivia さくら 65 ก ๆ")).toBe("지우 Olivia さくら 65 ก ๆ");
});

it("별명에 개인 영역 글자가 있으면 기본 이름으로 바꾼다", async () => {
  const people = ["\ue000", "น้ำ\ue005"].map((nickname) => ({ nickname, fallback: "ผู้ชวน" }));
  for (const locale of ["ko", "th"] as const) expect((await ogNames(people, locale)).names).toEqual(["ผู้ชวน", "ผู้ชวน"]);
});

/**
 * 신년 공유 이미지에 넘기는 글꼴이다(ADR-0077 2.5). 서버에서만 가져온다.
 *
 * Workers 에는 파일 읽기가 없어 글꼴 바이트를 번들에 싣는다(`next.config.ts` 의 `turbopack.rules`).
 * 그 규칙이 없는 vitest 에서는 import 가 문자열이라 저장소 파일을 읽는다.
 */
import title from "../../assets/fonts/hahmlet-700-og-title.ttf";
import seal from "../../assets/fonts/noto-serif-kr-700-branches.ttf";

export const OG_TITLE_FONT = "Hahmlet";
export const OG_SEAL_FONT = "Noto Serif KR Seal";

/**
 * 제목 글꼴에 다는 언어 표식이다. Satori 는 글의 `lang` 과 표식이 다른 글꼴을 쓰지 않는다.
 * 제목 글꼴에 한글이 「신년운세」 넉 자뿐이라, 표식이 없으면 「교차운세」 의 뒤 두 자만 그 글꼴로 그려진다.
 * 실제 언어인 ko 를 달면 본문과 갈리지 않아 다른 값을 쓴다.
 */
export const OG_TITLE_LANG = "ja-JP";

export interface OgFont {
  lang?: string;
  name: string;
  data: ArrayBuffer;
  weight: 700;
  style: "normal";
}

const TTF_VERSION = 0x00010000;

/**
 * 제목 글꼴과 낙관 글꼴이다. 제목 글꼴이 라틴 글자도 맡아 앞에 둔다.
 * 하나라도 읽지 못하면 undefined 다. 그러면 `ImageResponse` 가 다른 공유 이미지와 같은 글꼴로 그린다.
 */
export async function newyearOgFonts(): Promise<OgFont[] | undefined> {
  const [titleData, sealData] = await Promise.all([
    fontData(title, "hahmlet-700-og-title.ttf"),
    fontData(seal, "noto-serif-kr-700-branches.ttf"),
  ]);
  if (titleData === null || sealData === null) return undefined;
  return [
    { name: OG_TITLE_FONT, data: titleData, weight: 700, style: "normal", lang: OG_TITLE_LANG },
    { name: OG_SEAL_FONT, data: sealData, weight: 700, style: "normal" },
  ];
}

async function fontData(font: Uint8Array | string, fileName: string): Promise<ArrayBuffer | null> {
  try {
    // 번들의 바이트가 더 큰 버퍼의 일부일 수 있어 복사해 딱 맞는 버퍼를 만든다.
    const data = new Uint8Array(typeof font === "string" ? await readLocal(fileName) : font).buffer;
    return data.byteLength > 4 && new DataView(data).getUint32(0) === TTF_VERSION ? data : null;
  } catch {
    return null;
  }
}

/** 시험은 저장소 루트에서 돈다. */
async function readLocal(fileName: string): Promise<Uint8Array> {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  return readFile(join(process.cwd(), "apps", "web", "assets", "fonts", fileName));
}

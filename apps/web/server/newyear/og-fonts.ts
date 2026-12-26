/**
 * 공유 이미지에 넘기는 글꼴이다(ADR-0077 2.5, ADR-0082). 서버에서만 가져온다.
 *
 * `next/og` 는 넘긴 글꼴에 없는 글자를 만나면 그 글자를 주소에 실어 구글 글꼴 서버에 묻는다. 이모지는 다른 CDN 에 묻는다.
 * 별명이 그렇게 새지 않게 그릴 글자가 모두 우리 글꼴에 있는지 먼저 보고, 없는 글자는 그리기 전에 바꾼다(`ogNames`).
 * 정해진 글이 모두 우리 글꼴에 있는지와 바깥 요청이 0건인지는 `__tests__/og-own-fonts.test.ts` 가 지킨다.
 *
 * 글꼴을 얻는 길은 둘이다.
 * - 한국어·라틴 제목 글꼴과 낙관 글꼴은 작아서 번들에 싣는다(`next.config.ts` 의 `turbopack.rules`).
 *   그 규칙이 없는 vitest 에서는 import 가 문자열이라 저장소 파일을 읽는다.
 * - 나머지는 `public/og-fonts/` 에 두고 필요할 때만 자기 주소에서 받는다. 번들에 실으면 라우트마다 한 벌씩 들어가
 *   Worker 가 몇 MB 커지고, 그림을 그리지 않는 요청까지 그 값을 치른다. 유형 그림 jpg 와 같은 길이다(`lib/design/type-art-server.ts`).
 */
import title from "../../assets/fonts/hahmlet-700-og-title.ttf";
import seal from "../../assets/fonts/noto-serif-kr-700-branches.ttf";
import type { SupportedLocale } from "../../i18n/config";
import { requestOrigin } from "../../lib/typeArt";

import { fontCodes } from "./font-codes";

export const OG_TITLE_FONT = "Hahmlet";
export const OG_SEAL_FONT = "Noto Serif KR Seal";
/** 개인 영역에 부호를 제자리에 놓은 글리프가 있다(`thai-og-text.ts`). */
export const OG_THAI_FONT = "Noto Sans Thai";

/**
 * 제목 글꼴에 다는 언어 표식이다. Satori 는 글의 `lang` 과 표식이 다른 글꼴을 쓰지 않는다.
 * 제목 글꼴에 없는 한글이 있어 표식이 없으면 별명 같은 글이 글자마다 다른 글꼴로 그려진다.
 * 실제 언어인 ko 를 달면 본문과 갈리지 않아 다른 값을 쓴다.
 */
export const OG_TITLE_LANG = "ja-JP";
/** 별명과 한국어 본문을 그리는 글꼴에 다는 표식이다. 글의 언어가 아니라 어느 글꼴 묶음으로 그릴지를 고른다. */
export const OG_BODY_LANG = "ko-KR";

export interface OgFont {
  lang?: string;
  name: string;
  data: ArrayBuffer;
  weight: 700;
  style: "normal";
}

interface FontFile {
  name: string;
  file: string;
  /** 번들에 실은 바이트다. 없으면 `public/og-fonts/` 에서 받는다. */
  bundled?: Uint8Array | string;
}

interface LoadedFont {
  name: string;
  data: ArrayBuffer;
  codes: ReadonlySet<number>;
}

const HAHMLET: FontFile = { name: OG_TITLE_FONT, file: "hahmlet-700-og-title.ttf", bundled: title };
const SEAL: FontFile = { name: OG_SEAL_FONT, file: "noto-serif-kr-700-branches.ttf", bundled: seal };
const GOTHIC: FontFile = { name: "Gothic A1", file: "gothic-a1-700.ttf" };
const SANS_JP: FontFile = { name: "Noto Sans JP", file: "noto-sans-jp-700.ttf" };
const SANS_TC: FontFile = { name: "Noto Sans TC", file: "noto-sans-tc-700.ttf" };
const SANS_THAI: FontFile = { name: OG_THAI_FONT, file: "noto-sans-thai-700.ttf" };

/** 정해진 글을 그리는 글꼴이다. 여기 없는 언어는 화면이 없다. */
const TITLE_FONTS: Partial<Record<SupportedLocale, FontFile>> = {
  ko: HAHMLET,
  en: HAHMLET,
  vi: HAHMLET,
  ja: SANS_JP,
  "zh-hant": SANS_TC,
  th: SANS_THAI,
};

/** 가나·한자·전각 부호와 베트남어 글자, 별과 하트 같은 기호다. 이 글자가 든 이름에만 1MB 인 일본어 글꼴을 받는다. */
const NEEDS_JP = /[\p{Script=Han}\u01a0-\u01b0\u1ea0-\u1ef9\u25a0-\u266f\u3000-\u30ff\uff01-\uff5e]/u;
const NEEDS_THAI = /\p{Script=Thai}/u;

const TTF_VERSION = 0x00010000;

/**
 * 받은 글꼴이다. 같은 버퍼를 다시 넘기면 Satori 도 글꼴을 다시 풀지 않는다.
 * 받는 중인 Promise 는 담지 않는다. Workers 는 다른 요청이 시작한 통신을 기다리지 못한다.
 */
const loaded = new Map<string, LoadedFont>();

async function load({ name, file, bundled }: FontFile): Promise<LoadedFont | null> {
  const known = loaded.get(file);
  if (known !== undefined) return known;
  try {
    const bytes = bundled === undefined ? await publicBytes(file) : typeof bundled === "string" ? await readLocal("bundled", file) : bundled;
    if (bytes === null) return null;
    // 번들의 바이트가 더 큰 버퍼의 일부일 수 있어 복사해 딱 맞는 버퍼를 만든다.
    const data = new Uint8Array(bytes).buffer;
    if (!isTtf(data)) return null;
    const font = { name, data, codes: fontCodes(data) };
    loaded.set(file, font);
    return font;
  } catch {
    return null;
  }
}

function isTtf(data: ArrayBuffer): boolean {
  return data.byteLength > 4 && new DataView(data).getUint32(0) === TTF_VERSION;
}

/** 자기 주소에서 받는다. 요청 문맥이 없는 시험에서는 파일을 읽는다. */
async function publicBytes(file: string): Promise<Uint8Array | null> {
  try {
    // 응답이 걸려도 공유 이미지가 제때 물러서게 상한을 둔다.
    const response = await fetch(new URL(`/og-fonts/${file}`, await requestOrigin()), { signal: AbortSignal.timeout(5_000) });
    const data = response.ok ? await response.arrayBuffer() : null;
    if (data !== null && isTtf(data)) return new Uint8Array(data);
  } catch {
    // 파일로 물러선다.
  }
  return readLocal("public", file);
}

/**
 * cwd 가 저장소 루트(시험)든 `apps/web`(next dev)이든 찾는다. 파일 읽기가 없는 실행 환경에서는 null 이다.
 * 폴더를 글자 그대로 적는다. 변수로 받으면 Next 가 프로젝트 전체를 서버 묶음 폴더에 복사한다.
 */
async function readLocal(place: "bundled" | "public", file: string): Promise<Uint8Array | null> {
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const folders =
      place === "bundled"
        ? [join(process.cwd(), "assets", "fonts"), join(process.cwd(), "apps", "web", "assets", "fonts")]
        : [join(process.cwd(), "public", "og-fonts"), join(process.cwd(), "apps", "web", "public", "og-fonts")];
    for (const folder of folders) {
      const bytes = await readFile(join(folder, file)).catch(() => null);
      if (bytes !== null) return bytes;
    }
  } catch {
    // 파일 읽기 모듈이 없는 실행 환경이다.
  }
  return null;
}

function ogFont({ name, data }: LoadedFont, lang?: string): OgFont {
  return { name, data, weight: 700, style: "normal", ...(lang === undefined ? {} : { lang }) };
}

/**
 * 결과·궁합·그룹 그림의 정해진 글을 그리는 글꼴이다.
 * null 이면 그 언어의 글을 그리지 말고 `ogPlainImage` 로 물러선다. 그대로 그리면 글자마다 바깥 글꼴 서버에 묻는다.
 */
export async function ogTitleFonts(locale: SupportedLocale): Promise<OgFont[] | null> {
  const file = TITLE_FONTS[locale];
  const font = file === undefined ? null : await load(file);
  return font === null ? null : [ogFont(font, OG_TITLE_LANG)];
}

/** 신년 그림의 글꼴이다. 제목 글꼴이 라틴 글자도 맡아 앞에 둔다. 한국어 본문은 뒤의 본문 글꼴이 그린다. null 의 뜻은 `ogTitleFonts` 와 같다. */
export async function newyearOgFonts(locale: SupportedLocale): Promise<OgFont[] | null> {
  const [titles, sealFont, body] = await Promise.all([ogTitleFonts(locale), load(SEAL), load(GOTHIC)]);
  return titles === null || sealFont === null || body === null ? null : [...titles, ogFont(sealFont), ogFont(body, OG_BODY_LANG)];
}

export interface OgPerson {
  nickname: string | undefined;
  /** 별명이 없거나 우리 글꼴로 그리지 못할 때 쓰는 기본 이름이다. */
  fallback: string;
}

/**
 * 그림에 쓸 이름과 그 이름을 그리는 글꼴이다.
 *
 * 우리 글꼴에 없는 이모지와 기호는 빼고 남은 이름을 쓴다. 꾸밈이라 빼도 부르는 이름은 그대로다.
 * 글자가 하나라도 없으면 그 글자만 빼지 않고 기본 이름으로 바꾼다. 「똠방이」 가 「방이」 가 되면 남의 이름이다.
 */
export async function ogNames(people: readonly OgPerson[], locale: SupportedLocale): Promise<{ names: string[]; fonts: OgFont[] }> {
  const wanted = people.map(({ nickname = "", fallback }) => ({ name: plainName(nickname) || fallback, fallback }));
  let fonts = await nameFonts(wanted.map(({ name }) => name), locale);
  const names = wanted.map(({ name, fallback }) => drawableName(name, fonts) ?? fallback);
  // 기본 이름으로 바꾼 자리는 그 글자의 글꼴을 다시 고른다.
  if (names.some((name, at) => name !== wanted[at]?.name)) fonts = await nameFonts(names, locale);
  return { names, fonts: fonts.map((font) => ogFont(font, OG_BODY_LANG)) };
}

/** 풀어 쓴 한글을 모으고 눈에 보이지 않는 글자와 글자를 감싸는 네모(숫자 이모지의 끝 글자)를 지운다. */
function plainName(nickname: string): string {
  return nickname.normalize("NFC").replace(/\s+/gu, " ").replace(/[\p{Cc}\p{Cf}\ufe00-\ufe0f\u20e3]/gu, "").trim();
}

/** 앞의 글꼴부터 쓴다. 본문 글꼴에도 라틴 글자가 있어, 한 이름 안에서 글꼴이 섞이지 않게 넓은 글꼴을 앞에 둔다. */
async function nameFonts(names: readonly string[], locale: SupportedLocale): Promise<LoadedFont[]> {
  const text = names.join("");
  const files = [...(NEEDS_JP.test(text) ? [SANS_JP] : []), ...(NEEDS_THAI.test(text) ? [SANS_THAI] : []), GOTHIC];
  // 제목 글꼴에는 그 언어의 기본 이름이 있다. 본문 글꼴을 받지 못해도 기본 이름은 그린다.
  const own = TITLE_FONTS[locale];
  if (own !== undefined && !files.includes(own)) files.push(own);
  return (await Promise.all(files.map(load))).filter((font) => font !== null);
}

function drawableName(name: string, fonts: readonly LoadedFont[]): string | null {
  const letters = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name)].map(({ segment }) => segment);
  const kept = letters.filter((letter) => canDraw(letter, fonts) || !/^[\p{S}\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(letter));
  const text = kept.join("").replace(/\s+/gu, " ").trim();
  return text !== "" && kept.every((letter) => canDraw(letter, fonts)) ? text : null;
}

/** Satori 가 바깥에 묻는 조건을 그대로 옮겼다. 첫 글자가 있는 첫 글꼴로만 그리고 그 글꼴에 뒤따르는 부호가 없으면 묻는다. */
function canDraw(letter: string, fonts: readonly LoadedFont[]): boolean {
  // 개인 영역은 우리가 태국어 부호 글리프에 쓴다. 사람이 넣은 이름에 있으면 그릴 수 없는 글자다.
  if (/\p{Co}/u.test(letter)) return false;
  const codes = [...letter].map((char) => char.codePointAt(0) ?? 0);
  const font = fonts.find((each) => each.codes.has(codes[0] ?? 0));
  return font !== undefined && codes.every((code) => font.codes.has(code));
}

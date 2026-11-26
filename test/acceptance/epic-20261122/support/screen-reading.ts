/**
 * 에픽 epic-20261122 인수 시험과 골든 추출 코드가 함께 쓰는 화면 읽기 도우미다.
 *
 * 골든은 되돌리기 전 커밋(47c24a63)에서 이 파일로 뽑는다. 그 커밋에 이미 있는 심볼만 쓰고 앱 코드를 import 하지 않는다.
 * 평면 그림 주소를 글자째 적으면 TC-009 의 훑기에 스스로 걸린다. 확장자는 `SVG_EXT` 처럼 조각을 이어 만든다.
 */

import { JSDOM } from "jsdom";

/** 새 Key 셋(ux/keys.md 2절). */
export const ART_02 = "ux.epic_20261122.02.type_art";
export const ART_03 = "ux.epic_20261122.03.type_art";
export const NAME_03 = "ux.epic_20261122.03.type_name";

/** 기존 요소 Key(ux/keys.md N절). 결과 화면 01, 유형 해설 페이지 제목, 궁합 화면 유형 카드. */
export const IMG_01 = "ux.result_expectation_gap.01.type_image";
export const NAME_01 = "ux.result_expectation_gap.01.type_name";
export const TITLE_02 = "ux.type_intro_pages_32.01.page_title";
export const CARDS_03 = "ux.epic_20261104.07.type_cards";

/** 평면 그림 확장자다. 시험 파일에 주소 글을 그대로 적지 않으려고 조각을 이어 만든다. */
export const SVG_EXT = ".s" + "vg";

export interface ArtUrl {
  path: string;
  v: string | null;
}

export interface Box {
  width: string;
  height: string;
}

/** 견본 HTML 이다. `img` 의 `src`, `link` 의 `href`, `/_next/image?url=` 꼴 `srcset` 셋이 나오고 `/other/x.png` 는 나오지 않아야 한다. */
export const SAMPLE_ART_HTML =
  '<img src="/types/sample-a.webp?v=aaa" alt="">' +
  '<link rel="preload" as="image" href="/types/sample-b.webp?v=bbb">' +
  '<img srcset="/_next/image?url=%2Ftypes%2Fsample-c.webp%3Fv%3Dccc&amp;w=640&amp;q=75 1x" alt="">' +
  '<img src="/other/x.png" alt="">';

const BASE = "https://crossfate.app";
const SRCSET_ATTRS = ["srcset", "imagesrcset"];
const DESCRIPTOR = /^\d+(\.\d+)?[wx]$/;

function documentOf(html: string): Document {
  return new JSDOM(html).window.document;
}

/** 속성 값 하나에서 주소들을 꺼낸다. `srcset` 꼴은 쉼표와 공백으로 나눠 `1x`·`640w` 같은 설명자를 버린다. */
function addressesOf(attr: string, value: string): string[] {
  if (!SRCSET_ATTRS.includes(attr)) return [value];
  return value.split(/[\s,]+/).filter((token) => token !== "" && !DESCRIPTOR.test(token));
}

/** 주소 하나를 풀어 경로에 `/types/` 가 들면 `{path, v}` 를 낸다. `/_next/image` 면 쿼리 `url` 값을 꺼낸다. */
function resolveArt(address: string): ArtUrl | null {
  let url: URL;
  try {
    url = new URL(address, BASE);
  } catch {
    return null;
  }
  let inner: URL;
  if (url.pathname === "/_next/image") {
    const target = url.searchParams.get("url");
    if (target === null) return null;
    // searchParams 가 퍼센트 디코딩을 한 번 했다.
    inner = new URL(target, BASE);
  } else {
    inner = url;
  }
  let path = inner.pathname;
  if (url.pathname !== "/_next/image") {
    try {
      path = decodeURIComponent(path);
    } catch {
      // 깨진 퍼센트 인코딩은 디코딩하지 않고 그대로 둔다.
    }
  }
  if (!path.includes("/types/")) return null;
  return { path, v: inner.searchParams.get("v") };
}

/** HTML 의 모든 요소에서 `src`·`href`·`srcset`·`imagesrcset` 를 모아 `/types/` 그림 주소를 문서 순서대로 낸다. */
export function typeArtUrls(html: string): ArtUrl[] {
  const found: ArtUrl[] = [];
  for (const element of Array.from(documentOf(html).querySelectorAll("*"))) {
    for (const attr of ["src", "href", ...SRCSET_ATTRS]) {
      const value = element.getAttribute(attr);
      if (value === null) continue;
      for (const address of addressesOf(attr, value)) {
        const art = resolveArt(address);
        if (art !== null) found.push(art);
      }
    }
  }
  return found;
}

function dimensionFromClass(classes: string[], axis: "w" | "h"): string | null {
  const rules: [RegExp, (n: number) => number][] = [
    [new RegExp(`^${axis}-(\\d+)$`), (n) => n * 4],
    [new RegExp(`^${axis}-\\[(\\d+)px\\]$`), (n) => n],
    [/^size-(\d+)$/, (n) => n * 4],
    [/^size-\[(\d+)px\]$/, (n) => n],
  ];
  for (const [pattern, toPixels] of rules) {
    for (const name of classes) {
      const matched = pattern.exec(name);
      if (matched?.[1] !== undefined) return String(toPixels(Number(matched[1])));
    }
  }
  return null;
}

function attributeOrNull(element: Element, name: string): string | null {
  const value = element.getAttribute(name);
  return value === null || value === "" ? null : value;
}

/**
 * `/types/` 그림을 가리키는 `img` 의 크기를 문서 순서대로 낸다. 가리키는지는 `src`(없으면 `srcset`)를 `typeArtUrls` 와 같은 규칙으로 풀어 본다.
 * 크기는 `width`·`height` 속성이 먼저고 없으면 `class` 의 `w-n`·`h-n`·`size-n`(n×4)과 `w-[npx]` 꼴에서 읽는다. `md:` 같은 접두 클래스는 읽지 않는다.
 * 너비와 높이를 둘 다 못 얻은 `img` 가 있으면 값을 지어 넣지 않고 던진다.
 */
export function readBoxes(html: string): Box[] {
  const boxes: Box[] = [];
  for (const img of Array.from(documentOf(html).querySelectorAll("img"))) {
    const source = attributeOrNull(img, "src");
    const [attr, value] = source !== null ? ["src", source] : ["srcset", attributeOrNull(img, "srcset")];
    if (value === null || value === undefined) continue;
    const isArt = addressesOf(attr as string, value).some((address) => resolveArt(address) !== null);
    if (!isArt) continue;

    const classes = (img.getAttribute("class") ?? "").split(/\s+/).filter((name) => name !== "");
    const width = attributeOrNull(img, "width") ?? dimensionFromClass(classes, "w");
    const height = attributeOrNull(img, "height") ?? dimensionFromClass(classes, "h");
    if (width === null || height === null) {
      throw new Error(`그림 img 의 너비·높이를 못 읽었다: ${img.outerHTML.slice(0, 150)}`);
    }
    boxes.push({ width, height });
  }
  return boxes;
}

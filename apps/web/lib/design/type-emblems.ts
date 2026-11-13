/**
 * 유형 상징 그림(emblem) (ADR-0029 2.10).
 *
 * 32 유형마다 SVG 한 장이 `public/types/<그림 이름>.svg` 에 있다. 그림 이름은 유형 이름 대응
 * (`@crossfate/narrate` 의 `art`)을 따르고 확장자만 `.svg` 다. 결과 화면·궁합 카드·유형 해설·공유
 * 이미지가 이 파일을 함께 쓴다. 파일은 `scripts/import-type-art.mjs` 로만 넣는다.
 */
import type { TypeKey } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";

/**
 * 유형 이름 대응의 그림 이름(`bright-falcon.webp` 처럼 옛 확장자가 붙어 있다)을 SVG 공개 경로로 옮긴다.
 * 화면 컴포넌트가 `profile.typeArt` 만 들고 있을 때 쓴다.
 */
export function emblemPathForArt(art: string): string {
  return `/types/${art.replace(/\.[a-z0-9]+$/i, "")}.svg`;
}

/** 유형 키의 그림 SVG 공개 경로다. 그림 이름은 언어와 상관없어 한국어 묶음에서 읽는다. */
export function typeEmblemPath(typeKey: TypeKey): string {
  const art = typeNames("ko")[typeKey]?.art;
  if (art === undefined) throw new Error(`유형 키 ${typeKey} 에 해당하는 그림이 없습니다.`);
  return emblemPathForArt(art);
}

const PAINT_PROPERTIES = "fill|stroke|stop-color";

/** 색이 아닌 칠 값이다. 그라데이션 참조(`url(#…)`)도 색이 아니라 뺀다. */
function isPaint(value: string): boolean {
  const lower = value.toLowerCase();
  return lower !== "" && lower !== "none" && lower !== "currentcolor" && lower !== "transparent" && !lower.startsWith("url(");
}

/**
 * SVG 글에서 칠 색(`fill`·`stroke`·`stop-color` 속성과 `style` 안 같은 속성)을 모은다.
 * 소문자로 내고 공백을 걷는다. `none`·`currentColor`·`url(#…)` 는 빼고 같은 값은 한 번만 낸다.
 */
export function svgPaintColors(svg: string): readonly string[] {
  const found = new Set<string>();
  const add = (raw: string | undefined) => {
    if (raw === undefined) return;
    const value = raw.trim().replace(/\s+/g, "").toLowerCase();
    if (isPaint(value)) found.add(value);
  };

  for (const match of svg.matchAll(new RegExp(`(?<![\\w-])(?:${PAINT_PROPERTIES})\\s*=\\s*(["'])(.*?)\\1`, "gi"))) {
    add(match[2]);
  }
  for (const style of svg.matchAll(/(?<![\w-])style\s*=\s*(["'])(.*?)\1/gi)) {
    for (const declaration of (style[2] ?? "").split(";")) {
      const [property, ...rest] = declaration.split(":");
      if (property !== undefined && new RegExp(`^\\s*(?:${PAINT_PROPERTIES})\\s*$`, "i").test(property)) add(rest.join(":"));
    }
  }
  return [...found];
}

/**
 * 유형 키를 SVG sha256 으로 옮기는 목록 파일의 위치다. 공개 폴더 밖에 둔다.
 * `scripts/import-type-art.mjs` 가 그림을 넣을 때 다시 쓴다.
 */
export const TYPE_EMBLEM_MANIFEST_PATH = "apps/web/lib/design/type-emblems.sha256.json";

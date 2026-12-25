/** 나머지 벌을 부르는 `components/newyear/fonts-rest.ts` 의 글을 만든다. `next/font/local` 은 값을 글자 그대로 적어야 읽는다. */
import { FACES } from "./faces.mts";
import type { Face, Family } from "./faces.mts";

const isHangul = (code: number) => code >= 0xac00 && code <= 0xd7a3;

/**
 * 나머지 벌이 그릴 글자의 범위다. 핵심 벌의 글자는 들지 않는다.
 * 글꼴에 없는 한글을 사이에 두고 이어 적어 줄인다. 그 글자를 만나면 벌을 한 번 받고 기기 글꼴로 그린다.
 */
export function unicodeRange(source: readonly number[], core: ReadonlySet<number>): string {
  const ranges: [number, number][] = [];
  let open = false;
  for (const code of source) {
    if (core.has(code)) {
      open = false;
      continue;
    }
    const last = ranges.at(-1);
    if (open && last !== undefined && (code === last[1] + 1 || (isHangul(last[1]) && isHangul(code)))) last[1] = code;
    else ranges.push([code, code]);
    open = true;
  }
  const hex = (code: number) => code.toString(16).toUpperCase();
  return ranges.map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`)).join(",");
}

const EXPORT: Record<Family, string> = { serif: "krSerifRest", sans: "krSansRest" };

export function restFontsSource(ranges: Readonly<Record<Face["name"], string>>): string {
  const calls = FACES.map(
    ({ name, family, weight }) => `
export const ${EXPORT[family]}${weight} = localFont({
  src: "../../assets/fonts/core/${name}-rest.woff2",
  weight: "${weight}",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "${EXPORT[family]}" },
    {
      prop: "unicode-range",
      value:
        "${ranges[name]}",
    },
  ],
});
`,
  );
  return `/**
 * 핵심 벌(\`fonts.ts\`)에 없는 글자를 그리는 나머지 벌이다. \`fonts:core\` 가 만드는 파일이라 손으로 고치지 않는다.
 *
 * 굵기마다 담긴 글자가 달라 \`unicode-range\` 도 다르다. 그래서 굵기마다 따로 부르고 글꼴 이름만 하나로 맞춘다.
 * 범위가 있어서 브라우저는 그 글자가 화면에 나올 때만 이 벌을 받는다. 캔버스가 부르는 \`document.fonts.load\` 도 같다.
 */
import localFont from "next/font/local";
${calls.join("")}`;
}

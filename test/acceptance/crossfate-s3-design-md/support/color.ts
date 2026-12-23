/** 시험이 스스로 재는 WCAG 대비다. 구현의 계산을 쓰지 않는다. */

export type Rgb = readonly [number, number, number];

export function hexToRgb(hex: string): Rgb | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (m === null) return null;
  return [parseInt(m[1] ?? "", 16), parseInt(m[2] ?? "", 16), parseInt(m[3] ?? "", 16)];
}

function luminance([r, g, b]: Rgb): number {
  const lin = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function ratioOf(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** 읽을 수 없는 색이면 0 을 돌려줘 하한 비교가 실패하게 한다. */
export function expectedRatio(fg: string, bg: string): number {
  const [a, b] = [hexToRgb(fg), hexToRgb(bg)];
  return a === null || b === null ? 0 : ratioOf(a, b);
}

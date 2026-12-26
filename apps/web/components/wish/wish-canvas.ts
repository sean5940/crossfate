/** 소원지 화면의 종이를 캔버스에 그린다. 소원줄과 같은 붓을 써서 같은 종이로 보인다. */
import { drawPaperGlow, drawRope, drawStrawTail, drawWishKnot, drawWishPaper, drawWishTails } from "@/lib/bell/wish-paint";
import type { KrColorToken } from "@/lib/design/kr-tokens";

/** 화면 끝까지 걸치는 줄의 폭이다. 본문이 가장 넓을 때보다 넓어 창 크기를 재지 않아도 된다. */
export const ROPE_WIDTH = 960;
/** 새끼줄 가운데의 높이다. 종이의 매듭도 이 높이에서 시작한다. */
export const ROPE_Y = 24;

export interface PaperSize {
  /** 펼친 종이의 폭 */
  width: number;
  length: number;
  /** 매듭의 폭. 접은 종이의 폭은 이 값의 0.62배라 펼친 폭의 셋째 토막과 같게 둔다. */
  knot: number;
  rope: number;
}
/** 종이 둘레에 남기는 자리다. 자락이 조금 비스듬해 폭보다 살짝 나간다. */
export const PAPER_MARGIN = 10;

export function paperSize(width: number, length: number, rope: number): PaperSize {
  return { width, length, knot: width / 3 / 0.62, rope };
}

/** 폭과 높이에 맞춰 캔버스를 비우고 그린다. 캔버스를 못 쓰는 브라우저면 아무것도 하지 않는다. */
export function paint(canvas: HTMLCanvasElement | null, width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): void {
  const g = canvas?.getContext("2d");
  if (!canvas || !g) return;
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  g.scale(scale, scale);
  draw(g);
}

/** 새끼줄과 종이 뒤의 빛이다. `centers` 는 줄 가운데에서 종이까지의 거리다. 비어 있으면 줄만 그린다. */
export function paintRope(canvas: HTMLCanvasElement | null, height: number, rope: number, centers: readonly number[], glow: { width: number; length: number }): void {
  paint(canvas, ROPE_WIDTH, height, (g) => {
    const middle = ROPE_WIDTH / 2;
    const outermost = Math.max(...centers.map(Math.abs)) + glow.width / 2;
    for (const [x, seed] of centers.length === 0 ? [] : ([[-1, 1], [1, 2]] as const)) {
      drawStrawTail(g, middle + x * (outermost + 26), ROPE_Y + rope * 0.26, rope * 3.4, seed);
    }
    drawRope(g, { from: -rope, to: ROPE_WIDTH + rope, at: (x) => ROPE_Y - 5 * ((x - middle) / 300) ** 2, thick: rope, seed: 9 });
    for (const x of centers) {
      g.save();
      g.translate(middle + x, ROPE_Y);
      drawPaperGlow(g, glow.width, glow.length, 0.7);
      g.restore();
    }
  });
}

export const PANELS = ["left", "center", "right"] as const;
export type Panel = (typeof PANELS)[number];

/** 세 토막의 왼쪽 끝과 폭이다. 바깥 두 토막은 둘레의 자리까지 갖는다. */
export function panelBox({ width }: PaperSize, panel: Panel): { left: number; width: number } {
  const third = width / 3;
  if (panel === "center") return { left: PAPER_MARGIN + third, width: third };
  return { left: panel === "left" ? 0 : PAPER_MARGIN + third * 2, width: third + PAPER_MARGIN };
}

/** 펼친 종이를 접은 자리에서 자른 한 토막이다. `back` 이면 종이의 뒷면이라 좌우를 뒤집는다. */
export function paintPanel(canvas: HTMLCanvasElement | null, size: PaperSize, panel: Panel, token: KrColorToken, seed: number, back = false): void {
  const box = panelBox(size, panel), height = paperHeight(size);
  paint(canvas, box.width, height, (g) => {
    if (back) {
      g.translate(box.width, 0);
      g.scale(-1, 1);
    }
    g.translate(PAPER_MARGIN + size.width / 2 - box.left, ROPE_Y);
    drawWishTails(g, { width: size.knot, length: size.length, rope: size.rope, token, folded: false, seed, strip: size.width / size.knot, lean: 1, single: true });
  });
}

/** 접힌 종이다. */
export function paintFolded(canvas: HTMLCanvasElement | null, size: PaperSize, token: KrColorToken, seed: number): void {
  paint(canvas, size.width + PAPER_MARGIN * 2, paperHeight(size), (g) => {
    g.translate(PAPER_MARGIN + size.width / 2, ROPE_Y);
    drawWishTails(g, { width: size.knot, length: size.length, rope: size.rope, token, folded: true, seed, lean: 1 });
  });
}

/** 접었든 폈든 그대로 있는 고리와 매듭이다. */
export function paintKnot(canvas: HTMLCanvasElement | null, size: PaperSize, token: KrColorToken, seed: number): void {
  paint(canvas, size.width + PAPER_MARGIN * 2, paperHeight(size), (g) => {
    g.translate(PAPER_MARGIN + size.width / 2, ROPE_Y);
    drawWishKnot(g, { width: size.knot, rope: size.rope, token, seed, lean: 1 });
  });
}

/** 매듭이 줄에서 내려온 만큼을 더한 종이 한 장의 높이다. */
export function paperHeight({ length, knot, rope }: PaperSize): number {
  return Math.ceil(ROPE_Y + rope * 0.55 + knot * 0.16 + length + 4);
}

const pictures = new Map<string, string>();

/** 줄에 여러 장 걸 종이의 그림 주소다. 빛깔과 접힘이 같으면 한 번만 그린다. */
export function paperPicture(size: PaperSize, token: KrColorToken, folded: boolean): string {
  const name = `${token}-${folded}-${size.width}`;
  const had = pictures.get(name);
  if (had !== undefined) return had;
  const canvas = document.createElement("canvas");
  paint(canvas, size.width + PAPER_MARGIN * 2, paperHeight(size), (g) => {
    g.translate(PAPER_MARGIN + size.width / 2, ROPE_Y);
    drawWishPaper(g, { width: size.knot, length: size.length, rope: size.rope, token, folded, seed: 3, strip: size.width / size.knot, lean: 1, single: true });
  });
  const picture = canvas.width === 0 ? "" : canvas.toDataURL("image/png");
  pictures.set(name, picture);
  return picture;
}

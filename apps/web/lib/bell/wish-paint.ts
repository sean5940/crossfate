/**
 * 새끼줄과 한지 소원지를 그리는 붓이다. 브라우저의 2D 캔버스에 그린다.
 * 화면의 소원줄, 저장하는 그림, 미리 굽는 공유 그림이 같은 붓을 쓴다. 색은 한국 판 토큰을 섞어 만든다.
 */
import { KR_TOKENS, type KrColorToken } from "@/lib/design/kr-tokens";

type Brush = CanvasRenderingContext2D;
type Rgb = readonly [number, number, number];

const INK = KR_TOKENS.dark;

function rgb(token: KrColorToken): Rgb {
  const value = Number.parseInt(INK[token].slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function css([r, g, b]: Rgb, alpha = 1): string {
  return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${alpha})`;
}

/** 같은 씨앗이면 같은 수가 나온다. 다시 그려도 종이 모양이 바뀌지 않는다. */
export function seeded(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state = (Math.imul(state ^ (state >>> 15), 2246822519) + 1013904223) >>> 0;
    return ((state ^ (state >>> 13)) >>> 0) / 2 ** 32;
  };
}

const DARK = rgb("kr-ottchil");
const STRAW = mix(rgb("kr-chija"), rgb("kr-mosi-muted"), 0.52);
const STRAW_LIGHT = mix(STRAW, rgb("kr-saemosi"), 0.45);
const STRAW_DARK = mix(STRAW, DARK, 0.62);

/** 볏짚으로 꼰 새끼줄이다. `at` 은 줄을 따라가는 점이고 `thick` 은 굵기다. */
export function drawRope(g: Brush, { from, to, at, thick, seed }: { from: number; to: number; at: (x: number) => number; thick: number; seed: number }): void {
  const random = seeded(seed);
  const pitch = thick * 0.62;
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // 줄 뒤에 깔리는 그늘
  g.beginPath();
  for (let x = from; x <= to; x += 6) g.lineTo(x, at(x) + thick * 0.12);
  g.strokeStyle = css(mix(STRAW, DARK, 0.8));
  g.lineWidth = thick * 0.92;
  g.stroke();
  for (let x = from; x < to; x += pitch) {
    const y = at(x), slope = Math.atan2(at(x + 1) - at(x - 1), 2);
    const tone = random() * 0.16 - 0.08;
    g.save();
    g.translate(x, y);
    g.rotate(slope);
    // 꼬인 가닥 하나: 왼쪽 위에서 오른쪽 아래로 감기는 통통한 S 꼴
    const half = thick * 0.56, reach = thick * 0.55;
    g.beginPath();
    g.moveTo(-reach, -half);
    g.bezierCurveTo(-reach * 0.1, -half * 1.18, reach * 0.35, -half * 0.35, reach * 0.5, half * 0.2);
    g.quadraticCurveTo(reach * 0.75, half * 0.9, reach * 1.35, half);
    g.bezierCurveTo(reach * 0.4, half * 1.2, -reach * 0.25, half * 0.55, -reach * 0.45, 0);
    g.quadraticCurveTo(-reach * 0.65, -half * 0.75, -reach, -half);
    const shade = g.createLinearGradient(0, -half, 0, half);
    shade.addColorStop(0, css(mix(STRAW_LIGHT, DARK, 0.1 - tone)));
    shade.addColorStop(0.42, css(mix(STRAW, DARK, 0.16 - tone)));
    shade.addColorStop(1, css(mix(STRAW_DARK, DARK, 0.12 - tone)));
    g.fillStyle = shade;
    g.fill();
    // 가닥 안의 짚 올
    for (let k = -1; k <= 1; k += 1) {
      g.beginPath();
      g.moveTo(-reach * 0.75 + k * thick * 0.09, -half * 0.86);
      g.bezierCurveTo(-reach * 0.05 + k * thick * 0.1, -half * 0.7, reach * 0.05 + k * thick * 0.1, half * 0.2, reach * 0.95 + k * thick * 0.08, half * 0.88);
      g.strokeStyle = random() > 0.45 ? css(STRAW_LIGHT, 0.34) : css(DARK, 0.3);
      g.lineWidth = thick * 0.045;
      g.stroke();
    }
    // 삐져나온 짚 올
    if (random() > 0.62) {
      const side = random() > 0.5 ? 1 : -1, long = thick * (0.45 + random() * 0.75);
      g.beginPath();
      g.moveTo(0, side * half * 0.8);
      g.quadraticCurveTo(long * 0.6, side * (half + long * 0.2), long * (1.1 + random() * 0.5), side * (half + long * 0.42));
      g.strokeStyle = css(mix(STRAW, DARK, 0.15), 0.75);
      g.lineWidth = thick * 0.05;
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

/** 줄 사이사이에 늘어뜨린 짚 몇 올이다. 빈 줄도 허전하지 않게 한다. */
export function drawStrawTail(g: Brush, x: number, y: number, long: number, seed: number): void {
  const random = seeded(seed);
  g.save();
  g.translate(x, y);
  g.lineCap = "round";
  const strands = long > 100 ? 18 : 6;
  for (let i = 0; i < strands; i += 1) {
    const u = (i / (strands - 1)) * 5 - 2.5;
    const spread = u * long * 0.05 + (random() - 0.5) * long * 0.08, end = long * (0.68 + random() * 0.34);
    g.beginPath();
    g.moveTo(u * Math.max(0.7, long * 0.01), 0);
    g.bezierCurveTo(spread * 0.2, end * 0.35, spread * 0.8, end * 0.6, spread * 1.5, end);
    g.strokeStyle = css(mix(random() > 0.5 ? STRAW_LIGHT : STRAW, DARK, 0.34 + random() * 0.2), 0.9);
    g.lineWidth = Math.min(long * 0.028, 2.6);
    g.stroke();
  }
  g.restore();
}

interface Sheet {
  width: number;
  length: number;
  token: KrColorToken;
  seed: number;
}

/** 이보다 넓은 종이는 글을 얹는 큰 그림이다. 한지 올과 찢은 끝을 가늘고 촘촘하게 그린다. */
const LARGE = 120;

/** 한지 결이다. 길고 가는 닥나무 올이 뒤섞여 있다. 종이 안쪽만 그리도록 먼저 오려 둔다. */
function drawFibers(g: Brush, width: number, length: number, random: () => number): void {
  const large = width > LARGE;
  // 화면에 거는 큰 종이는 저장하는 그림의 3분의 1 크기다. 올도 그만큼 가늘어야 한지로 보인다.
  const fine = width < 156 ? 0.42 : 1;
  g.lineCap = "round";
  for (let i = 0; i < (large ? 420 : 18); i += 1) {
    const x = (random() - 0.5) * width, y = length * (0.08 + random() * 0.95), turn = random() * Math.PI;
    const long = width * (large ? 0.03 + random() ** 2 * 0.2 : 0.12 + random() * 0.4), bend = (random() - 0.5) * long * 0.5;
    const dx = Math.cos(turn) * long, dy = Math.sin(turn) * long;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dx * 0.5 + bend, y + dy * 0.5, x + dx, y + dy);
    g.strokeStyle = random() > 0.42 ? css(rgb("kr-saemosi"), 0.28) : css(rgb("kr-ink-muted"), 0.13);
    g.lineWidth = large ? (0.8 + random() * 1.3) * fine : width * (0.01 + random() * 0.014);
    g.stroke();
  }
}

/** 매듭에서 늘어진 종이띠 한 자락이다. 매듭 쪽만 조금 접혀 있고 곧게 떨어진다. */
function drawTail(g: Brush, { width, length, token, seed, neck }: Sheet & { neck: number }, dim: number): void {
  const random = seeded(seed);
  const paper = mix(rgb(token), DARK, dim), half = width / 2;
  const flare = neck * 1.5;
  // 폭이 넓은 종이는 아랫자락을 덜 기울인다. 기울면 글이 종이 밖으로 나간다.
  const tilt = (random() - 0.5) * Math.min(width, length * 0.4) * 0.34, wave = (random() - 0.5) * width * 0.16;
  // 찢은 끝의 들쭉날쭉함은 먼저 정한다. 같은 윤곽을 두 번 그려도 모양이 같다.
  const cuts = width > LARGE ? 64 : 7;
  const teeth = Array.from({ length: cuts - 1 }, () => (random() - 0.5) * width * (width > LARGE ? 0.014 : 0.05));
  const outline = () => {
    g.beginPath();
    g.moveTo(-neck, 0);
    g.lineTo(-half, flare);
    g.bezierCurveTo(-half + wave, length * 0.5, -half - wave, length * 0.78, -half + wave * 0.4, length + tilt);
    teeth.forEach((tooth, i) => g.lineTo(-half + (width * (i + 1)) / cuts, length + tilt - (tilt * 2 * (i + 1)) / cuts + tooth));
    g.lineTo(half + wave * 0.4, length - tilt);
    g.bezierCurveTo(half - wave, length * 0.78, half + wave, length * 0.5, half, flare);
    g.lineTo(neck, 0);
    g.closePath();
  };
  g.save();
  outline();
  const across = g.createLinearGradient(-half, 0, half, length * 0.25);
  across.addColorStop(0, css(mix(paper, rgb("kr-saemosi"), 0.22)));
  across.addColorStop(0.45, css(paper));
  across.addColorStop(1, css(mix(paper, DARK, 0.09)));
  g.fillStyle = across;
  g.fill();
  g.clip();
  // 매듭 바로 밑의 그늘과 아래로 비치는 빛
  const down = g.createLinearGradient(0, 0, 0, length);
  down.addColorStop(0, css(DARK, 0.46));
  down.addColorStop(0.16, css(DARK, 0.1));
  down.addColorStop(0.45, css(DARK, 0));
  down.addColorStop(1, css(rgb("kr-saemosi"), 0.2));
  g.fillStyle = down;
  g.fillRect(-width, 0, width * 2, length * 1.2);
  // 매듭에서 꺾여 나온 접힌 자국 둘. 종이가 천처럼 보이지 않게 곧은 면으로 접는다.
  for (const [u, end, tone] of [
    [-0.5, 1.5 + random(), css(rgb("kr-saemosi"), 0.32)],
    [0.42, 1.2 + random(), css(DARK, 0.16)],
  ] as const) {
    g.beginPath();
    g.moveTo(u * neck * 0.4, 0);
    g.lineTo(u * half * 1.3, flare * end);
    g.lineTo(u * neck * 1.5, 0);
    g.closePath();
    g.fillStyle = tone;
    g.fill();
  }
  // 적은 뒤 반으로 접었던 자국
  const crease = g.createLinearGradient(0, 0, half, 0);
  crease.addColorStop(0, css(DARK, 0.13));
  crease.addColorStop(1, css(DARK, 0.03));
  g.fillStyle = crease;
  g.fillRect(0, 0, half * 1.2, length * 1.2);
  const ridge = Math.min(width * 0.03, 3);
  g.fillStyle = css(rgb("kr-saemosi"), 0.3);
  g.fillRect(-ridge, 0, ridge, length * 1.2);
  drawFibers(g, width, length, random);
  g.restore();
  // 빛을 받은 왼쪽 모서리
  g.save();
  outline();
  g.strokeStyle = css(rgb("kr-saemosi"), 0.22);
  g.lineWidth = Math.min(width * 0.028, 2);
  g.stroke();
  g.restore();
}

/** 접은 종이다. 길게 접어 가운데를 한 번 더 여민다. 무엇이 적혔는지 보이지 않는다. */
function drawFolded(g: Brush, { width, length, token, seed }: Sheet): void {
  const random = seeded(seed);
  const paper = mix(rgb(token), DARK, 0.1);
  const w = width * 0.62, half = w / 2, long = length * 0.86;
  g.save();
  g.beginPath();
  g.moveTo(-half * 0.5, 0);
  g.quadraticCurveTo(-half, width * 0.25, -half, width * 0.5);
  g.lineTo(-half, long - half * 0.7);
  g.lineTo(half * 0.15, long + half * 0.35);
  g.lineTo(half, long - half * 0.55);
  g.lineTo(half, width * 0.5);
  g.quadraticCurveTo(half, width * 0.25, half * 0.5, 0);
  g.closePath();
  const across = g.createLinearGradient(-half, 0, half, 0);
  across.addColorStop(0, css(mix(paper, rgb("kr-saemosi"), 0.2)));
  across.addColorStop(0.36, css(paper));
  across.addColorStop(0.38, css(mix(paper, DARK, 0.22)));
  across.addColorStop(1, css(mix(paper, DARK, 0.1)));
  g.fillStyle = across;
  g.fill();
  g.clip();
  const down = g.createLinearGradient(0, 0, 0, long);
  down.addColorStop(0, css(DARK, 0.5));
  down.addColorStop(0.22, css(DARK, 0.08));
  down.addColorStop(1, css(DARK, 0));
  g.fillStyle = down;
  g.fillRect(-w, 0, w * 2, long * 1.1);
  drawFibers(g, w, long, random);
  g.restore();
  // 여민 띠
  g.save();
  g.translate(0, long * 0.55);
  g.rotate(-0.5);
  const band = width * 0.27, reach = half * 1.32;
  g.beginPath();
  g.moveTo(-reach, -band / 2);
  g.lineTo(reach, -band / 2);
  g.lineTo(reach * 0.94, band / 2);
  g.lineTo(-reach * 0.94, band / 2);
  g.closePath();
  g.shadowColor = css(DARK, 0.55);
  g.shadowBlur = width * 0.12;
  g.shadowOffsetY = width * 0.05;
  const lit = g.createLinearGradient(0, -band / 2, 0, band / 2);
  lit.addColorStop(0, css(mix(paper, rgb("kr-saemosi"), 0.3)));
  lit.addColorStop(1, css(mix(paper, DARK, 0.16)));
  g.fillStyle = lit;
  g.fill();
  g.restore();
}

/** 새끼줄을 감아 넘긴 고리다. 원점이 새끼줄의 가운데이고 `drop` 은 매듭까지의 거리다. */
function drawLoop(g: Brush, width: number, rope: number, drop: number, token: KrColorToken): void {
  const paper = mix(rgb(token), DARK, 0.1), top = rope * 0.7, half = width * 0.23;
  g.save();
  g.shadowColor = css(DARK, 0.6);
  g.shadowBlur = width * 0.14;
  g.beginPath();
  g.moveTo(-half * 1.12, -top * 0.72);
  g.quadraticCurveTo(-half * 0.9, -top * 1.04, 0, -top);
  g.quadraticCurveTo(half * 0.9, -top * 1.04, half * 1.12, -top * 0.72);
  g.lineTo(half * 0.8, drop);
  g.lineTo(-half * 0.8, drop);
  g.closePath();
  const round = g.createLinearGradient(0, -top, 0, drop);
  round.addColorStop(0, css(mix(paper, DARK, 0.12)));
  round.addColorStop(0.28, css(mix(paper, rgb("kr-saemosi"), 0.4)));
  round.addColorStop(0.62, css(paper));
  round.addColorStop(1, css(mix(paper, DARK, 0.45)));
  g.fillStyle = round;
  g.fill();
  g.restore();
}

/** 고리 아래에서 한 번 옭아맨 매듭이다. 납작한 종이띠가 비스듬히 넘어간다. */
function drawKnot(g: Brush, width: number, token: KrColorToken, side: number): void {
  const paper = mix(rgb(token), DARK, 0.05), reach = width * 0.35, tall = width * 0.17;
  g.save();
  g.scale(side, 1);
  g.rotate(-0.3);
  g.shadowColor = css(DARK, 0.65);
  g.shadowBlur = width * 0.16;
  g.shadowOffsetY = width * 0.06;
  g.beginPath();
  g.moveTo(-reach, -tall * 0.62);
  g.lineTo(-reach * 0.2, -tall * 1.08);
  g.lineTo(reach * 0.92, -tall * 0.9);
  g.lineTo(reach, tall * 0.5);
  g.lineTo(reach * 0.25, tall * 1.1);
  g.lineTo(-reach * 0.9, tall * 0.86);
  g.closePath();
  const lit = g.createLinearGradient(0, -tall, 0, tall);
  lit.addColorStop(0, css(mix(paper, rgb("kr-saemosi"), 0.45)));
  lit.addColorStop(0.55, css(paper));
  lit.addColorStop(1, css(mix(paper, DARK, 0.26)));
  g.fillStyle = lit;
  g.fill();
  g.shadowColor = "transparent";
  g.beginPath();
  g.moveTo(-reach * 0.92, tall * 0.1);
  g.lineTo(reach * 0.95, -tall * 0.3);
  g.lineTo(reach * 0.95, -tall * 0.16);
  g.closePath();
  g.fillStyle = css(DARK, 0.24);
  g.fill();
  g.restore();
}

interface WishPaperLook extends Sheet {
  rope: number;
  folded: boolean;
  /** 늘어진 자락의 폭이 `width` 의 몇 배인지다. 글을 얹는 큰 그림에서만 넓힌다. */
  strip?: number;
  /** 뒷자락이 비어져 나오는 쪽이다(1 은 왼쪽, -1 은 오른쪽). 없으면 씨앗이 정한다. */
  lean?: 1 | -1;
  /** 뒷자락을 그리지 않는다. 접혔다 펴지는 종이처럼 앞자락을 잘라 쓸 때다. */
  single?: boolean;
}

const dropOf = ({ width, rope }: Pick<WishPaperLook, "width" | "rope">) => rope * 0.55 + width * 0.16;
const sideOf = ({ seed, lean }: Pick<WishPaperLook, "seed" | "lean">) => lean ?? (seeded(seed + 77)() > 0.5 ? 1 : -1);

/**
 * 소원지 한 장이다. 원점은 새끼줄의 가운데다. 접은 종이는 글이 보이지 않는 소원에 쓴다.
 * 자락을 먼저 그리고 그 위에 고리와 매듭을 얹는다.
 */
export function drawWishPaper(g: Brush, look: WishPaperLook): void {
  drawWishTails(g, look);
  drawWishKnot(g, look);
}

/** 매듭 아래로 늘어진 자락만 그린다. */
export function drawWishTails(g: Brush, look: WishPaperLook): void {
  const { width, length, token, folded, seed, strip = 0.68, lean, single = false } = look;
  const random = seeded(seed + 77);
  if (lean === undefined) random();
  const side = sideOf(look), neck = width * 0.27;
  g.save();
  g.translate(0, dropOf(look));
  if (folded) drawFolded(g, { width, length: length * 0.94, token, seed });
  else {
    const turn = 0.17 + random() * 0.08, long = 0.68 + random() * 0.14;
    if (!single) {
      g.save();
      g.rotate(side * turn);
      drawTail(g, { width: width * strip * 0.94, length: length * long, token, seed: seed + 11, neck: neck * 0.9 }, 0.3);
      g.restore();
    }
    g.save();
    g.rotate(-side * (0.05 + random() * 0.05) * (strip > 1 ? 0 : 1));
    drawTail(g, { width: width * strip, length: length * (0.88 + random() * 0.1), token, seed, neck }, 0);
    g.restore();
  }
  g.restore();
}

/** 새끼줄을 감은 고리와 그 아래 매듭만 그린다. */
export function drawWishKnot(g: Brush, look: Pick<WishPaperLook, "width" | "rope" | "token" | "seed" | "lean">): void {
  const { width, rope, token } = look;
  const drop = dropOf(look);
  drawLoop(g, width, rope, drop, token);
  g.save();
  g.translate(0, drop);
  drawKnot(g, width, token, sideOf(look));
  g.restore();
}

/** 종이가 밝아질 때 뒤에 번지는 빛이다. */
export function drawPaperGlow(g: Brush, width: number, length: number, strength: number): void {
  const reach = length * 0.95;
  g.save();
  g.translate(0, length * 0.55);
  g.scale(0.72, 1);
  const light = g.createRadialGradient(0, 0, width * 0.2, 0, 0, reach);
  light.addColorStop(0, css(rgb("kr-jagae"), 0.55 * strength));
  light.addColorStop(0.5, css(rgb("kr-jagae-teal"), 0.2 * strength));
  light.addColorStop(1, css(rgb("kr-jagae-teal"), 0));
  g.fillStyle = light;
  g.fillRect(-reach, -reach, reach * 2, reach * 2);
  g.restore();
}

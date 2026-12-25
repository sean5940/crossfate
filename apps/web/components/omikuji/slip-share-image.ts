/**
 * 열 등급 판 저장 이미지(1080x1350)를 캔버스에 그린다. 결과 화면과 같은 밝은 판 조각보다.
 *
 * 받은 그림만으로도 어디서 뽑는지 알 수 있게 맨 아래 줄에 뽑기 주소를 쓴다. 토큰·뽑기 ID·공유 ID·날짜는 그리지 않는다.
 * 색은 한국 판 토큰에서만 읽는다. 이미지는 화면 밝기와 상관없이 늘 밝은 판이다.
 */
import { KR_TOKENS, type KrColorToken } from "@/lib/design/kr-tokens";
import type { OmikujiLocale } from "@/server/omikuji/paths";

import { gradeNameLines } from "./grade-name-lines";

const COLOR = KR_TOKENS.light;
const SEAM = 4;
const FIGURE = 540;
const PAD = 72;

export interface SlipShareImage {
  gradeName: string;
  gradeHanja: string;
  heading: string;
  poem: readonly [string, string, string];
  itemLabel: string;
  itemLine: string;
  address: string;
  brand: string;
  /** 줄을 나눌 때 보는 글의 언어다. */
  locale: OmikujiLocale;
}

/** 루트 레이아웃이 단 글꼴 변수에서 실제 family 를 읽는다. next/font 가 이름을 빌드마다 만들어 상수로 적을 수 없다. */
function familyOf(doc: Document, variable: string, fallback: string): string {
  const root = doc.documentElement;
  const value = doc.defaultView?.getComputedStyle(root).getPropertyValue(variable).trim() ?? "";
  return value === "" ? fallback : value;
}

/** 앞 글자에서 떨어져 줄 머리에 오면 안 되는 부호(태국어 반복 부호까지)와, 줄 끝에 홀로 남으면 안 되는 여는 부호다. */
const CLOSING = /^[\u3001\u3002\u30fb\u30fc\uff01\uff0c\uff1a\uff1b\uff1f\u300d\u300f\uff09\u2026\u0e46,.!?:;)"'\u201d\u2019]+$/u;
const OPENING = /^[\u300c\u300e\uff08("\u201c\u2018]+$/u;
const HIRAGANA = /^\p{Script=Hiragana}+$/u;
/** 쉼표나 마침표로 끝난 조각이다. 그 뒤는 끊기 좋은 자리다. */
const SENTENCE_BREAK = /[\u3001\u3002]$/u;

/**
 * 줄을 끊어도 되는 조각으로 나눈다. 조각을 이으면 원래 글이 된다.
 * 한국어·영어·베트남어는 띄어쓰기에서, 낱말 사이를 띄지 않는 언어는 `Intl.Segmenter` 가 찾은 낱말에서 끊는다. 부호는 이웃한 낱말에 붙인다.
 * 일본어의 조사와 말끝은 히라가나로만 된 조각이라 앞말에 붙여 문절 가까이에서 끊는다.
 */
export function lineBreakUnits(text: string, locale: OmikujiLocale): string[] {
  if (locale === "ko" || locale === "en" || locale === "vi" || typeof Intl.Segmenter !== "function") return text.match(/\S+\s*/g) ?? [];
  const units: string[] = [];
  const joinsPrevious = (segment: string): boolean =>
    CLOSING.test(segment) || segment.trim() === "" || (locale === "ja" && HIRAGANA.test(segment) && !SENTENCE_BREAK.test(units.at(-1) ?? ""));
  let opening = "";
  for (const { segment } of new Intl.Segmenter(locale, { granularity: "word" }).segment(text)) {
    if (OPENING.test(segment)) opening += segment;
    else if (units.length > 0 && opening === "" && joinsPrevious(segment)) units[units.length - 1] += segment;
    else {
      units.push(opening + segment);
      opening = "";
    }
  }
  if (opening !== "") units.push(opening);
  return units;
}

/** 조각 단위로 줄을 나눈다. 한 조각이 칸보다 길 때만 글자에서 끊는다. `max` 줄을 넘으면 말줄임표를 붙인다. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number, max: number, locale: OmikujiLocale): string[] {
  const fits = (candidate: string) => ctx.measureText(candidate.trimEnd()).width <= width;
  const lines: string[] = [];
  let line = "";
  const flush = () => {
    if (line.trimEnd() !== "") lines.push(line.trimEnd());
    line = "";
  };
  for (const unit of lineBreakUnits(text, locale)) {
    if (fits(line + unit)) {
      line += unit;
      continue;
    }
    flush();
    for (const char of unit) {
      if (line !== "" && !fits(line + char)) flush();
      line += char;
    }
  }
  flush();
  return lines.length <= max ? lines : [...lines.slice(0, max - 1), `${lines[max - 1] ?? ""}…`];
}

/**
 * 등급 이름을 그린다. 한자 낙관이 있는 한국어 이름은 한 줄이다.
 * 낙관이 없는 다른 언어 이름은 `gradeNameLines` 가 나눈 줄을 칸 가운데에 두고 긴 낱말이 칸에 들게 글자를 줄인다.
 */
function drawGradeName(ctx: CanvasRenderingContext2D, slip: SlipShareImage, serif: string, centerX: number, width: number, bottom: number): void {
  ctx.fillStyle = COLOR["kr-ottchil"];
  if (slip.gradeHanja !== "") {
    ctx.font = `700 ${slip.gradeName.length > 2 ? 124 : 148}px ${serif}`;
    ctx.fillText(slip.gradeName, centerX, 246, width);
    return;
  }
  const words = gradeNameLines(slip.gradeName, slip.locale);
  const largest = words.length === 1 ? 148 : 100;
  ctx.font = `700 ${largest}px ${serif}`;
  const widest = Math.max(...words.map((word) => ctx.measureText(word).width));
  const size = Math.min(largest, Math.floor((largest * width) / Math.max(widest, 1)));
  ctx.font = `700 ${size}px ${serif}`;
  const middle = (116 + SEAM + bottom) / 2;
  words.forEach((word, index) => ctx.fillText(word, centerX, middle + (index - (words.length - 1) / 2) * size * 1.2, width));
}

export async function loadSlipFonts(slip: SlipShareImage, doc: Document): Promise<{ serif: string; sans: string }> {
  const serif = familyOf(doc, "--kr-font-serif", "serif");
  const sans = familyOf(doc, "--kr-font-sans", "sans-serif");
  // 화면에 안 쓰인 굵기는 브라우저가 스스로 받지 않는다. 못 받으면 기기 글꼴로 그린다.
  await Promise.allSettled([
    doc.fonts.load(`700 120px ${serif}`, slip.gradeName + slip.brand),
    doc.fonts.load(`400 46px ${serif}`, slip.poem.join("")),
    doc.fonts.load(`700 36px ${sans}`, slip.itemLabel + slip.heading),
    doc.fonts.load(`500 36px ${sans}`, slip.itemLine + slip.address),
  ]);
  return { serif, sans };
}

export function drawSlipShareImage(
  ctx: CanvasRenderingContext2D,
  slip: SlipShareImage,
  figure: HTMLImageElement | null,
  fonts: { serif: string; sans: string },
  size: { width: number; height: number },
): void {
  const { width, height } = size;
  const patch = (tone: KrColorToken, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = COLOR[tone];
    ctx.fillRect(x, y, w, h);
  };
  const text = (value: string, x: number, y: number, font: string, tone: KrColorToken = "kr-ottchil", maxWidth?: number) => {
    ctx.fillStyle = COLOR[tone];
    ctx.font = font;
    ctx.fillText(value, x, y, maxWidth);
  };

  patch("kr-seam-day", 0, 0, width, height);
  ctx.textBaseline = "middle";

  // 등급 그림과 등급 이름
  const rightX = FIGURE + SEAM;
  const rightW = width - rightX;
  const rightCenter = rightX + rightW / 2;
  patch("kr-chija", 0, 0, FIGURE, FIGURE);
  if (figure !== null) ctx.drawImage(figure, 0, 0, FIGURE, FIGURE);
  patch("kr-yeonjjok", rightX, 0, rightW, 116);
  patch("kr-saemosi", rightX, 116 + SEAM, rightW, FIGURE - 116 - SEAM);
  ctx.textAlign = "center";
  text(slip.heading, rightCenter, 60, `700 36px ${fonts.sans}`, "kr-jjok", rightW - 48);
  drawGradeName(ctx, slip, fonts.serif, rightCenter, rightW - 48, FIGURE);
  const hanja = [...slip.gradeHanja];
  if (hanja.length > 0) {
    const sealW = 40 + hanja.length * 72;
    ctx.strokeStyle = COLOR["kr-hongwha"];
    ctx.lineWidth = 5;
    ctx.strokeRect(rightCenter - sealW / 2, 380, sealW, 104);
    text(slip.gradeHanja, rightCenter, 434, `700 66px ${fonts.serif}`, "kr-hongwha", sealW - 24);
  }

  // 시조 세 줄
  const poemY = FIGURE + SEAM;
  patch("kr-saemosi", 0, poemY, width, 370);
  slip.poem.forEach((line, index) => {
    text(line, width / 2, poemY + 97 + index * 88, `400 48px ${fonts.serif}`, "kr-ottchil", width - PAD * 2);
  });

  // 첫 항목 한 줄
  const itemY = poemY + 370 + SEAM;
  const footerY = height - 116;
  const itemH = footerY - SEAM - itemY;
  patch("kr-yeonssuk", 0, itemY, 250, itemH);
  patch("kr-yeonchija", 250 + SEAM, itemY, width - 250 - SEAM, itemH);
  text(slip.itemLabel, 125, itemY + itemH / 2, `700 40px ${fonts.sans}`, "kr-ottchil", 210);
  ctx.textAlign = "left";
  const itemFont = `500 38px ${fonts.sans}`;
  ctx.font = itemFont;
  const lines = wrapText(ctx, slip.itemLine, width - 250 - SEAM - 100, 4, slip.locale);
  lines.forEach((line, index) => {
    text(line, 250 + SEAM + 50, itemY + itemH / 2 + (index - (lines.length - 1) / 2) * 58, itemFont);
  });

  // 뽑는 곳과 서비스 이름
  const brandW = 280;
  patch("kr-changho", 0, footerY, width - brandW - SEAM, 116);
  patch("kr-hongwha", width - brandW, footerY, brandW, 116);
  text(slip.address, PAD, footerY + 60, `500 36px ${fonts.sans}`);
  ctx.textAlign = "center";
  // 글자 수가 많은 이름은 칸 양쪽에 24 씩 남게 줄인다.
  ctx.font = `700 42px ${fonts.serif}`;
  const brandSize = Math.min(42, Math.floor((42 * (brandW - 48)) / Math.max(ctx.measureText(slip.brand).width, 1)));
  text(slip.brand, width - brandW / 2, footerY + 60, `700 ${brandSize}px ${fonts.serif}`, "kr-saemosi", brandW - 48);
}

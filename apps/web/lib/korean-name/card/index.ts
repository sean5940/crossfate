/**
 * 이름 카드 한 장의 그림과 글자리다. 화면·저장한 그림·공유 그림이 모두 이 한 곳에서 나온다.
 *
 * 그림(`art`)은 글꼴이 필요 없는 SVG 글이고 로마자·뜻처럼 글꼴로 쓰는 글은 `texts` 에 자리만 적는다.
 * 저장할 때 `<img>` 로 읽은 SVG 는 화면의 글꼴을 쓰지 못해 둘을 나눴다.
 */
import type { Element } from "@crossfate/engines/korean-name";

import type { KrColorToken } from "@/lib/design/kr-tokens";

import type { CardShape } from "../shapes";

import { dojang } from "./dojang";
import { jogak } from "./jogak";
import { najeon } from "./najeon";

export { CARD } from "./paint";

export { CARD_SHAPES, type CardShape } from "../shapes";

export interface CardText {
  x: number;
  y: number;
  size: number;
  family: "serif" | "sans";
  weight: 400 | 500 | 700;
  color: KrColorToken;
  anchor: "start" | "middle";
  text: string;
}

export interface CardName {
  id: number;
  element: Element;
  /** 한글 두 자와 한자 두 자의 윤곽선이다. */
  hangul: readonly string[];
  hanja: readonly string[];
  /** 크게 쓰는 읽는 이름이다. 영어는 로마자, 일본어는 가나다. */
  reading: string;
  /** 그 아래 작은 글이다. 영어는 소리 나는 대로, 일본어는 로마자다. */
  sound: string;
  meaning: string;
}

export interface CardWords {
  invite: string;
  address: string;
}

export interface CardDrawing {
  art: string;
  texts: readonly CardText[];
}

const WIDE = /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/;

/** 글꼴을 재지 않고 어림한 폭이다. 서버와 브라우저가 같은 자리에서 줄을 바꾸게 한다. */
function widthOf(text: string, size: number): number {
  return [...text].reduce((sum, char) => sum + (WIDE.test(char) ? 1 : /[A-Z]/.test(char) ? 0.72 : /[ .,'ijltfr-]/.test(char) ? 0.35 : 0.58), 0) * size;
}

/** 일본어는 띄어쓰기가 없어 쉼표 뒤와 히라가나가 끝나는 자리에서만 나눈다. */
function piecesOf(text: string): string[] {
  // 뒤돌아보기 정규식은 오래된 아이폰에서 오류가 나 앞에서부터 떼어 낸다.
  const pieces = WIDE.test(text) ? text.match(/[^、\u3041-\u3096]*[\u3041-\u3096]*、?/g) : text.match(/[^ ]+ ?/g);
  return (pieces ?? [text]).filter((piece) => piece !== "");
}

/** 가장 적은 줄에 넣고 줄 길이를 고르게 맞춘다. */
export function wrap(text: string, size: number, room: number): string[] {
  const pieces = piecesOf(text);
  const pack = (limit: number): string[] => {
    const lines: string[] = [];
    for (const piece of pieces) {
      const last = lines.at(-1);
      if (last !== undefined && widthOf((last + piece).trimEnd(), size) <= limit) lines[lines.length - 1] = last + piece;
      else lines.push(piece);
    }
    return lines.map((one) => one.trimEnd());
  };
  const count = pack(room).length;
  for (let limit = room / 3; limit < room; limit += room / 40) if (pack(limit).length <= count) return pack(limit);
  return pack(room);
}

/** 폭에 들 때까지 글자를 줄인다. */
function fit(text: string, size: number, room: number): number {
  return Math.min(size, Math.floor((size * room) / widthOf(text, size)));
}

interface Block {
  x: number;
  y: number;
  room: number;
  anchor: CardText["anchor"];
  ink: KrColorToken;
  soft: KrColorToken;
  reading: number;
}

function nameTexts(name: CardName, { x, y, room, anchor, ink, soft, reading }: Block): CardText[] {
  const size = fit(name.reading, reading, room);
  const lines = wrap(name.meaning, 40, room);
  return [
    { x, y, size, family: "serif", weight: 700, color: ink, anchor, text: name.reading },
    { x, y: y + 56, size: 33, family: "sans", weight: 500, color: soft, anchor, text: name.sound },
    ...lines.map((text, i): CardText => ({ x, y: y + 128 + i * 52, size: 40, family: "serif", weight: 400, color: ink, anchor, text })),
  ];
}

function footTexts({ invite, address }: CardWords, x: number, y: number, anchor: CardText["anchor"], ink: KrColorToken, soft: KrColorToken): CardText[] {
  return [
    { x, y, size: 33, family: "sans", weight: 700, color: ink, anchor, text: invite },
    { x, y: y + 40, size: 26, family: "sans", weight: 500, color: soft, anchor, text: address },
  ];
}

export function drawCard(shape: CardShape, name: CardName, words: CardWords, id: string): CardDrawing {
  const { hangul, hanja, element, id: seed } = name;
  if (shape === "najeon") {
    return {
      art: najeon({ id, hangul, hanja, seed }),
      texts: [
        ...nameTexts(name, { x: 540, y: 890, room: 450, anchor: "middle", ink: "kr-mosi", soft: "kr-mosi-muted", reading: 84 }),
        ...footTexts(words, 540, 1190, "middle", "kr-mosi", "kr-mosi-muted"),
      ],
    };
  }
  if (shape === "dojang") {
    return {
      art: dojang({ hangul, hanja, seed }),
      texts: [
        ...nameTexts(name, { x: 126, y: 974, room: 820, anchor: "start", ink: "kr-ottchil", soft: "kr-ink-muted", reading: 96 }),
        ...footTexts(words, 126, 1218, "start", "kr-ottchil", "kr-ink-muted"),
      ],
    };
  }
  return {
    art: jogak({ id, element, hangul, hanja, seed }),
    texts: [
      ...nameTexts(name, { x: 76, y: 936, room: 590, anchor: "start", ink: "kr-ottchil", soft: "kr-ink-muted", reading: 104 }),
      ...footTexts(words, 76, 1284, "start", "kr-ottchil", "kr-ink-muted"),
    ],
  };
}

/**
 * 두 띠의 궁합을 저장하는 세로 그림(1080×1350)이다. 무엇을 어디에 놓는지는 `pairPicture` 가 목록으로 정하고 브라우저가 그 목록을 캔버스에 옮긴다.
 * 장면은 화면과 같은 실·인형 목록(`scene.ts`)을 읽어 화면과 그림이 어긋나지 않는다.
 */
import { balanced, widthOf } from "@/lib/newyear/card-scene";
import { KR_COLORS, type KrColorToken } from "@/lib/newyear/kr-tokens";
import { kitAssetOfBranch, kitImageSrc } from "@/server/newyear/kit-names";

import { SCENE_FLOOR, SCENE_HEIGHT, SCENE_WIDTH, sceneFigures, threadPaths, type SceneFigure, type ScenePath } from "./scene";

export const PICTURE_WIDTH = 1080;
export const PICTURE_HEIGHT = 1350;

/** 장면이 놓이는 자리다. 위아래 좌표는 `scene.ts` 의 값에 이 배율을 곱한다. */
export const PICTURE_SCENE = { x: 62, y: 260, scale: 956 / SCENE_WIDTH } as const;

export interface PictureText {
  text: string;
  x: number;
  /** 글자의 밑줄 자리다. */
  y: number;
  size: number;
  weight: 500 | 700;
  anchor: "start" | "middle";
}

export interface PairPicture {
  /** 바탕 조각이다. 앞의 것이 밑에 깔린다. */
  ground: readonly ScenePath[];
  /** 장면 좌표로 적은 바탕·인형·실이다. */
  floor: readonly ScenePath[];
  figures: readonly SceneFigure[];
  threads: readonly ScenePath[];
  texts: readonly PictureText[];
}

export interface PairPictureText {
  /** 「뱀띠와 원숭이띠」 */
  pair: string;
  verdict: string;
  /** 내가 보는 글과 상대가 보는 글의 이름과 제목이다. */
  eyes: readonly [{ label: string; title: string }, { label: string; title: string }];
  address: string;
}

const box = (x: number, y: number, width: number, height: number) => `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
/** 글자가 칸을 넘으면 넘지 않을 만큼만 줄인다. */
const fitted = (text: string, size: number, width: number) => Math.min(size, Math.floor(width / widthOf(text)));

const EYE_WIDTH = 410;
const EYE_LEADING = 60;

export function pairPicture(a: number, b: number, { pair, verdict, eyes, address }: PairPictureText): PairPicture {
  const middle = { x: PICTURE_WIDTH / 2, weight: 700, anchor: "middle" } as const;
  const eyeTexts = eyes.flatMap(({ label, title }, index): PictureText[] => {
    const x = index === 0 ? 110 : 560;
    const labelSize = fitted(label, 34, EYE_WIDTH);
    // 두 줄에 드는 가장 큰 글자를 고른다. 영어 제목은 길어 더 줄어든다.
    const size = [44, 40, 36, 32].find((one) => balanced(title, EYE_WIDTH / one).length <= 2) ?? 32;
    return [
      { text: label, x, y: 980, size: labelSize, weight: 500, anchor: "start" },
      ...balanced(title, EYE_WIDTH / size).map((text, row): PictureText => ({ text, x, y: 1048 + row * EYE_LEADING, size, weight: 700, anchor: "start" })),
    ];
  });
  return {
    ground: [
      { d: box(0, 0, PICTURE_WIDTH, PICTURE_HEIGHT), fill: "kr-mosi" },
      { d: box(0, 0, 180, PICTURE_HEIGHT), fill: "kr-yeonjjok" },
      { d: box(900, 0, 180, PICTURE_HEIGHT), fill: "kr-yeonssuk" },
      { d: box(60, 60, 960, 1230), fill: "kr-saemosi", stroke: "kr-seam-day", width: 4 },
      { d: "M110 905H970M540 940V1140", stroke: "kr-seam-day", width: 2 },
    ],
    floor: [
      { d: box(0, 0, SCENE_WIDTH, SCENE_HEIGHT), fill: "kr-yeonchija" },
      { d: box(0, SCENE_FLOOR, SCENE_WIDTH, SCENE_HEIGHT - SCENE_FLOOR), fill: "kr-chija" },
      { d: `M0 ${SCENE_FLOOR}H${SCENE_WIDTH}`, stroke: "kr-seam-day", width: 2 },
    ],
    figures: sceneFigures(a, b),
    threads: threadPaths(a, b),
    texts: [
      { ...middle, text: pair, y: 190, size: fitted(pair, 84, 860) },
      { ...middle, text: verdict, y: 860, size: fitted(verdict, 60, 860) },
      ...eyeTexts,
      { ...middle, text: address, y: 1250, size: 32, weight: 500 },
    ],
  };
}

const fontOf = ({ size, weight }: PictureText, family: string) => `${weight} ${size}px ${family}`;

function paint(g: CanvasRenderingContext2D, paths: readonly ScenePath[]) {
  const color = (token: KrColorToken) => KR_COLORS[token];
  for (const { d, fill, stroke, width, dash } of paths) {
    const path = new Path2D(d);
    if (fill !== undefined) {
      g.fillStyle = color(fill);
      g.fill(path);
    }
    if (stroke !== undefined) {
      g.strokeStyle = color(stroke);
      g.lineWidth = width ?? 1;
      g.setLineDash([...(dash ?? [])]);
      g.stroke(path);
    }
  }
}

/** 브라우저에서만 쓴다. 그림이나 글꼴을 받지 못하면 null 이다. */
export async function drawPairPicture({ ground, floor, figures, threads, texts }: PairPicture, fontFamily: string): Promise<Blob | null> {
  try {
    const dolls = figures.map(({ branch }) => {
      const doll = new Image();
      doll.src = kitImageSrc(kitAssetOfBranch(branch), 720);
      return doll;
    });
    await Promise.all([...dolls.map((doll) => doll.decode()), ...texts.map((item) => document.fonts.load(fontOf(item, fontFamily), item.text))]);
    const canvas = document.createElement("canvas");
    canvas.width = PICTURE_WIDTH;
    canvas.height = PICTURE_HEIGHT;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    paint(g, ground);
    g.save();
    g.translate(PICTURE_SCENE.x, PICTURE_SCENE.y);
    g.scale(PICTURE_SCENE.scale, PICTURE_SCENE.scale);
    g.beginPath();
    g.rect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    g.clip();
    g.lineCap = "round";
    g.lineJoin = "round";
    paint(g, floor);
    figures.forEach(({ x, y, size, turn }, index) => {
      const doll = dolls[index];
      if (doll === undefined) return;
      g.save();
      g.translate(turn ? x + size : x, y);
      if (turn) g.scale(-1, 1);
      g.drawImage(doll, 0, 0, size, size);
      g.restore();
    });
    paint(g, threads);
    g.restore();
    g.fillStyle = KR_COLORS["kr-ottchil"];
    for (const item of texts) {
      g.font = fontOf(item, fontFamily);
      g.textAlign = item.anchor === "middle" ? "center" : "left";
      g.fillText(item.text, item.x, item.y);
    }
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

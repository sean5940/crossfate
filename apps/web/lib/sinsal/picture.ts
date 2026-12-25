/** 든 패를 그림 한 장으로 모은다. 브라우저에서만 쓴다. 패 이름과 우리 주소 말고는 아무것도 적지 않는다. */
import { SINSAL_KINDS } from "@/content/sinsal/kinds";

import { CARD_ID, cardArtPath, type CardSlug } from "./cards";

const WIDTH = 1080;
const HEIGHT = 1350;
const SIDE = 70;
const GAP = 28;
const TOP = 220;
const BOTTOM = 1210;
/** 패 아래에 이름을 적는 높이다. */
const NAME = 62;

/** 패의 수마다 한 줄에 놓는 수다. */
export function columnsFor(count: number): number {
  if (count <= 3) return count;
  if (count === 4) return 2;
  return count <= 6 || count === 9 ? 3 : 4;
}

interface Slot {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 자리 안에서 패를 가장 크게 놓고 줄마다 가운데로 모은다. */
export function slotsFor(count: number): readonly Slot[] {
  const columns = columnsFor(count);
  const rows = Math.ceil(count / columns);
  const room = (BOTTOM - TOP - GAP * (rows - 1)) / rows;
  const width = Math.min((WIDTH - SIDE * 2 - GAP * (columns - 1)) / columns, ((room - NAME) * 3) / 4, 560);
  const height = (width * 4) / 3;
  const block = rows * (height + NAME) + GAP * (rows - 1);
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const left = (WIDTH - inRow * width - (inRow - 1) * GAP) / 2;
    return { x: left + (index % columns) * (width + GAP), y: TOP + (BOTTOM - TOP - block) / 2 + row * (height + NAME + GAP), width, height };
  });
}

const cssValue = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

async function cardImage(slug: CardSlug): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = cardArtPath(slug, 480);
  await image.decode();
  return image;
}

export async function drawHeldCards({ title, slugs, address }: { title: string; slugs: readonly CardSlug[]; address: string }): Promise<Blob | null> {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    const heading = document.querySelector("h1");
    const serif = heading ? getComputedStyle(heading).fontFamily : "serif";
    const sans = getComputedStyle(document.body).fontFamily;
    const names = slugs.map((slug) => SINSAL_KINDS[CARD_ID[slug]].name);
    const [images] = await Promise.all([Promise.all(slugs.map(cardImage)), document.fonts.load(`700 64px ${serif}`, title + names.join(""))]);

    g.fillStyle = cssValue("--kr-ottchil");
    g.fillRect(0, 0, WIDTH, HEIGHT);
    g.textAlign = "center";
    g.fillStyle = cssValue("--kr-mosi");
    g.font = `700 64px ${serif}`;
    g.fillText(title, WIDTH / 2, 150, WIDTH - SIDE * 2);
    slotsFor(slugs.length).forEach(({ x, y, width, height }, index) => {
      g.drawImage(images[index]!, x, y, width, height);
      g.font = `700 ${width < 260 ? 32 : 40}px ${serif}`;
      g.fillText(names[index]!, x + width / 2, y + height + 46, width);
    });
    g.fillStyle = cssValue("--kr-mosi-muted");
    g.font = `500 32px ${sans}`;
    g.fillText(address, WIDTH / 2, 1290, WIDTH - SIDE * 2);
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

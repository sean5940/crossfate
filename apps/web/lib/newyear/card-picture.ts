/** 연하장을 그림 파일로 만든다. 브라우저에서만 쓰고 글과 이름은 기기 밖으로 나가지 않는다. */
import { CARD_HEIGHT, CARD_WIDTH, isHangulLine, type CardItem, type CardLine } from "./card-scene";
import { KR_COLORS } from "./kr-tokens";

const fontOf = (size: number, weight: number, family: string) => `${weight} ${size}px ${family}`;

/** `hangulFamily` 를 주면 한국말 줄만 그 글꼴로 그린다. */
export async function drawCardPicture(scene: readonly CardItem[], dollSrc: string, fontFamily: string, hangulFamily = fontFamily): Promise<Blob | null> {
  const familyOf = (line: CardLine) => (isHangulLine(line) ? hangulFamily : fontFamily);
  try {
    const doll = new Image();
    doll.src = dollSrc;
    const words = scene.flatMap((item) => (item.kind === "text" ? [item] : []));
    await Promise.all([doll.decode(), ...words.map((line) => document.fonts.load(fontOf(line.size, line.weight, familyOf(line)), line.text))]);
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    for (const item of scene) {
      if (item.kind === "doll") {
        g.drawImage(doll, item.x, item.y, item.size, item.size);
      } else if (item.kind === "text") {
        g.font = fontOf(item.size, item.weight, familyOf(item));
        g.fillStyle = KR_COLORS[item.fill];
        g.textAlign = item.anchor === "middle" ? "center" : item.anchor;
        g.fillText(item.text, item.x, item.y);
      } else {
        const path = new Path2D(item.d);
        g.globalAlpha = item.alpha ?? 1;
        if (item.fill !== undefined) {
          g.fillStyle = KR_COLORS[item.fill];
          g.fill(path);
        }
        if (item.stroke !== undefined) {
          g.strokeStyle = KR_COLORS[item.stroke];
          g.lineWidth = item.width ?? 1;
          g.setLineDash([...(item.dash ?? [])]);
          g.stroke(path);
        }
        g.globalAlpha = 1;
      }
    }
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

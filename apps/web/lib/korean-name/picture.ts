/** 화면의 카드를 그림 파일 한 장으로 만든다. 브라우저에서만 쓴다. */
import { KR_TOKENS } from "@/lib/design/kr-tokens";

import { CARD, type CardDrawing } from "./card";

const FAMILY_VARIABLE = { serif: "--kr-font-serif", sans: "--kr-font-sans", hanja: "--kr-font-hanja" } as const;

/** `<img>` 로 읽은 SVG 는 화면의 글꼴을 쓰지 못한다. 그림만 SVG 로 얹고 글은 캔버스에 바로 쓴다. 글꼴 변수는 카드가 놓인 자리(`host`)에서 읽는다. 한자 글꼴은 이 화면들의 틀에만 걸려 있다. */
export async function drawCardPicture({ art, texts }: CardDrawing, host: Element): Promise<Blob | null> {
  try {
    const styles = getComputedStyle(host);
    const fontOf = ({ family, weight, size }: CardDrawing["texts"][number]): string => `${weight} ${size}px ${styles.getPropertyValue(FAMILY_VARIABLE[family]).trim()}`;
    // 한 번 못 받은 글꼴은 다시 불러도 계속 거절된다. 그때는 화면의 카드처럼 대체 글꼴로 그린다.
    await Promise.allSettled(texts.map((text) => document.fonts.load(fontOf(text), text.text)));

    const { width, height } = CARD;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${art}</svg>`;
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    g.drawImage(image, 0, 0, width, height);
    for (const text of texts) {
      g.font = fontOf(text);
      g.fillStyle = KR_TOKENS.light[text.color];
      g.textAlign = text.anchor === "middle" ? "center" : "left";
      g.fillText(text.text, text.x, text.y);
    }
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

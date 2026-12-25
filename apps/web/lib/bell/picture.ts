/** 다 찬 종을 그림 한 장으로 만든다. 브라우저에서만 쓴다. */
import { BELL_BOX, BELL_LAYERS } from "./art";

const WIDTH = 1080;
const HEIGHT = 1350;
/** 세상 좌표 1 의 픽셀 */
const UNIT = 275;
/** 종의 아래 끝은 여기서 46px 쯤 더 내려간다. 제목과 50px 쯤 띄운 자리다. */
const FLOOR_Y = 1090;

function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export async function drawBellPicture({ title, address, fontFamily }: { title: string; address: string; fontFamily: string }): Promise<Blob | null> {
  try {
    const bell = new Image();
    bell.src = BELL_LAYERS.shells[0];
    await bell.decode();
    // 화면에 한 번도 쓰지 않은 굵기는 글꼴 조각이 아직 없다.
    await Promise.all([document.fonts?.load(`700 54px ${fontFamily}`, title), document.fonts?.load(`500 32px ${fontFamily}`, address)]).catch(() => {});
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const g = canvas.getContext("2d");
    if (g === null) return null;
    g.fillStyle = cssColor("--kr-ottchil");
    g.fillRect(0, 0, WIDTH, HEIGHT);
    const halo = g.createRadialGradient(WIDTH / 2, 640, 80, WIDTH / 2, 640, 720);
    halo.addColorStop(0, cssColor("--kr-jagae-deep"));
    halo.addColorStop(1, "transparent");
    g.globalAlpha = 0.32;
    g.fillStyle = halo;
    g.fillRect(0, 0, WIDTH, HEIGHT);
    g.globalAlpha = 1;
    const [left, , right, top] = BELL_BOX;
    const width = (right - left) * UNIT;
    g.drawImage(bell, WIDTH / 2 + left * UNIT, FLOOR_Y - top * UNIT, width, (width * bell.naturalHeight) / bell.naturalWidth);
    g.textAlign = "center";
    g.fillStyle = cssColor("--kr-mosi");
    g.font = `700 54px ${fontFamily}`;
    g.fillText(title, WIDTH / 2, 1232, WIDTH - 120);
    g.fillStyle = cssColor("--kr-mosi-muted");
    g.font = `500 32px ${fontFamily}`;
    g.fillText(address, WIDTH / 2, 1292, WIDTH - 120);
    return await new Promise((done) => canvas.toBlob(done, "image/png"));
  } catch {
    return null;
  }
}

export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

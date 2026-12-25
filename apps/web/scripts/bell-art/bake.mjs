/**
 * 제야의 종 그림을 굽는다. `corepack pnpm --filter @crossfate/web bell:bake` 로 돌린다.
 *
 * 나오는 것(public/bell-art/v1)
 * - base.webp            자개가 하나도 없는 종(투명 바탕)
 * - shell-0..2.webp      자개가 다 붙은 종. 빛이 도는 정도만 다른 세 장이고 화면이 섞어 빛을 돌린다
 * - map.webp             픽셀마다 조각 차례(R=차례*7)와 조각 난수(G). 무손실이라야 한다
 * - striker.webp         당목과 밧줄(투명 바탕)
 * - step/00..33.webp     조각 수마다 한 장. 자바스크립트 없이도 보이는 첫 그림이다
 * - og/00..33.jpg        공유 미리보기 1200x630. 글자가 없어 모든 언어가 함께 쓴다
 *
 * 그림을 바꾸면 `lib/bell/art.ts` 의 `BELL_ART_BASE` 판 번호를 올리고 옛 폴더를 지운다(1년 캐시라 주소가 바뀌어야 한다).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { BELL_ART_BASE, BELL_BOX, STRIKER_BOX } from "../../lib/bell/art.ts";
import { openStudio } from "./studio.mjs";

const { values } = parseArgs({ options: { out: { type: "string" }, only: { type: "string" } }, allowPositionals: true });
const out = values.out ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public", BELL_ART_BASE);
const only = values.only?.split(",");
const wants = (name) => !only || only.includes(name);

/** 세상 좌표 1 이 몇 픽셀인가 */
const PX = 380;
/** 카메라 한 대로 모든 층을 찍어 겹쳤을 때 어긋나지 않게 한다. 자를 자리는 세상 좌표(왼쪽, 아래, 오른쪽, 위)다. */
const VIEW = { eye: [0, 1.75, 12], target: [0, 1.75, 0], halfHeight: 3.1, halfWidth: 4.6 };

const { page, close } = await openStudio({ scale: 1900 });
await page.evaluate(({ PX, VIEW }) => {
  window.shoot = (box, options, encodeAs = {}) => {
    const width = Math.round(VIEW.halfWidth * 2 * PX), height = Math.round(VIEW.halfHeight * 2 * PX);
    const canvas = studio.render({ width, height, fov: (Math.atan(VIEW.halfHeight / VIEW.eye[2]) * 360) / Math.PI, eye: VIEW.eye, target: VIEW.target, ...options });
    const x = (box[0] + VIEW.halfWidth) * PX, y = (VIEW.target[1] + VIEW.halfHeight - box[3]) * PX, w = (box[2] - box[0]) * PX, h = (box[3] - box[1]) * PX;
    const scale = encodeAs.scale ?? 1;
    const c = document.createElement("canvas");
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingEnabled = !encodeAs.raw;
    g.imageSmoothingQuality = "high";
    g.drawImage(canvas, x, y, w, h, 0, 0, c.width, c.height);
    return c;
  };
  window.save = (c, type, quality) => c.toDataURL(type, quality).split(",")[1];
  /** 조각 차례가 없는 픽셀을 이웃 값으로 두 픽셀 넓힌다. 절반 크기 지도에서도 조각 가장자리가 비지 않는다. */
  window.dilate = (c) => {
    const g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), W = c.width, H = c.height;
    for (let pass = 0; pass < 3; pass += 1) {
      const src = im.data.slice();
      for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) {
        const i = (y * W + x) * 4;
        if (src[i]) continue;
        for (const o of [-4, 4, -W * 4, W * 4]) if (src[i + o]) { im.data[i] = src[i + o]; im.data[i + 1] = src[i + o + 1]; break; }
      }
    }
    for (let i = 0; i < im.data.length; i += 4) { im.data[i + 2] = 0; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    return c;
  };
}, { PX, VIEW });

const total = {};
async function put(name, b64) {
  const file = path.join(out, name), bytes = Buffer.from(b64, "base64");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
  const group = name.includes("/") ? name.split("/")[0] : name;
  total[group] = (total[group] ?? 0) + bytes.length;
  return bytes.length;
}
const two = (n) => String(n).padStart(2, "0");

if (wants("layers")) {
  await put("base.webp", await page.evaluate((b) => save(shoot(b, { steps: 0, passes: 160 }), "image/webp", 0.86), BELL_BOX));
  for (const [i, phase] of [0, 1 / 3, 2 / 3].entries()) {
    await put(`shell-${i}.webp`, await page.evaluate(({ b, phase }) => save(shoot(b, { steps: 33, passes: 160, phase }), "image/webp", 0.8), { b: BELL_BOX, phase }));
  }
  await put("map.webp", await page.evaluate((b) => save(dilate(shoot(b, { steps: 33, out: 1 }, { scale: 0.5, raw: true })), "image/webp", 1), BELL_BOX));
  await put("striker.webp", await page.evaluate((b) => save(shoot(b, { show: "striker", passes: 96 }, { scale: 0.8 }), "image/webp", 0.8), STRIKER_BOX));
}
// 첫 화면 입구에 88px 폭으로 놓는 작은 종이다.
if (wants("entry")) await put("entry.webp", await page.evaluate((b) => save(shoot(b, { steps: 33, passes: 96 }, { scale: 0.29 }), "image/webp", 0.8), BELL_BOX));
if (wants("steps")) {
  for (let n = 0; n <= 33; n += 1) await put(`step/${two(n)}.webp`, await page.evaluate(({ b, n }) => save(shoot(b, { steps: n, passes: 96 }, { scale: 0.75 }), "image/webp", 0.72), { b: BELL_BOX, n }));
}
if (wants("og")) {
  let largest = 0;
  for (let n = 0; n <= 33; n += 1) {
    const b64 = await page.evaluate((n) => {
      const W = 1200, H = 630;
      // 가운데 630 정사각형으로 잘려도 용과 당좌가 함께 보이게 종 전체를 가운데에 세운다.
      const span = 3.98, fov = (Math.atan(span / 2 / 12) * 360) / Math.PI;
      const canvas = studio.render({ width: W * 2, height: H * 2, fov, eye: [0, 1.75, 12], target: [0, 1.75, 0], steps: n, show: "all", passes: 64 });
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");
      g.fillStyle = "#1c1714";
      g.fillRect(0, 0, W, H);
      const halo = g.createRadialGradient(W / 2, H * 0.55, 60, W / 2, H * 0.55, 470);
      halo.addColorStop(0, `rgba(159,196,192,${0.3 + (n / 33) * 0.16})`);
      halo.addColorStop(0.55, `rgba(159,196,192,${0.09 + (n / 33) * 0.05})`);
      halo.addColorStop(1, "rgba(159,196,192,0)");
      g.fillStyle = halo;
      g.fillRect(0, 0, W, H);
      g.imageSmoothingQuality = "high";
      g.drawImage(canvas, 0, 0, W, H);
      return save(c, "image/jpeg", 0.82);
    }, n);
    largest = Math.max(largest, await put(`og/${two(n)}.jpg`, b64));
  }
  console.log("미리보기 그림 가장 큰 것", largest);
}
console.log(total);
await close();

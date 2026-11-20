// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderShareImage, SHARE_IMAGE_SIZE, type ShareImageSpec } from "../share-image";

const SPEC: ShareImageSpec = {
  gradeName: "중운",
  sijo: ["첫째 줄", "둘째 줄", "셋째 줄"],
  readingSummary: "첫 문장이에요.",
  todoLine: "오늘 해 볼 일: 물 한 잔 마시기",
  artSrc: "/omikuji/ink/jungun.webp",
  footer: "교차운세 crossfate.app",
};

interface DrawCall {
  image: unknown;
  args: number[];
}

/** 캔버스·그림 대역을 놓고 `renderShareImage` 가 `drawImage` 로 보낸 인자를 모은다. 그림은 1200x600 으로 디코딩된다. */
function stubCanvas(): DrawCall[] {
  const calls: DrawCall[] = [];
  const context = new Proxy(
    {
      drawImage: (image: unknown, ...args: number[]) => calls.push({ image, args }),
      measureText: () => ({ width: 10 }),
    } as Record<string, unknown>,
    { get: (target, key: string) => target[key] ?? (() => undefined), set: () => true },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => callback(new Blob(["x"], { type: "image/png" })));
  // jsdom 에는 decode 가 없어 직접 단다.
  Object.defineProperty(HTMLImageElement.prototype, "decode", { configurable: true, value: async () => undefined });
  Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", { configurable: true, get: () => 1200 });
  Object.defineProperty(HTMLImageElement.prototype, "naturalHeight", { configurable: true, get: () => 600 });
  Object.defineProperty(document, "fonts", { configurable: true, value: { load: async () => [] } });
  return calls;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("저장 이미지의 수묵화", () => {
  it("수묵화를 하나만 그리고 너비 기준 2:1 로 그린다", async () => {
    const calls = stubCanvas();

    await renderShareImage(SPEC, document);

    expect(calls).toHaveLength(1);
    const [, , dw, dh] = (calls[0] as DrawCall).args;
    expect((dw ?? 0) / (dh ?? 1)).toBe(2);
  });

  it("그림이 캔버스 가로 안에 들고 가운데에 놓인다", async () => {
    const calls = stubCanvas();

    await renderShareImage(SPEC, document);

    const [dx, , dw] = (calls[0] as DrawCall).args;
    expect((dx ?? 0) + (dw ?? 0)).toBeLessThanOrEqual(SHARE_IMAGE_SIZE.width);
    expect((dx ?? 0) * 2 + (dw ?? 0)).toBe(SHARE_IMAGE_SIZE.width);
  });
});

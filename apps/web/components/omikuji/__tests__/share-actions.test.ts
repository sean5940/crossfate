import { describe, expect, it, vi } from "vitest";

import { canNativeShare, copyShareUrl, nativeShare } from "../share-actions";

const URL_TEXT = "https://crossfate.app/santong/s/k7Qm2xPa9cZZ?utm_source=omikuji_share";

function nav(parts: Partial<Navigator>): Navigator {
  return parts as Navigator;
}

describe("copyShareUrl", () => {
  it("쓰기에 성공하면 copied 이고 전체 주소를 쓴다", async () => {
    const writeText = vi.fn(async () => undefined);
    expect(await copyShareUrl(URL_TEXT, nav({ clipboard: { writeText } as unknown as Clipboard }))).toBe("copied");
    expect(writeText).toHaveBeenCalledWith(URL_TEXT);
  });

  it("거부돼도 클립보드가 없어도 던지지 않고 denied 다", async () => {
    const deny = nav({ clipboard: { writeText: async () => Promise.reject(new DOMException("", "NotAllowedError")) } as unknown as Clipboard });
    expect(await copyShareUrl(URL_TEXT, deny)).toBe("denied");
    expect(await copyShareUrl(URL_TEXT, nav({}))).toBe("denied");
  });
});

describe("nativeShare", () => {
  it("공유가 끝나면 shared 이고 파일이 없으면 주소만 보낸다", async () => {
    const share = vi.fn(async () => undefined);
    expect(canNativeShare(nav({ share }))).toBe(true);
    expect(await nativeShare({ url: URL_TEXT, file: null }, nav({ share }))).toBe("shared");
    expect(share).toHaveBeenCalledWith({ url: URL_TEXT });
  });

  it("파일을 보낼 수 있으면 파일과 주소를 함께 보낸다", async () => {
    const share = vi.fn(async () => undefined);
    const file = new File([new Uint8Array([1])], "a.png", { type: "image/png" });
    await nativeShare({ url: URL_TEXT, file }, nav({ share, canShare: () => true }));
    expect(share).toHaveBeenCalledWith({ files: [file], url: URL_TEXT });
  });

  it("시트를 닫거나 이미 열려 있으면 cancelled, 다른 오류는 failed, 공유가 없으면 failed 다", async () => {
    const abort = nav({ share: async () => Promise.reject(new DOMException("", "AbortError")) });
    const twice = nav({ share: async () => Promise.reject(new DOMException("", "InvalidStateError")) });
    const broken = nav({ share: async () => Promise.reject(new Error("x")) });
    expect(await nativeShare({ url: URL_TEXT, file: null }, abort)).toBe("cancelled");
    expect(await nativeShare({ url: URL_TEXT, file: null }, twice)).toBe("cancelled");
    expect(await nativeShare({ url: URL_TEXT, file: null }, broken)).toBe("failed");
    expect(await nativeShare({ url: URL_TEXT, file: null }, nav({}))).toBe("failed");
    expect(canNativeShare(nav({}))).toBe(false);
  });
});

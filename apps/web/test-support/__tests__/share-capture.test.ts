// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { captureOutgoingShares } from "../share-capture";

type Loose = Record<string, unknown>;

/** 시험이 미리 달아 두는 자기 속성이다. 끝나면 지운다. */
const cleanups: (() => void)[] = [];
function setOwn(target: object, name: string, value: unknown): void {
  Object.defineProperty(target, name, { configurable: true, writable: true, value });
  cleanups.push(() => {
    delete (target as Loose)[name];
  });
}

let capture: ReturnType<typeof captureOutgoingShares> | null = null;
function start(): ReturnType<typeof captureOutgoingShares> {
  capture = captureOutgoingShares(window);
  return capture;
}

afterEach(() => {
  capture?.restore();
  capture = null;
  for (const cleanup of cleanups.splice(0)) cleanup();
});

describe("captureOutgoingShares 로 모으기", () => {
  it("기기 공유에 링크를 넘기면 native 로 그 링크 하나를 모은다", async () => {
    const shares = start();

    await navigator.share({ title: "제목", url: "https://crossfate.app/match/m-1" });

    expect(shares.sent()).toEqual([{ method: "native", urls: ["https://crossfate.app/match/m-1"] }]);
  });

  it("클립보드에 주소를 쓰면 copy 로 그 주소 하나를 모은다", async () => {
    const shares = start();

    await navigator.clipboard.writeText("https://crossfate.app/result/r-1");

    expect(shares.sent()).toEqual([{ method: "copy", urls: ["https://crossfate.app/result/r-1"] }]);
  });

  it("글과 주소를 함께 복사하면 주소만 모은다", async () => {
    const shares = start();

    await navigator.clipboard.writeText("같이 봐요.\nhttps://crossfate.app/invite/r-1?utm_source=copy");

    expect(shares.sent()).toEqual([{ method: "copy", urls: ["https://crossfate.app/invite/r-1?utm_source=copy"] }]);
  });

  it("카카오 sendScrap 에 requestUrl 을 넘기면 kakao 로 그 링크 하나를 모은다", () => {
    const shares = start();
    const kakao = (window as unknown as { Kakao: { Share: { sendScrap(o: object): void } } }).Kakao;

    kakao.Share.sendScrap({ requestUrl: "https://crossfate.app/match/m-2" });

    expect(shares.sent()).toEqual([{ method: "kakao", urls: ["https://crossfate.app/match/m-2"] }]);
  });

  it("카카오 sendDefault 옵션 안의 링크 키를 방문 순서대로 모두 kakao 로 모은다", () => {
    const shares = start();
    const kakao = (window as unknown as { Kakao: { Share: { sendDefault(o: object): void } } }).Kakao;

    kakao.Share.sendDefault({
      objectType: "feed",
      content: { title: "카드", link: { webUrl: "https://a.test/1", mobileWebUrl: "https://a.test/2" } },
      buttons: [{ title: "열기", link: { webUrl: "https://a.test/1" } }],
    });

    expect(shares.sent()).toEqual([
      { method: "kakao", urls: ["https://a.test/1", "https://a.test/2", "https://a.test/1"] },
    ]);
  });
});

describe("captureOutgoingShares 의 restore", () => {
  it("대역을 달기 전에 없던 속성은 restore 뒤 다시 없다", () => {
    const shares = start();

    shares.restore();

    expect({
      share: "share" in navigator,
      clipboard: "clipboard" in navigator,
      kakao: "Kakao" in window,
    }).toEqual({ share: false, clipboard: false, kakao: false });
  });

  it("대역을 달기 전에 있던 속성은 restore 뒤 원래 값으로 돌아온다", () => {
    const originalShare = () => Promise.resolve();
    const originalClipboard = { writeText: () => Promise.resolve() };
    const originalKakao = { Share: {} };
    setOwn(navigator, "share", originalShare);
    setOwn(navigator, "clipboard", originalClipboard);
    setOwn(window, "Kakao", originalKakao);
    const shares = start();

    shares.restore();

    expect({
      share: navigator.share === originalShare,
      clipboard: (navigator.clipboard as unknown) === originalClipboard,
      kakao: (window as unknown as Loose).Kakao === originalKakao,
    }).toEqual({ share: true, clipboard: true, kakao: true });
  });

  it("대역을 단 뒤 시험이 navigator.share 를 지워도 restore 는 달기 전 값으로 돌려놓는다", () => {
    const originalShare = () => Promise.resolve();
    setOwn(navigator, "share", originalShare);
    const shares = start();
    delete (navigator as unknown as Loose).share;

    shares.restore();

    expect(navigator.share).toBe(originalShare);
  });
});

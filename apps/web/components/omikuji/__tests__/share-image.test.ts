// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import type { OmikujiVerse } from "@/content/omikuji/verses.ko";

import { OMIKUJI_RESULT_COPY_KO } from "../copy";
import {
  buildShareImageSpec,
  createShareImageSlot,
  isIosLike,
  renderShareImage,
  saveShareImage,
  type ShareImageSpec,
} from "../share-image";

const png = () => new Blob(["x"], { type: "image/png" });

function verseWith(reading: string): OmikujiVerse {
  return { no: 1, chojang: "초장 한 줄", jungjang: "중장 한 줄", jongjang: "종장 한 줄", reading, todo: "물 한 잔 마시기" };
}

const view = (reading: string) => ({ gradeName: "중운", verse: verseWith(reading), inkSrc: "/omikuji/ink/jungun.webp" });

describe("buildShareImageSpec", () => {
  it("명세는 키 여섯 개뿐이고 오늘 해 볼 일 앞에 앞말이 붙는다", () => {
    const spec = buildShareImageSpec(view("풀이입니다. 둘째 문장입니다."));

    expect(Object.keys(spec).sort()).toEqual(["artSrc", "footer", "gradeName", "readingSummary", "sijo", "todoLine"]);
    expect(spec.todoLine).toBe(OMIKUJI_RESULT_COPY_KO.todoPrefix + "물 한 잔 마시기");
  });

  it("풀이 요약은 첫 물음표까지이고 뒤 문장은 담지 않는다", () => {
    expect(buildShareImageSpec(view("오늘은 쉬어도 될까요? 쉬어도 됩니다.")).readingSummary).toBe("오늘은 쉬어도 될까요?");
  });

  it("풀이에 마침표·물음표·느낌표가 없으면 풀이 전체가 요약이다", () => {
    expect(buildShareImageSpec(view("구분자 없는 풀이")).readingSummary).toBe("구분자 없는 풀이");
  });
});

describe("isIosLike", () => {
  const nav = (partial: { userAgent?: string; platform?: string; maxTouchPoints?: number }) =>
    ({ userAgent: "", platform: "", maxTouchPoints: 0, ...partial }) as Navigator;

  it("사용자 에이전트에 iPhone 이 있으면 참이다", () => {
    expect(isIosLike(nav({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }))).toBe(true);
  });

  it("MacIntel 이고 터치 지점이 2개 이상이면 아이패드로 보고 참이다", () => {
    expect(isIosLike(nav({ platform: "MacIntel", maxTouchPoints: 2 }))).toBe(true);
  });

  it("MacIntel 이어도 터치 지점이 1개 이하면 거짓이다", () => {
    expect(isIosLike(nav({ platform: "MacIntel", maxTouchPoints: 1 }))).toBe(false);
  });

  it("안드로이드 사용자 에이전트는 거짓이다", () => {
    expect(isIosLike(nav({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36" }))).toBe(false);
  });
});

describe("saveShareImage", () => {
  const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
  const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36";

  it("아이폰에서 파일을 공유할 수 있으면 공유 시트를 한 번 열고 저장했다고 알린다", async () => {
    const share = vi.fn(async () => undefined);
    const nav = { userAgent: IOS, platform: "iPhone", maxTouchPoints: 5, canShare: () => true, share } as unknown as Navigator;

    const outcome = await saveShareImage(png(), { nav });

    expect(outcome).toBe("saved");
    expect(share).toHaveBeenCalledTimes(1);
    const file = (share.mock.calls[0] as unknown as [{ files: File[] }])[0].files[0];
    expect([file?.name, file?.type]).toEqual(["crossfate-omikuji.png", "image/png"]);
  });

  it("아이폰이어도 파일 공유가 안 되면 공유 시트 대신 파일을 내려받는다", async () => {
    const share = vi.fn(async () => undefined);
    const nav = { userAgent: IOS, platform: "iPhone", maxTouchPoints: 5, canShare: () => false, share } as unknown as Navigator;
    const anchor = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    const doc = { createElement: () => anchor, body: { appendChild: vi.fn() } } as unknown as Document;

    const outcome = await saveShareImage(png(), { nav, doc });

    expect(outcome).toBe("saved");
    expect(share).not.toHaveBeenCalled();
    expect([anchor.click.mock.calls.length, anchor.download]).toEqual([1, "crossfate-omikuji.png"]);
  });

  it("안드로이드는 공유 기능이 있어도 쓰지 않고 파일을 내려받는다", async () => {
    const share = vi.fn(async () => undefined);
    const nav = { userAgent: ANDROID, platform: "Linux armv8l", maxTouchPoints: 5, canShare: () => true, share } as unknown as Navigator;
    const anchor = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    const doc = { createElement: () => anchor, body: { appendChild: vi.fn() } } as unknown as Document;

    await saveShareImage(png(), { nav, doc });

    expect(share).not.toHaveBeenCalled();
    expect(anchor.click).toHaveBeenCalledTimes(1);
  });

  it("공유 시트를 닫으면 AbortError 가 나도 던지지 않고 취소로 끝난다", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("", "AbortError");
    });
    const nav = { userAgent: IOS, platform: "iPhone", maxTouchPoints: 5, canShare: () => true, share } as unknown as Navigator;

    expect(await saveShareImage(png(), { nav })).toBe("cancelled");
  });

  it("공유 시트가 AbortError 밖의 이유로 실패하면 그 오류를 던진다", async () => {
    const share = vi.fn(async () => {
      throw new DOMException("", "NotAllowedError");
    });
    const nav = { userAgent: IOS, platform: "iPhone", maxTouchPoints: 5, canShare: () => true, share } as unknown as Navigator;

    await expect(saveShareImage(png(), { nav })).rejects.toThrow();
  });
});

describe("createShareImageSlot", () => {
  it("ensure 를 두 번 불러도 그리기는 한 번이고 peek 는 그 약속을 돌려준다", async () => {
    const render = vi.fn(async () => png());
    const slot = createShareImageSlot(render);

    expect(slot.peek()).toBeNull();
    const first = slot.ensure();
    const second = slot.ensure();

    expect(render).toHaveBeenCalledTimes(1);
    expect(slot.peek()).toBe(first);
    expect(await second).toBe(await first);
  });

  it("그리기가 실패하면 칸을 비워 다음 ensure 가 다시 그린다", async () => {
    const render = vi.fn<() => Promise<Blob>>().mockRejectedValueOnce(new Error("실패")).mockResolvedValueOnce(png());
    const slot = createShareImageSlot(render);

    await expect(slot.ensure()).rejects.toThrow("실패");
    await Promise.resolve();
    expect(slot.peek()).toBeNull();
    await slot.ensure();

    expect(render).toHaveBeenCalledTimes(2);
  });
});

describe("renderShareImage", () => {
  const spec: ShareImageSpec = {
    gradeName: "중운",
    sijo: ["초장 한 줄", "중장 한 줄", "종장 한 줄"],
    readingSummary: "풀이 요약입니다.",
    todoLine: "오늘 해 볼 일: 물 한 잔 마시기",
    artSrc: "/omikuji/ink/jungun.webp",
    footer: OMIKUJI_RESULT_COPY_KO.imageFooter,
  };

  function fakeDoc(blob: Blob | null) {
    const loads: Array<[string, string | undefined]> = [];
    const ctx = {
      measureText: (text: string) => ({ width: text.length * 10 }),
      fillText: vi.fn(),
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    };
    const canvas = { width: 0, height: 0, getContext: () => ctx, toBlob: (callback: BlobCallback) => callback(blob) };
    const img = { src: "", decode: async () => undefined };
    const doc = {
      createElement: (tag: string) => (tag === "canvas" ? canvas : img),
      fonts: {
        load: async (font: string, text?: string) => {
          loads.push([font, text]);
          return [];
        },
      },
    } as unknown as Document;
    return { doc, loads };
  }

  it("시조 세 줄과 단계 이름을 글꼴 받기에 함께 넘겨 한글 조각까지 받게 한다", async () => {
    const { doc, loads } = fakeDoc(png());

    await renderShareImage(spec, doc, "BrushFamily");

    const [font, text] = loads[0] ?? ["", ""];
    expect(font).toBe("64px BrushFamily");
    for (const part of [...spec.sijo, spec.gradeName]) expect(text).toContain(part);
  });

  it("캔버스가 이미지 조각을 못 내면(toBlob null) 던진다", async () => {
    const { doc } = fakeDoc(null);

    await expect(renderShareImage(spec, doc)).rejects.toThrow();
  });
});

// @vitest-environment jsdom
/** 종, 소원지, 설날, 대보름이 함께 쓰는 보내기 단추가 기기에 맞는 길로 글과 주소를 보내는지 본다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ShareLink } from "@/components/bell/BellShare";
import { bellCopy } from "@/content/bell";
import { fakeKakao, KAKAO_TEST_JS_KEY } from "@/test-support/kakao";

const copy = bellCopy("ko").share;
const URL_TO_SHARE = "https://crossfate.app/bell?n=3&utm_source=bell_share&utm_medium=share";
const TEXT = "서른세 번 치는 제야의 종, 3번 울렸어요. 4번째를 쳐 주세요.";

const device = (value: Partial<Record<"share" | "clipboard", unknown>>) => vi.stubGlobal("navigator", { userAgent: "test", ...value });
const at = (name: string) => document.querySelector<HTMLButtonElement>(`[data-ux-key="${name}"]`);
const press = (name: string) => act(async () => at(name)!.click());
const status = () => document.querySelector('[role="status"]')?.textContent;
const script = () => document.querySelector('script[src*="kakao"]');
const locked = () => at("pass")!.getAttribute("aria-disabled") === "true";

const link = (text: string, kakaoKey: string | null = null) => (
  <ShareLink copy={copy} label="넘기기" url={URL_TO_SHARE} text={text} image="/bell/3.jpg" kakaoKey={kakaoKey} quiet uxKeys={{ pass: "pass", copy: "copy" }} />
);

async function open(kakaoKey: string | null = null) {
  render(link(TEXT, kakaoKey));
  await act(async () => undefined);
}

afterEach(() => {
  cleanup();
  script()?.remove();
  Reflect.deleteProperty(window, "Kakao");
  vi.unstubAllGlobals();
});

describe("공유 창이 없는 기기", () => {
  it("글과 주소를 함께 복사하고 같은 일을 하는 단추를 더 두지 않는다", async () => {
    const writeText = vi.fn(async () => undefined);
    device({ clipboard: { writeText } });
    await open();
    expect(at("copy")).toBeNull();
    await press("pass");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(`${TEXT}\n${URL_TO_SHARE}`);
    expect(status()).toBe(copy.copied);
  });

  it("복사도 막히면 글과 주소를 화면에 보인다", async () => {
    device({ clipboard: { writeText: () => Promise.reject(new Error("막힘")) } });
    await open();
    await press("pass");
    expect(status()).toBe(`${copy.copyFailed}${TEXT}\n${URL_TO_SHARE}`);
  });
});

it("복사한 뒤 안내 글을 보이는 데까지 올리고 보낼 글이 바뀌면 안내를 내린다", async () => {
  const up = vi.fn();
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: up });
  device({ clipboard: { writeText: async () => undefined } });
  const { rerender } = render(link(TEXT));
  await press("pass");
  expect(status()).toBe(copy.copied);
  expect(up).toHaveBeenCalledExactlyOnceWith({ block: "nearest" });
  rerender(link("다른 날을 고른 글"));
  expect(status()).toBe("");
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

it("공유 창이 있으면 글과 주소를 넘기고 주소 복사는 주소만 복사한다", async () => {
  const share = vi.fn(async () => undefined);
  const writeText = vi.fn(async () => undefined);
  device({ share, clipboard: { writeText } });
  await open();
  await press("pass");
  expect(share).toHaveBeenCalledExactlyOnceWith({ text: TEXT, url: URL_TO_SHARE });
  expect(writeText).not.toHaveBeenCalled();
  await press("copy");
  expect(writeText).toHaveBeenCalledExactlyOnceWith(URL_TO_SHARE);
});

describe("카카오톡", () => {
  it("눌러야 카카오에 접속하고 받는 동안 단추를 잠그며 글을 제목으로 보낸다", async () => {
    device({});
    await open(KAKAO_TEST_JS_KEY);
    expect(script()).toBeNull();
    await press("pass");
    expect([script() === null, locked()]).toEqual([false, true]);
    const sendDefault = vi.fn();
    Object.assign(window, { Kakao: fakeKakao(sendDefault) });
    await act(async () => void script()!.dispatchEvent(new Event("load")));
    expect(sendDefault).toHaveBeenCalledExactlyOnceWith({
      objectType: "feed",
      content: { title: TEXT, imageUrl: "https://crossfate.app/bell/3.jpg", link: { mobileWebUrl: URL_TO_SHARE, webUrl: URL_TO_SHARE } },
    });
    expect([locked(), status()]).toEqual([false, ""]);
  });

  it("받지 못하면 공유 창으로 넘어간다", async () => {
    const share = vi.fn(async () => undefined);
    device({ share });
    await open(KAKAO_TEST_JS_KEY);
    await press("pass");
    expect(share).not.toHaveBeenCalled();
    await act(async () => void script()!.dispatchEvent(new Event("error")));
    expect(share).toHaveBeenCalledExactlyOnceWith({ text: TEXT, url: URL_TO_SHARE });
    expect(locked()).toBe(false);
  });
});

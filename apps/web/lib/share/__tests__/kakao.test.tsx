// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pickShareMethod } from "@/components/newyear/NewyearShareActions";
import { newyearKakaoKey } from "@/components/newyear/newyear-page";
import { kakaoJsKey } from "@/server/kakao-key";

import { KAKAO_SDK_WAIT_MS, kakaoShareArgs, sendKakaoShare, useKakaoShare } from "../kakao";

const boundEnv = vi.hoisted(() => ({ value: null as Record<string, string> | null }));
vi.mock("@/lib/payment/env", () => ({ readBoundEnv: () => boundEnv.value }));

const holder = window as unknown as { Kakao?: unknown };
const scripts = () => document.querySelectorAll<HTMLScriptElement>('script[src*="kakao"]');
const args = kakaoShareArgs({ url: "https://example.test/newyear/r/rat", title: "제목", imageUrl: "https://example.test/og" });

function fakeKakao(sendDefault: (args: unknown) => unknown = () => undefined) {
  let initialized = false;
  const init = vi.fn(() => {
    initialized = true;
  });
  return { init, isInitialized: () => initialized, Share: { sendDefault: vi.fn(sendDefault) } };
}

/** 보내기를 누르고 SDK 스크립트가 `event` 로 끝나게 한다. */
async function press(event: "load" | "error", key: string | null = "js-key"): Promise<boolean> {
  const sent = sendKakaoShare(key, args);
  await act(async () => {
    scripts()[0]?.dispatchEvent(new Event(event));
    await sent;
  });
  return sent;
}

beforeEach(() => {
  boundEnv.value = null;
  vi.stubEnv("KAKAO_JS_KEY", "");
});

afterEach(() => {
  cleanup();
  scripts().forEach((script) => script.remove());
  delete holder.Kakao;
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("useKakaoShare", () => {
  it("키가 없으면 쓸 수 없고 있으면 바로 쓸 수 있으며 어느 쪽도 카카오에 접속하지 않는다", () => {
    expect(renderHook(() => useKakaoShare(null)).result.current).toBe("unavailable");
    expect(renderHook(() => useKakaoShare("js-key")).result.current).toBe("ready");
    expect(scripts()).toHaveLength(0);
  });

  it("SDK 를 받지 못하면 떠 있는 단추가 모두 다른 길로 바뀌고 다음에 연 단추는 다시 해 본다", async () => {
    const open = [renderHook(() => useKakaoShare("js-key")), renderHook(() => useKakaoShare("js-key"))];
    expect(await press("error")).toBe(false);
    expect(open.map(({ result }) => result.current)).toEqual(["unavailable", "unavailable"]);
    expect(scripts()).toHaveLength(0);
    expect(renderHook(() => useKakaoShare("js-key")).result.current).toBe("ready");
  });
});

describe("sendKakaoShare", () => {
  it("누른 뒤에 SDK 를 받아 초기화하고 두 링크가 같은 주소인 피드를 한 번 보낸다", async () => {
    const sdk = fakeKakao();
    const sent = sendKakaoShare("js-key", args);
    expect(scripts()).toHaveLength(1);
    holder.Kakao = sdk;
    scripts()[0]!.dispatchEvent(new Event("load"));
    expect(await sent).toBe(true);
    expect(sdk.init).toHaveBeenCalledExactlyOnceWith("js-key");
    expect(sdk.Share.sendDefault).toHaveBeenCalledExactlyOnceWith(args);
    expect(args.content.link).toEqual({ mobileWebUrl: "https://example.test/newyear/r/rat", webUrl: "https://example.test/newyear/r/rat" });
  });

  it("다시 누르면 받아 둔 SDK 를 쓰고 초기화를 되풀이하지 않는다", async () => {
    const sdk = fakeKakao();
    holder.Kakao = sdk;
    expect([await sendKakaoShare("js-key", args), await sendKakaoShare("js-key", args)]).toEqual([true, true]);
    expect([sdk.init.mock.calls.length, sdk.Share.sendDefault.mock.calls.length, scripts().length]).toEqual([1, 2, 0]);
  });

  it("키가 없으면 스크립트를 넣지 않고 거짓이다", async () => {
    expect(await sendKakaoShare(null, args)).toBe(false);
    expect(scripts()).toHaveLength(0);
  });

  it.each([
    ["초기화가 던지면", () => Object.assign(fakeKakao(), { init: () => { throw new Error("모르는 키"); } })],
    ["보내기가 던지면", () => fakeKakao(() => { throw new Error("등록되지 않은 도메인"); })],
  ])("%s 거짓이고 단추를 다른 길로 바꾼다", async (_name, sdk) => {
    holder.Kakao = sdk();
    const { result } = renderHook(() => useKakaoShare("js-key"));
    await act(async () => {
      expect(await sendKakaoShare("js-key", args)).toBe(false);
    });
    expect(result.current).toBe("unavailable");
  });

  it("SDK 가 오래 걸리면 기다리지 않고 다른 길로 넘긴다", async () => {
    vi.useFakeTimers();
    const sent = sendKakaoShare("js-key", args);
    await vi.advanceTimersByTimeAsync(KAKAO_SDK_WAIT_MS);
    expect(await sent).toBe(false);
  });
});

describe("pickShareMethod", () => {
  it("카카오톡, 기기 공유 창, 주소 복사 차례로 고른다", () => {
    expect(pickShareMethod("ready", true)).toBe("kakao");
    expect(pickShareMethod("ready", false)).toBe("kakao");
    expect(pickShareMethod("not_ready", true)).toBe("web_share");
    expect(pickShareMethod("not_ready", false)).toBe("copy");
    expect(pickShareMethod("unavailable", false)).toBe("copy");
  });
});

describe("kakaoJsKey", () => {
  it("바인딩을 먼저 보고 없으면 환경값을 보고 비었으면 null 이다", () => {
    expect(kakaoJsKey()).toBeNull();
    vi.stubEnv("KAKAO_JS_KEY", " env-key ");
    expect(kakaoJsKey()).toBe("env-key");
    boundEnv.value = { KAKAO_JS_KEY: "  " };
    expect(kakaoJsKey()).toBe("env-key");
    boundEnv.value = { KAKAO_JS_KEY: "bound-key" };
    expect(kakaoJsKey()).toBe("bound-key");
  });

  it("신년 운세는 한국어 화면에만 키를 넘긴다", () => {
    vi.stubEnv("KAKAO_JS_KEY", "env-key");
    expect((["ko", "en", "ja"] as const).map(newyearKakaoKey)).toEqual(["env-key", null, null]);
  });
});

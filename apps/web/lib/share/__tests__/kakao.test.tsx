// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pickShareMethod } from "@/components/newyear/NewyearShareActions";
import { kakaoJsKey } from "@/server/kakao-key";

import { kakaoShareArgs, sendKakaoShare, useKakaoShare } from "../kakao";

const boundEnv = vi.hoisted(() => ({ value: null as Record<string, string> | null }));
vi.mock("@/lib/payment/env", () => ({ readBoundEnv: () => boundEnv.value }));

const holder = window as unknown as { Kakao?: unknown };
const script = () => document.querySelector<HTMLScriptElement>('script[src*="kakao"]');

function fakeKakao(sendDefault: (args: unknown) => unknown = () => undefined) {
  let initialized = false;
  const init = vi.fn(() => {
    initialized = true;
  });
  return { init, isInitialized: () => initialized, Share: { sendDefault: vi.fn(sendDefault) } };
}

async function finishScript(event: "load" | "error") {
  await act(async () => {
    script()!.dispatchEvent(new Event(event));
  });
}

beforeEach(() => {
  boundEnv.value = null;
  vi.stubEnv("KAKAO_JS_KEY", "");
});

afterEach(() => {
  cleanup();
  script()?.remove();
  delete holder.Kakao;
  vi.unstubAllEnvs();
});

describe("useKakaoShare", () => {
  it("키가 없으면 스크립트를 넣지 않고 쓸 수 없다고 알린다", () => {
    const { result } = renderHook(() => useKakaoShare(null));
    expect(result.current).toBe("unavailable");
    expect(script()).toBeNull();
  });

  it("스크립트를 받고 초기화가 끝나야 준비된다", async () => {
    const { result } = renderHook(() => useKakaoShare("js-key"));
    expect(result.current).toBe("not_ready");
    const sdk = fakeKakao();
    holder.Kakao = sdk;
    await finishScript("load");
    expect(sdk.init).toHaveBeenCalledExactlyOnceWith("js-key");
    expect(result.current).toBe("ready");
  });

  it("받지 못하면 스크립트를 떼고 다음에 다시 받게 한다", async () => {
    const { result } = renderHook(() => useKakaoShare("js-key"));
    await finishScript("error");
    expect(result.current).toBe("unavailable");
    expect(script()).toBeNull();
  });

  it("초기화가 던지면 쓸 수 없다고 알린다", async () => {
    const sdk = fakeKakao();
    sdk.init.mockImplementation(() => {
      throw new Error("모르는 키");
    });
    holder.Kakao = sdk;
    const { result } = renderHook(() => useKakaoShare("js-key"));
    await act(async () => undefined);
    expect(result.current).toBe("unavailable");
  });

  it("두 부품이 같은 스크립트 하나를 쓴다", async () => {
    const first = renderHook(() => useKakaoShare("js-key"));
    const second = renderHook(() => useKakaoShare("js-key"));
    expect(document.querySelectorAll('script[src*="kakao"]')).toHaveLength(1);
    holder.Kakao = fakeKakao();
    await finishScript("load");
    expect([first.result.current, second.result.current]).toEqual(["ready", "ready"]);
  });
});

describe("sendKakaoShare", () => {
  const args = kakaoShareArgs({ url: "https://example.test/newyear/r/rat", title: "제목", imageUrl: "https://example.test/og" });

  it("두 링크가 같은 주소인 피드를 보낸다", () => {
    const sdk = fakeKakao();
    holder.Kakao = sdk;
    expect(sendKakaoShare(args)).toBe(true);
    expect(sdk.Share.sendDefault).toHaveBeenCalledExactlyOnceWith(args);
    expect(args.content.link).toEqual({ mobileWebUrl: args.content.link.webUrl, webUrl: "https://example.test/newyear/r/rat" });
  });

  it("SDK 가 없거나 던지면 거짓이다", () => {
    expect(sendKakaoShare(args)).toBe(false);
    holder.Kakao = fakeKakao(() => {
      throw new Error("등록되지 않은 도메인");
    });
    expect(sendKakaoShare(args)).toBe(false);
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
});

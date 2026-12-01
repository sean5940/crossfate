// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * ADR-0060 6절이 정한 새 공개 이름이 모두 있는지 확인한다(선례 `adr-0056-exports.test.ts`).
 * 스텁 함수(`kakaoShareArgs`·`useKakaoShare`·`inviteInputKey`)의 반환값은 여기서 단언하지 않는다. 동작은 뒤 task 의 시험과 인수 시험이 본다.
 * 시험 도움(`captureOutgoingShares` 의 카카오 문맥·`withKakaoKeyForTest`)과 `kakaoJsKey` 는 인수 시험이 머리 단언으로 쓰므로 성질까지 본다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

// jsdom 에서는 `new URL(..., import.meta.url)` 이 file 주소가 아니라서 `sqliteD1` 모듈이 불러오는 순간 던진다.
// 시험 도움 모듈(`@/test-support/epic-20261104-i2-redo`)이 그 모듈을 import 하므로 대체한다. 이 시험은 D1 을 쓰지 않는다.
vi.mock("@/lib/__tests__/sqliteD1", () => ({
  sqliteD1: () => {
    throw new Error("이 시험은 sqliteD1 을 쓰지 않는다");
  },
  tableColumns: () => {
    throw new Error("이 시험은 sqliteD1 을 쓰지 않는다");
  },
}));

import { epicI2RedoUxKey } from "../../components/epic-20261104-i2-redo-ux-key";
import { InviteFormClient, type InviteSubmitResult } from "../../components/invite/InviteFormClient";
import { MatchShareBox, ShareBar, type MatchShareBoxProps } from "../../components/ShareBar";
import { inviteInputKey, type InviteClaimResult } from "../../lib/invite/submission";
import {
  KAKAO_SDK_INTEGRITY,
  KAKAO_SDK_TIMEOUT_MS,
  KAKAO_SDK_VERSION,
  kakaoJsKey,
  kakaoShareArgs,
  type KakaoShareArgs,
} from "../../lib/share/kakao";
import { useKakaoShare, type KakaoShareStatus } from "../../lib/share/useKakaoShare";
import { inviteClientElementForTest, inviteMatchCountForTest } from "../epic-20261104-i2-redo";
import { KAKAO_TEST_JS_KEY, captureOutgoingShares, withKakaoKeyForTest } from "../share-capture";

type KakaoStub = {
  isInitialized(): boolean;
  init(key: string): void;
  Share: { sendDefault(args: unknown): void; sendScrap(args: unknown): void };
};

function kakaoOnWindow(): KakaoStub | undefined {
  return (window as unknown as { Kakao?: KakaoStub }).Kakao;
}

const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  vi.unstubAllGlobals();
});

describe("ADR-0060 6절 새 이름", () => {
  it("카카오 공유 모듈의 상수·함수가 모두 export 된다", () => {
    expect({
      version: typeof KAKAO_SDK_VERSION,
      integrity: typeof KAKAO_SDK_INTEGRITY,
      timeout: KAKAO_SDK_TIMEOUT_MS,
      kakaoJsKey: typeof kakaoJsKey,
      kakaoShareArgs: typeof kakaoShareArgs,
      useKakaoShare: typeof useKakaoShare,
    }).toEqual({
      version: "string",
      integrity: "string",
      timeout: 5000,
      kakaoJsKey: "function",
      kakaoShareArgs: "function",
      useKakaoShare: "function",
    });
  });

  it("SDK 판은 점으로 나뉜 세 숫자이고 무결성 값은 sha384 꼴이다", () => {
    expect(KAKAO_SDK_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(KAKAO_SDK_INTEGRITY).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
  });

  it("초대 제출 모듈·공유 상자·초대 폼 부품이 export 된다", () => {
    expect([typeof inviteInputKey, typeof ShareBar, typeof MatchShareBox, typeof InviteFormClient]).toEqual([
      "function",
      "function",
      "function",
      "function",
    ]);
  });

  it("타입 이름이 6절 꼴을 따른다", () => {
    expectTypeOf<KakaoShareStatus>().toEqualTypeOf<"pending" | "ready" | "unavailable">();
    expectTypeOf<KakaoShareArgs["objectType"]>().toEqualTypeOf<"feed">();
    expectTypeOf<KakaoShareArgs["content"]["link"]>().toEqualTypeOf<{ mobileWebUrl: string; webUrl: string }>();
    expectTypeOf<InviteClaimResult>().toEqualTypeOf<
      { kind: "created"; matchId: string } | { kind: "existing"; matchId: string }
    >();
    expectTypeOf<Extract<InviteSubmitResult, { ok: true }>["created"]>().toEqualTypeOf<boolean | undefined>();
    expectTypeOf<MatchShareBoxProps["kakaoKey"]>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<Parameters<typeof ShareBar>[0]["kakaoKey"]>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<Parameters<typeof ShareBar>[0]["kakaoUxKey"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf(useKakaoShare).returns.toEqualTypeOf<{ status: KakaoShareStatus; send: (args: KakaoShareArgs) => void }>();
    expectTypeOf(inviteInputKey).returns.toEqualTypeOf<Promise<string>>();
    expectTypeOf(inviteMatchCountForTest).returns.toEqualTypeOf<Promise<number>>();
  });

  it("새 UX Key 두 개가 keys.md 의 값이다", () => {
    expect([epicI2RedoUxKey("02", "share_kakao"), epicI2RedoUxKey("03", "submit_error")]).toEqual([
      "ux.epic_20261104_i2_redo.02.share_kakao",
      "ux.epic_20261104_i2_redo.03.submit_error",
    ]);
  });
});

describe("kakaoJsKey", () => {
  it("넘긴 환경에서 키를 읽고 빈 값과 없는 값은 null 이다", () => {
    expect([kakaoJsKey({ KAKAO_JS_KEY: "k1" }), kakaoJsKey({ KAKAO_JS_KEY: "" }), kakaoJsKey({})]).toEqual(["k1", null, null]);
  });
});

describe("withKakaoKeyForTest", () => {
  it("null 을 걸면 키가 없고 되돌리기 함수 뒤 앞 값으로 돌아온다", () => {
    const outer = withKakaoKeyForTest("앞-키");
    cleanups.push(outer);

    const restore = withKakaoKeyForTest(null);
    const during = kakaoJsKey();
    restore();

    expect([during, kakaoJsKey()]).toEqual([null, "앞-키"]);
  });

  it("처음에 키가 없었으면 되돌린 뒤에도 없다", () => {
    const outer = withKakaoKeyForTest(null);
    cleanups.push(outer);

    withKakaoKeyForTest("잠깐-키")();

    expect(kakaoJsKey()).toBeNull();
  });
});

describe("captureOutgoingShares 의 카카오 문맥", () => {
  it("기본(ready)은 Kakao 대역과 시험 키를 함께 넣고 restore 가 둘 다 되돌린다", () => {
    const outer = withKakaoKeyForTest(null);
    cleanups.push(outer);
    const capture = captureOutgoingShares(window, { kakao: "ready" });

    const kakao = kakaoOnWindow();
    const shape = {
      key: kakaoJsKey(),
      isInitialized: typeof kakao?.isInitialized,
      init: typeof kakao?.init,
      sendDefault: typeof kakao?.Share.sendDefault,
    };
    capture.restore();

    expect(shape).toEqual({ key: KAKAO_TEST_JS_KEY, isInitialized: "function", init: "function", sendDefault: "function" });
    expect({ kakao: "Kakao" in window, key: kakaoJsKey() }).toEqual({ kakao: false, key: null });
  });

  it("restore 는 대역을 달기 전에 있던 키와 Kakao 를 그대로 되살린다", () => {
    const outer = withKakaoKeyForTest("앞-키");
    cleanups.push(outer);
    const previousKakao = { Share: {} };
    Object.defineProperty(window, "Kakao", { configurable: true, writable: true, value: previousKakao });
    cleanups.push(() => {
      delete (window as unknown as Record<string, unknown>).Kakao;
    });

    captureOutgoingShares(window, { kakao: "ready" }).restore();

    expect({ key: kakaoJsKey(), kakao: kakaoOnWindow() === (previousKakao as unknown) }).toEqual({ key: "앞-키", kakao: true });
  });

  it("옵션 없이 불러도 ready 와 같다", () => {
    const capture = captureOutgoingShares(window);
    cleanups.push(() => capture.restore());

    expect({ key: kakaoJsKey(), init: typeof kakaoOnWindow()?.init }).toEqual({ key: KAKAO_TEST_JS_KEY, init: "function" });
  });

  it("isInitialized 는 init 전에 false, 뒤에 true 다", () => {
    const capture = captureOutgoingShares(window, { kakao: "ready" });
    cleanups.push(() => capture.restore());
    const kakao = kakaoOnWindow();

    const before = kakao?.isInitialized();
    kakao?.init(KAKAO_TEST_JS_KEY);

    expect([before, kakao?.isInitialized()]).toEqual([false, true]);
  });

  it("sendDefault 인자가 kakaoCalls 와 sent() 둘에 쌓인다", () => {
    const capture = captureOutgoingShares(window, { kakao: "ready" });
    cleanups.push(() => capture.restore());
    const args: KakaoShareArgs = {
      objectType: "feed",
      content: { title: "궁합", imageUrl: "https://crossfate.app/og.png", link: { mobileWebUrl: "https://a.test/m", webUrl: "https://a.test/w" } },
    };

    kakaoOnWindow()?.Share.sendDefault(args);

    expect(capture.kakaoCalls).toEqual([args]);
    expect(capture.sent()).toEqual([{ method: "kakao", urls: ["https://a.test/m", "https://a.test/w"] }]);
  });

  it("init_throws 는 init 이 던진다", () => {
    const capture = captureOutgoingShares(window, { kakao: "init_throws" });
    cleanups.push(() => capture.restore());

    expect(() => kakaoOnWindow()?.init(KAKAO_TEST_JS_KEY)).toThrow();
  });

  it("absent 는 키만 걸고 Kakao 를 지운다", () => {
    const capture = captureOutgoingShares(window, { kakao: "absent" });
    cleanups.push(() => capture.restore());

    expect({ kakao: "Kakao" in window, key: kakaoJsKey() }).toEqual({ kakao: false, key: KAKAO_TEST_JS_KEY });
  });

  it("script_error 는 SDK 스크립트 요소가 붙으면 error 이벤트를 보내고 restore 가 그 요소를 뗀다", async () => {
    const capture = captureOutgoingShares(window, { kakao: "script_error" });
    let restored = false;
    cleanups.push(() => {
      if (!restored) capture.restore();
    });
    const script = document.createElement("script");
    script.src = `https://t1.kakaocdn.net/kakao_js_sdk/${KAKAO_SDK_VERSION}/kakao.min.js`;
    const errored = new Promise<boolean>((resolve) => script.addEventListener("error", () => resolve(true)));

    document.head.appendChild(script);

    await expect(errored).resolves.toBe(true);
    expect("Kakao" in window).toBe(false);
    capture.restore();
    restored = true;
    expect(script.isConnected).toBe(false);
  });
});

describe("inviteClientElementForTest", () => {
  it("초대 화면과 같은 Key 의 폼을 그리고 location.assign 을 이동 없이 모은다", () => {
    const { element, navigations } = inviteClientElementForTest({
      role: "guest",
      submit: async () => ({ ok: true, matchPath: "/match/m1", created: true }),
    });

    const html = renderToStaticMarkup(element);
    location.assign("https://crossfate.app/match/m1");

    expect({
      form: html.includes('data-ux-key="ux.epic_20261104.06.invite_form"'),
      field: html.includes('data-ux-key="ux.epic_20261104.06.birth_field"'),
      submit: html.includes('data-ux-key="ux.epic_20261104.06.submit_button"'),
      navigations,
    }).toEqual({ form: true, field: true, submit: true, navigations: ["https://crossfate.app/match/m1"] });
  });
});

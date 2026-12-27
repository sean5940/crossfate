// @vitest-environment jsdom
/** 「내 사주에 든 패」 를 보내고 저장하는 단추를 본다. 기기마다 맞는 길로 글과 주소가 함께 나가야 한다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DeckShare } from "@/components/sinsal/DeckShare";
import { KAKAO_TEST_JS_KEY } from "@/test-support/kakao";

const PAGE = "https://crossfate.app/sinsal";
const TEXT = "제 사주에 든 신살은 도화살, 역마살이에요. 생년월일을 넣으면 무슨 신살이 들었는지 볼 수 있어요.";

vi.mock("@/lib/sinsal/picture", () => ({ drawHeldCards: async () => new Blob(["그림"], { type: "image/png" }) }));
vi.mock("@/lib/sinsal/explain", () => ({ isHeld: (one: { held: boolean } | undefined) => one?.held === true }));
vi.mock("@/lib/sinsal/share", () => ({ sharedCardsUrl: (page: string) => `${page}?cards=1` }));
const HELD = { dohwa: { held: true }, yeokma: { held: true } };
vi.mock("@/components/sinsal/SinsalProvider", () => ({ useSinsal: () => ({ outcome: { chart: {}, reading: { results: HELD } } }) }));

const device = (value: Partial<Record<"share" | "canShare" | "clipboard", unknown>>) => vi.stubGlobal("navigator", { userAgent: "test", ...value });
const at = (name: string) => document.querySelector<HTMLButtonElement>(`[data-ux-key="deck.${name}"]`)!;
const press = (name: string) => act(async () => at(name).click());
const status = () => document.querySelector('[role="status"]')!;
const script = () => document.querySelector('script[src*="kakao"]');
const url = `${PAGE}?cards=1`;

async function open(kakaoKey: string | null = null) {
  render(<DeckShare pageUrl={PAGE} kakaoKey={kakaoKey} ux="deck" />);
  await act(async () => undefined);
}

beforeEach(() => {
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  let made = 0;
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => `blob:picture-${(made += 1)}`, revokeObjectURL: vi.fn() }));
});

afterEach(() => {
  cleanup();
  script()?.remove();
  Reflect.deleteProperty(window, "Kakao");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("패 보내기", () => {
  it("공유 창이 없으면 무슨 글인지 알 수 있는 문장과 주소를 함께 복사한다", async () => {
    const writeText = vi.fn(async () => undefined);
    device({ clipboard: { writeText } });
    await open();
    await press("send");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(`${TEXT}\n${url}`);
    expect(status().textContent).toBe("복사했어요. 대화방에 붙여 넣으면 돼요.");
  });

  it("주소 복사는 주소만 복사한다", async () => {
    const writeText = vi.fn(async () => undefined);
    device({ clipboard: { writeText } });
    await open();
    await press("copy");
    expect(writeText).toHaveBeenCalledExactlyOnceWith(url);
  });

  it("파일을 받는 기기에서도 공유 창에 글과 주소만 넘긴다", async () => {
    const share = vi.fn(async () => undefined);
    device({ share, canShare: () => true });
    await open();
    expect(at("save").disabled).toBe(false);
    await press("send");
    expect(share).toHaveBeenCalledExactlyOnceWith({ text: TEXT, url });
  });

  it("카카오톡은 눌러야 받고 받지 못하면 공유 창으로 넘어간다", async () => {
    const share = vi.fn(async () => undefined);
    device({ share, canShare: () => false });
    await open(KAKAO_TEST_JS_KEY);
    expect(script()).toBeNull();
    await press("send");
    expect([script() === null, at("send").getAttribute("aria-disabled"), share.mock.calls.length]).toEqual([false, "true", 0]);
    await act(async () => void script()!.dispatchEvent(new Event("error")));
    expect(share).toHaveBeenCalledExactlyOnceWith({ text: TEXT, url });
    expect(at("send").hasAttribute("aria-disabled")).toBe(false);
  });
});

it("그림 저장은 저장이 막힌 앱에서도 길게 누를 수 있게 그림을 화면에 띄운다", async () => {
  device({});
  await open();
  expect(document.querySelector("img")).toBeNull();
  await press("save");
  const picture = document.querySelector("img")!;
  expect([picture.getAttribute("src")!.startsWith("blob:"), picture.alt]).toEqual([true, "내 사주에 든 패 둘: 도화살, 역마살"]);
  expect([...document.querySelectorAll('[role="status"]')].map((one) => one.textContent)).toEqual(["", "그림을 만들었어요. 저장되지 않았으면 아래 그림을 길게 눌러 저장해 주세요."]);
});

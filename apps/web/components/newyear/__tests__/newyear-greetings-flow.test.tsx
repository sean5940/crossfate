// @vitest-environment jsdom
/** 인사말을 복사하고 연하장으로 넘겨 받는 두 브라우저 부품을 눌러 본다. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/newyear/card-picture", () => ({ drawCardPicture: vi.fn(async () => new Blob(["그림"], { type: "image/png" })) }));

import { CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { NewyearCard, type CardAnimal } from "@/components/newyear/NewyearCard";
import cardCopy from "@/i18n/newyear-card.json";
import { drawCardPicture } from "@/lib/newyear/card-picture";
import { CARD_LIMITS } from "@/lib/newyear/card-scene";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

const TO_NAMES = { parent: "어른께", friend: "친구에게", child: "아이에게" };
const animal = (slug: CardAnimal["slug"], branch: number, name: string): CardAnimal => ({
  slug,
  name,
  tile: name,
  asset: kitAssetOfBranch(branch),
  alt: name,
  path: `/newyear/ddi/${slug}`,
  greetings: { parent: `${name} 어른 글`, friend: `${name} 친구 글`, child: `${name} 아이 글` },
});

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.location.hash = "";
});

describe("연하장", () => {
  const open = (hash: string) => {
    window.location.hash = hash;
    render(
      <NewyearCard
        copy={cardCopy.ko}
        toNames={TO_NAMES}
        animals={[animal("tiger", 2, "호랑이"), animal("goat", 7, "양")]}
        lines={[{ id: "boss1", to: "parent", text: "이끌어 주셔서 고맙습니다." }]}
        hubPath="/newyear/ddi"
        more={{ href: "/newyear/greetings", label: "다른 인사말 고르기" }}
        address="crossfate.app/newyear/card"
        limits={CARD_LIMITS.ko}
      />,
    );
  };
  const text = () => (screen.getByLabelText(cardCopy.ko.form.text) as HTMLTextAreaElement).value;
  const sent = async () => {
    await act(async () => fireEvent.click(screen.getByText(cardCopy.ko.send.text)));
    return writeText.mock.lastCall?.[0] ?? "";
  };
  /** 보낸 글의 끝이다. 주소에는 착지 기록이 받는 표지 둘만 붙는다. */
  const sentTo = (path: string) => new RegExp(`\\n${window.location.origin}${path}\\?utm_source=card_share&utm_medium=share$`);
  const checkedAnimals = () => [...document.querySelectorAll<HTMLInputElement>('input[name$="-ddi"]')].filter((input) => input.checked).length;

  it("고른 글로 열리고 받는 사람만 바꿔도 띠를 고른 것으로 치지 않는다", async () => {
    open("#any-parent-boss1");
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
    expect(checkedAnimals()).toBe(0);
    expect(await sent()).toMatch(sentTo("/newyear/ddi"));
    fireEvent.click(screen.getByLabelText("친구에게"));
    // 말높이가 달라 띠의 인사말로 바뀐다. 어른께로 돌아오면 고른 글이 다시 나온다.
    expect(text()).toBe("양 친구 글");
    expect(checkedAnimals()).toBe(0);
    expect(await sent()).toMatch(sentTo("/newyear/ddi"));
    expect(screen.getByText(cardCopy.ko.send.addressAny)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("어른께"));
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
  });

  it("띠를 고르면 글은 남고 그 띠의 주소를 보낸다", async () => {
    open("#any-parent-boss1");
    fireEvent.click(screen.getByLabelText("호랑이"));
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
    expect(checkedAnimals()).toBe(1);
    expect(await sent()).toMatch(sentTo("/newyear/ddi/tiger"));
  });

  it.each([
    ["#any-parent-nothing9", "양 어른 글", 0],
    ["#any-friend-boss1", "양 친구 글", 0],
    ["#tiger-friend", "호랑이 친구 글", 1],
    ["", "양 어른 글", 0],
    ["#cat-friend", "양 친구 글", 0],
  ])("%s 로 열면 띠의 인사말이 나온다", (hash, expected, checked) => {
    open(hash);
    expect(text()).toBe(expected);
    expect(checkedAnimals()).toBe(checked);
  });
});

describe("연하장 보내기", () => {
  const { send, form } = cardCopy.ko;
  const share = vi.fn<(data: ShareData) => Promise<void>>();
  const press = (label: string) => act(async () => fireEvent.click(screen.getByText(label)));
  const status = () => screen.getByRole("status").textContent;

  const open = () =>
    render(
      <NewyearCard
        copy={cardCopy.ko}
        toNames={TO_NAMES}
        animals={[animal("tiger", 2, "호랑이"), animal("goat", 7, "양")]}
        lines={[]}
        hubPath="/newyear/ddi"
        more={null}
        address="crossfate.app/newyear/card"
        limits={CARD_LIMITS.ko}
      />,
    );
  /** 공유 창이 있는 기기를 흉내 낸다. */
  const withShareSheet = () => {
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
  };

  beforeEach(() => {
    share.mockReset().mockResolvedValue(undefined);
    vi.mocked(drawCardPicture).mockClear();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    URL.createObjectURL = vi.fn(() => "blob:card");
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "canShare");
  });

  it("공유 창이 없으면 그림을 남기고 글과 주소를 한 번 복사했다고 알린다", async () => {
    open();
    await press(send.image);
    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText.mock.lastCall?.[0]).toMatch(/^새해 복 많이 받으세요\n양 어른 글\nhttp.*\/newyear\/ddi\?/);
    expect(status()).toBe(send.sent);
    expect(screen.getByAltText(send.savedAlt)).toBeTruthy();
  });

  it("공유 창이 없고 복사도 막히면 복사했다고 말하지 않고 그림만 남긴다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    open();
    await press(send.image);
    expect(status()).toBe(send.saved);
    expect(screen.getByAltText(send.savedAlt)).toBeTruthy();
  });

  it("「그림 저장」 은 복사하지 않는다", async () => {
    open();
    await press(send.save);
    expect(writeText).not.toHaveBeenCalled();
    expect(status()).toBe(send.saved);
  });

  it.each([
    ["보내면", undefined],
    ["닫으면", new DOMException("닫음", "AbortError")],
  ])("공유 창이 있으면 그리기와 창 열기에 앞서 복사하고 %s 복사해 두었다고 알린다", async (_, closed) => {
    if (closed !== undefined) share.mockRejectedValue(closed);
    withShareSheet();
    open();
    await press(send.image);
    const [copied] = writeText.mock.invocationCallOrder;
    expect(copied).toBeLessThan(vi.mocked(drawCardPicture).mock.invocationCallOrder[0]!);
    expect(copied).toBeLessThan(share.mock.invocationCallOrder[0]!);
    expect(writeText).toHaveBeenCalledOnce();
    // 그림과 글과 주소를 모두 넘긴다.
    expect(share.mock.lastCall?.[0]).toMatchObject({ files: [expect.any(File)], text: expect.stringContaining("양 어른 글"), url: expect.stringContaining("/newyear/ddi?") });
    expect(status()).toBe(send.shared);
    expect(screen.queryByAltText(send.savedAlt)).toBeNull();
  });

  it("공유 창이 있어도 복사가 막혔으면 아무 말도 하지 않는다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    withShareSheet();
    open();
    await press(send.image);
    expect(share).toHaveBeenCalledOnce();
    expect(status()).toBe("");
  });

  it("보낸 뒤 글을 고치면 옛 그림과 안내를 내린다", async () => {
    open();
    await press(send.image);
    fireEvent.change(screen.getByLabelText(form.text), { target: { value: "고친 글" } });
    expect(status()).toBe("");
    expect(screen.queryByAltText(send.savedAlt)).toBeNull();
  });

  it("나가는 주소와 화면 주소와 분석에 적은 글과 이름이 없다", async () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    withShareSheet();
    open();
    fireEvent.change(screen.getByLabelText(form.text), { target: { value: "외할머니께" } });
    fireEvent.change(document.querySelector('input[type="text"]')!, { target: { value: "지은" } });
    await press(send.image);
    await press(send.text);
    const urls = [...share.mock.calls.map(([data]) => data.url ?? ""), writeText.mock.lastCall?.[0].split("\n").at(-1) ?? ""];
    expect(urls).toHaveLength(3);
    for (const url of urls) expect([...new URL(url).searchParams.keys()], url).toEqual(["utm_source", "utm_medium"]);
    for (const seen of [...urls, window.location.href, JSON.stringify(gtag.mock.calls)]) expect(decodeURIComponent(seen)).not.toMatch(/외할머니께|지은/);
    // 글은 사용자가 고른 앱으로만 나간다.
    expect(share.mock.lastCall?.[0].text).toContain("외할머니께\n지은");
  });

  it("보내는 조각은 고르는 칸 뒤, 인사말 앞에 있고 채운 버튼은 하나다", () => {
    open();
    const image = screen.getByText(send.image);
    const follows = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    expect(follows(screen.getByText(form.style), image)).toBe(true);
    expect(follows(image, screen.getByLabelText(form.text))).toBe(true);
    expect([...document.querySelectorAll("button, a")].filter((one) => one.className.includes("bg-(--kr-hongwha)"))).toEqual([image]);
  });
});

describe("복사", () => {
  const open = () =>
    render(
      <CopyBoard words={{ copied: "복사했어요", failed: "복사하지 못했어요" }}>
        {["a1", "a2"].map((id) => (
          <div key={id}>
            <p id={id}>글 {id}</p>
            <CopyFailed lineId={id} />
            <CopyLine lineId={id} label={`복사 ${id}`} uxKey={id} className="" />
          </div>
        ))}
      </CopyBoard>,
    );

  it("글만 복사하고 누른 단추만 2초 동안 바뀐다", async () => {
    vi.useFakeTimers();
    open();
    await act(async () => fireEvent.click(screen.getByText("복사 a1")));
    expect(writeText).toHaveBeenCalledExactlyOnceWith("글 a1");
    expect(screen.getByRole("status").textContent).toBe("복사했어요");
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["복사했어요", "복사 a2"]);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["복사 a1", "복사 a2"]);
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("막히면 그 글을 고른 채로 두고 그 글 아래에만 알린다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    open();
    await act(async () => fireEvent.click(screen.getByText("복사 a2")));
    expect(window.getSelection()?.toString()).toBe("글 a2");
    expect(screen.getAllByText("복사하지 못했어요")).toHaveLength(2);
    expect(document.getElementById("a2")?.nextElementSibling?.textContent).toBe("복사하지 못했어요");
    expect(screen.getByText("복사 a2")).toBeTruthy();
  });
});

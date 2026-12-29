// @vitest-environment jsdom
/** 인사말을 복사하고 연하장으로 넘겨 받는 두 브라우저 부품을 눌러 본다. */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("@/lib/newyear/card-picture", () => ({ drawCardPicture: vi.fn(async () => new Blob(["그림"], { type: "image/png" })) }));

import { CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { GreetingAbroad } from "@/components/newyear/GreetingAbroad";
import { GreetingSheet } from "@/components/newyear/GreetingSheet";
import { CARD_FRAME, NewyearCard, type CardAnimal } from "@/components/newyear/NewyearCard";
import { abroadGreetings, KO_GREETINGS } from "@/content/newyear-greetings";
import cardCopy from "@/i18n/newyear-card.json";
import { drawCardPicture } from "@/lib/newyear/card-picture";
import { CARD_LIMITS } from "@/lib/newyear/card-scene";
import { greetingTime } from "@/server/newyear/greeting-season";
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
        locale="ko"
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

  describe("아래에 펼친 카드", () => {
    const scrollTo = vi.fn();
    const part = (name: string) => within(document.querySelector<HTMLElement>(`[data-ux-key="ux.newyear_card.01.${name}"]`)!);
    const checkedStyle = () => screen.getAllByRole<HTMLInputElement>("radio").find((one) => one.name.endsWith("-style") && one.checked)?.closest("label")?.textContent;
    const { styles, reset, restore, text: field } = cardCopy.ko.form;
    const { use, put } = cardCopy.ko.shelf;
    const useCard = (name: string) => fireEvent.click(part("shelf").getByRole("button", { name: `${name}, ${use}` }));
    const edit = (value: string) => fireEvent.change(screen.getByLabelText(field), { target: { value } });

    beforeEach(() => {
      scrollTo.mockReset();
      vi.stubGlobal("scrollTo", scrollTo);
    });

    it.each([
      ["단추를", () => useCard("양")],
      ["그림을", () => fireEvent.click(part("shelf").getAllByRole("img")[1]!)],
    ])("%s 누르면 그 카드가 모양까지 맨 위에 올라가고 초점이 바뀐 카드로 간다", async (_, press) => {
      open("#any-friend");
      expect(checkedStyle()).toBe(styles.jogak);
      press();
      expect([text(), checkedAnimals(), checkedStyle()]).toEqual(["양 어른 글", 1, styles.jagae]);
      expect(document.activeElement?.closest("[data-newyear-card]")).not.toBeNull();
      expect(document.activeElement?.getAttribute("aria-label")).toBe("양 인형이 든 2027년 연하장. 새해 복 많이 받으세요. 양 어른 글");
      expect(scrollTo.mock.calls).toEqual([[{ top: 0, behavior: "smooth" }]]);
      expect(await sent()).toMatch(sentTo("/newyear/ddi/goat"));
    });

    it("인사말을 카드에 넣으면 띠와 받는 사람도 바뀌고 모양은 그대로다", () => {
      open("");
      fireEvent.click(screen.getByLabelText(styles.jagae));
      const line = part("shelf_texts").getByText("호랑이 친구 글");
      fireEvent.click(within(line.closest("li")!).getByRole("button", { name: `호랑이, ${put}`, hidden: true }));
      expect([text(), checkedAnimals(), checkedStyle()]).toEqual(["호랑이 친구 글", 1, styles.jagae]);
      expect(screen.getByLabelText<HTMLInputElement>("친구에게").checked).toBe(true);
      expect(scrollTo).toHaveBeenCalledOnce();
    });

    it("고쳐 쓰던 글은 다른 카드를 거듭 고르고 고쳐도 하나도 잃지 않는다", () => {
      open("");
      const back = () => {
        fireEvent.click(screen.getByText(restore));
        return text();
      };
      edit("외할머니께 쓴 글");
      expect(screen.queryByText(restore)).toBeNull();
      useCard("호랑이");
      expect(text()).toBe("호랑이 어른 글");
      edit("호랑이 어른 글!");
      useCard("양");
      expect([text(), back(), back(), back()]).toEqual(["양 어른 글", "호랑이 어른 글!", "외할머니께 쓴 글", "호랑이 어른 글!"]);
      expect(checkedAnimals()).toBe(1);
      fireEvent.click(screen.getByText(reset));
      expect([text(), back(), back()]).toEqual(["양 어른 글", "호랑이 어른 글!", "외할머니께 쓴 글"]);
    });

    it("간직한 글이 하나뿐이면 되돌린 뒤에 그 단추가 사라진다", () => {
      open("");
      edit("외할머니께 쓴 글");
      useCard("호랑이");
      fireEvent.click(screen.getByText(restore));
      expect(text()).toBe("외할머니께 쓴 글");
      expect(screen.queryByText(restore)).toBeNull();
    });

    it("비워 둔 글은 되돌릴 글로 치지 않는다", () => {
      open("");
      edit("  ");
      useCard("호랑이");
      expect(screen.queryByText(restore)).toBeNull();
    });

    it("인사말 화면에서 골라 온 글이 있어도 누른 카드의 글을 쓰고 받는 사람을 바꿨다 돌아와도 그렇다", () => {
      open("#any-parent-boss1");
      useCard("호랑이");
      expect(text()).toBe("호랑이 어른 글");
      fireEvent.click(screen.getByLabelText("친구에게"));
      fireEvent.click(screen.getByLabelText("어른께"));
      expect(text()).toBe("호랑이 어른 글");
    });

    it("움직임을 줄이라고 한 기기에서는 곧바로 맨 위로 간다", () => {
      vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(prefers-reduced-motion: reduce)" }));
      open("");
      useCard("양");
      expect(scrollTo.mock.calls).toEqual([[{ top: 0, behavior: "instant" }]]);
    });
  });
});

describe("연하장 보내기", () => {
  const { send, form } = cardCopy.ko;
  const share = vi.fn<(data: ShareData) => Promise<void>>();
  /** 「그림으로 보내기」 는 카드 아래와 폼 끝에 하나씩 있다. 앞의 것이 카드 아래다. */
  const first = (label: string) => screen.getAllByText(label)[0]!;
  const press = (label: string) => act(async () => fireEvent.click(first(label)));
  const below = () => document.querySelector<HTMLButtonElement>('[data-ux-key="ux.newyear_card.01.send_image_below"]')!;
  /** 안내 칸은 카드 아래와 폼 끝에 하나씩 있고 누른 단추 쪽에만 글이 있다. */
  const statuses = () => screen.getAllByRole("status").map((one) => one.textContent);
  const status = () => statuses().join("");
  const follows = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  const open = () =>
    render(
      <NewyearCard
        locale="ko"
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

  it("공유 창이 없고 복사도 막히면 그림 아래에 글과 주소를 적어 손으로 복사하게 한다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    open();
    await press(send.image);
    expect(status()).toContain(send.saved);
    expect(status()).not.toContain(send.sent);
    expect(screen.getByAltText(send.savedAlt)).toBeTruthy();
    expect(screen.getByText(send.copyFailed)).toBeTruthy();
    expect(status()).toMatch(/양 어른 글\nhttp.*\/newyear\/ddi\?utm_source=card_share&utm_medium=share$/);
    // 주소가 나가지 않았다.
    expect(screen.queryByText(send.addressAny)).toBeNull();
  });

  it("「그림 저장」 은 복사하지 않는다", async () => {
    open();
    expect(screen.getByText(send.addressAny)).toBeTruthy();
    await press(send.save);
    expect(writeText).not.toHaveBeenCalled();
    expect(status()).toBe(send.saved);
    // 그림만 만들었으므로 주소가 함께 간다고 말하지 않는다.
    expect(screen.queryByText(send.addressAny)).toBeNull();
  });

  it("그리는 동안 거듭 눌러도 한 번만 나가고 공유 창이 떠 있는 동안에는 풀려 있다", async () => {
    let drawn: (picture: Blob) => void = () => {};
    vi.mocked(drawCardPicture).mockImplementationOnce(() => new Promise((done) => (drawn = done)));
    share.mockReturnValue(new Promise(() => {}));
    withShareSheet();
    open();
    await press(send.image);
    const locked = [first(send.image), screen.getByText(send.save), below()] as HTMLButtonElement[];
    for (const button of locked) {
      expect([button.getAttribute("aria-disabled"), button.getAttribute("aria-busy"), button.disabled]).toEqual(["true", "true", false]);
      await act(async () => fireEvent.click(button));
    }
    await act(async () => drawn(new Blob(["그림"], { type: "image/png" })));
    expect(drawCardPicture).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledOnce();
    expect(share).toHaveBeenCalledOnce();
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
    for (const button of locked) expect(button.getAttribute("aria-disabled")).toBeNull();
  });

  /** 안내가 접히면 글 칸이 `shift` 만큼 밀린 것으로 꾸민다. */
  const shiftField = (shift: number) => {
    const field = screen.getByLabelText(form.text);
    const moved = () => (screen.queryByAltText(send.savedAlt) === null ? shift : 0);
    vi.spyOn(field, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 400 + moved(), 300, 150));
  };

  it.each([
    ["글", () => screen.getByLabelText(form.text), -262, [[{ top: -262, behavior: "instant" }]]],
    ["이름", () => document.querySelector('input[type="text"]')!, -262, [[{ top: -262, behavior: "instant" }]]],
    ["브라우저가 스스로 되돌린 뒤의 글", () => screen.getByLabelText(form.text), 0, []],
  ])("%s 칸을 고쳐 위쪽 그림이 접히면 밀린 만큼만 화면을 되돌린다", async (_, target, shift, calls) => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    open();
    await press(send.save);
    shiftField(shift);
    fireEvent.change(target(), { target: { value: "고친 글" } });
    expect(screen.queryByAltText(send.savedAlt)).toBeNull();
    expect(scrollBy.mock.calls).toEqual(calls);
  });

  it.each([
    ["띠", "호랑이"],
    ["받는 사람", "친구에게"],
    ["모양", form.styles.jagae],
  ])("%s 칸을 눌러 카드 아래의 그림이 접힐 때도 밀린 만큼 화면을 되돌린다", async (_, label) => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    open();
    await press(send.save);
    shiftField(-262);
    fireEvent.click(screen.getByLabelText(label));
    expect(screen.queryByAltText(send.savedAlt)).toBeNull();
    expect(scrollBy.mock.calls).toEqual([[{ top: -262, behavior: "instant" }]]);
  });

  it("이름 칸 아래의 테두리 단추도 같은 그림을 보내고 안내는 누른 단추 아래에 나온다", async () => {
    open();
    const nameBox = document.querySelector('input[type="text"]')!;
    fireEvent.change(nameBox, { target: { value: "지은" } });
    expect(below().textContent).toBe(send.image);
    expect(below().className).not.toContain("bg-(--kr-hongwha)");
    expect(follows(nameBox, below())).toBe(true);
    await act(async () => fireEvent.click(below()));
    expect(statuses()).toEqual(["", send.sent]);
    expect(writeText.mock.lastCall?.[0]).toContain("양 어른 글\n지은\n");
    await press(send.text);
    expect(statuses()).toEqual(["", send.copied]);
    await press(send.image);
    expect(statuses()).toEqual([send.sent, ""]);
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

  describe("아래에 펼친 카드를 고르면", () => {
    const useTiger = () => fireEvent.click(screen.getByRole("button", { name: `호랑이, ${cardCopy.ko.shelf.use}` }));
    const text = () => (screen.getByLabelText(form.text) as HTMLTextAreaElement).value;

    beforeEach(() => void vi.spyOn(window, "scrollTo").mockImplementation(() => {}));

    it("앞서 만든 그림과 안내를 내린다", async () => {
      open();
      await press(send.save);
      expect(screen.getByAltText(send.savedAlt)).toBeTruthy();
      useTiger();
      expect(status()).toBe("");
      expect(screen.queryByAltText(send.savedAlt)).toBeNull();
    });

    it("그리는 동안에는 바꾸지 않아 화면과 다른 카드가 나가지 않는다", async () => {
      let drawn: (picture: Blob) => void = () => {};
      vi.mocked(drawCardPicture).mockImplementationOnce(() => new Promise((done) => (drawn = done)));
      withShareSheet();
      open();
      await press(send.image);
      useTiger();
      expect(text()).toBe("양 어른 글");
      await act(async () => drawn(new Blob(["그림"], { type: "image/png" })));
      expect(share.mock.lastCall?.[0].text).toContain("양 어른 글");
      useTiger();
      expect(text()).toBe("호랑이 어른 글");
    });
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

  it("보내는 단추는 카드 바로 아래, 고르는 칸 앞에 있고 채운 버튼은 하나다", () => {
    open();
    const image = first(send.image);
    expect(follows(document.querySelector("[data-newyear-card]")!, image)).toBe(true);
    expect(follows(image, screen.getByText(form.ddi))).toBe(true);
    expect([...document.querySelectorAll("button, a")].filter((one) => one.className.includes("bg-(--kr-hongwha)"))).toEqual([image]);
  });

  /** 처음 온 태국 손님이 이 화면에서 누를 것을 하나도 보지 못했다. 카드가 화면을 다 채우고 쿠키 안내가 그 아래를 가렸다. */
  it.each([
    [360, 640, 159],
    [390, 664, 141],
    [360, 780, 159],
    [430, 932, 123],
  ])("폭 %i, 높이 %i 에서 쿠키 안내가 떠 있어도 보내는 단추가 첫 화면에 다 보인다", (width, svh, banner) => {
    const rest = Number(/(?:^| )\[--card-rest:(\d+)px\]/.exec(CARD_FRAME)![1]);
    const [, least, scale] = /w-\[clamp\((\d+)px,calc\(\(100svh-var\(--card-rest\)\)\*([\d.]+)\),100%\)\]/.exec(CARD_FRAME)!;
    const card = Math.max(Number(least), Math.min((svh - rest) * Number(scale), width - 32)) / 0.8;
    // 머리줄, 제목, 카드, 틈, 조각의 여백, 단추를 더한 값이다.
    expect(56 + 52 + card + 8 + 12 + 56).toBeLessThanOrEqual(svh - banner);
  });
});

describe("복사", () => {
  const open = () =>
    render(
      <CopyBoard words={{ copied: "복사했어요", failed: "복사하지 못했어요" }} next={{ href: "/newyear", label: "내 신년 운세 보기", uxKey: "next" }}>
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

describe("복사한 뒤에 이어지는 길", () => {
  const TIME = greetingTime(new Date("2026-12-31T21:00:00+09:00"));
  const copy = (id: string) => act(async () => fireEvent.click(document.querySelector(`button[aria-describedby="${id}"]`)!));
  const nexts = () => [...document.querySelectorAll<HTMLAnchorElement>('[data-ux-key="ux.newyear_greetings.01.next"]')];

  it("마지막으로 복사한 글 아래에 하나만 나오고 「복사했어요」가 지워져도 남는다", async () => {
    vi.useFakeTimers();
    render(<GreetingSheet locale="ko" copy={KO_GREETINGS} time={TIME} />);
    expect(nexts()).toEqual([]);
    await copy("all1");
    expect(nexts().map((link) => [link.textContent, link.getAttribute("href")])).toEqual([["내 신년 운세 보기", "/newyear"]]);
    act(() => vi.advanceTimersByTime(60_000));
    expect(nexts()).toHaveLength(1);
    await copy("boss4");
    expect(nexts().map((link) => link.closest("li")?.contains(document.getElementById("boss4")))).toEqual([true]);
  });

  it("상을 당한 분께 보내는 글을 복사하면 앞의 링크도 사라진다", async () => {
    render(<GreetingSheet locale="ko" copy={KO_GREETINGS} time={TIME} />);
    await copy("boss4");
    for (const { id } of KO_GREETINGS.care.lines) {
      await copy(id);
      expect(writeText).toHaveBeenLastCalledWith(document.getElementById(id)?.textContent);
      expect(nexts(), id).toEqual([]);
    }
  });

  it("복사가 막히면 나오지 않는다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    render(<GreetingSheet locale="ko" copy={KO_GREETINGS} time={TIME} />);
    await copy("all1");
    expect(nexts()).toEqual([]);
  });

  it.each([
    ["en", "See my New Year fortune"],
    ["ja", "自分の新年の運勢を見る"],
    ["zh-hant", "看我的新年運勢"],
    ["th", "ดูดวงปีใหม่ของฉัน"],
  ] as const)("%s 쪽도 그 언어의 신년 운세로 잇는다", async (locale, label) => {
    const greetings = abroadGreetings(locale);
    render(<GreetingAbroad locale={locale} copy={greetings} time={TIME} />);
    for (const id of [greetings.hero.id, greetings.blocks.flatMap(({ lines }) => lines ?? [])[0]!.id]) {
      await copy(id);
      expect(nexts().map((link) => [link.textContent, link.getAttribute("href")]), id).toEqual([[label, `/${locale}/newyear`]]);
    }
  });
});

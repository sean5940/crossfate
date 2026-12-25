// @vitest-environment jsdom
/** 인사말을 복사하고 연하장으로 넘겨 받는 두 브라우저 부품을 눌러 본다. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { NewyearCard, type CardAnimal } from "@/components/newyear/NewyearCard";
import cardCopy from "@/i18n/newyear-card.json";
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
  const checkedAnimals = () => [...document.querySelectorAll<HTMLInputElement>('input[name$="-ddi"]')].filter((input) => input.checked).length;

  it("고른 글로 열리고 받는 사람만 바꿔도 띠를 고른 것으로 치지 않는다", async () => {
    open("#any-parent-boss1");
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
    expect(checkedAnimals()).toBe(0);
    expect(await sent()).toMatch(/\/newyear\/ddi$/);
    fireEvent.click(screen.getByLabelText("친구에게"));
    // 말높이가 달라 띠의 인사말로 바뀐다. 어른께로 돌아오면 고른 글이 다시 나온다.
    expect(text()).toBe("양 친구 글");
    expect(checkedAnimals()).toBe(0);
    expect(await sent()).toMatch(/\/newyear\/ddi$/);
    expect(screen.getByText(cardCopy.ko.send.addressAny)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("어른께"));
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
  });

  it("띠를 고르면 글은 남고 그 띠의 주소를 보낸다", async () => {
    open("#any-parent-boss1");
    fireEvent.click(screen.getByLabelText("호랑이"));
    expect(text()).toBe("이끌어 주셔서 고맙습니다.");
    expect(checkedAnimals()).toBe(1);
    expect(await sent()).toMatch(/\/newyear\/ddi\/tiger$/);
  });

  it.each([
    ["#any-parent-nothing9", "양 어른 글", 0],
    ["#any-friend-boss1", "양 친구 글", 0],
    ["#tiger-friend", "호랑이 친구 글", 1],
    ["", "양 어른 글", 1],
  ])("%s 로 열면 띠의 인사말이 나온다", (hash, expected, checked) => {
    open(hash);
    expect(text()).toBe(expected);
    expect(checkedAnimals()).toBe(checked);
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

// @vitest-environment jsdom
/** 1,000원 소원지를 쓰는 세 걸음과 결제창이 닫힌 뒤를 본다. 결제창과 서버는 가짜다. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { WishOrder, type WishPayReturn } from "@/components/wish/WishOrder";
import lines from "@/content/wish/lines.ko.json";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

import { BODY, KEY, copy, fakeServer, noCanvas } from "./support";

const moved = vi.hoisted(() => ({ to: [] as string[], window: async (): Promise<{ kind: string }> => ({ kind: "cancelled" }), asked: [] as unknown[] }));
vi.mock("../open-page", () => ({ openPage: (path: string) => moved.to.push(path) }));
vi.mock("@/components/global-launch/payment-window", () => ({
  getPaymentWindowOpener: () => ({
    open: async (params: unknown) => {
      moved.asked.push(params);
      return moved.window();
    },
  }),
}));

const START = { key: KEY, checkout: { storeId: "s", channelKey: "c", paymentId: "pay-1", orderName: "소원지 1장 걸기", totalAmount: 1000, currency: "KRW", redirectUrl: "/r", customData: "{}" } };
const seen = () => document.body.textContent ?? "";
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const press = (name: string | RegExp) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); await vi.advanceTimersByTimeAsync(50); });
const type = (text: string) => act(async () => { fireEvent.change(document.querySelector("#wish-text")!, { target: { value: text } }); });
const draft = () => JSON.parse(sessionStorage.getItem("wish:draft") ?? "null");

async function open({ ownOpen = true, back = null }: { ownOpen?: boolean; back?: WishPayReturn } = {}) {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <WishOrder copy={copy} lines={lines} ownOpen={ownOpen} back={back} />
    </I18nProvider>,
  );
  await wait(0);
}
const save = (over: object = {}) => sessionStorage.setItem("wish:draft", JSON.stringify({ text: BODY, carried: false, whom: 2, open: false, key: null, ...over }));

async function toPay() {
  save();
  await open({ back: null });
  await press(copy.order.next);
  await press(copy.order.next);
}
async function fillAndPay() {
  const [name, phone, email] = [...document.querySelectorAll<HTMLInputElement>("input:not([type=checkbox])")];
  await act(async () => {
    fireEvent.change(name!, { target: { value: "홍길동" } });
    fireEvent.change(phone!, { target: { value: "01012345678" } });
    fireEvent.change(email!, { target: { value: "me@example.com" } });
    fireEvent.click(document.querySelector("input[type=checkbox]")!);
  });
  await press(copy.pay.button);
}

const heading = () => screen.getByRole("heading", { level: 1 });
/** 뒤로·앞으로 가기로 그 걸음에 온다. */
const popTo = (wishStep?: number) => act(async () => { fireEvent(window, new PopStateEvent("popstate", { state: wishStep === undefined ? null : { wishStep } })); });

beforeEach(() => {
  noCanvas();
  vi.useFakeTimers();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/bell/wish");
  window.scrollTo = () => {};
  Object.assign(moved, { to: [], asked: [], window: async () => ({ kind: "cancelled" }) });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("첫째 걸음", () => {
  it("누구 앞인지 고르기 전에는 그것만 묻고 고르면 띠를 묻는다. 고른 띠는 저장하지 않는다", async () => {
    await open();
    expect(document.querySelector("#wish-text")).toBeNull();
    await press("엄마");
    expect(seen()).toContain(copy.order.ask["2"]);
    await press("토끼띠");
    expect(seen()).toContain(lines.zodiac[3]![0]);
    expect(Object.keys(draft())).toEqual(["text", "carried", "from", "whom", "open", "key"]);
    expect(JSON.stringify(draft())).not.toContain("띠");
  });

  it("우리 집은 띠를 묻지 않고 지어 둔 문장을 바로 보인다", async () => {
    await open();
    await press("우리 집");
    expect(seen()).toContain(copy.order.homeLines);
    expect(document.querySelector("#wish-zodiac")).toBeNull();
  });

  it("지어 둔 문장끼리는 바로 바꾸고 직접 쓴 글은 먼저 묻는다", async () => {
    await open();
    await press("우리 집");
    const [one, two] = lines.home as [string, string];
    await press(one);
    await press(two);
    expect(draft().text).toBe(two);
    await type(BODY);
    await press(one);
    expect(seen()).toContain(copy.order.swap);
    await press(copy.order.swapNo);
    expect(draft().text).toBe(BODY);
    await press(one);
    await press(copy.order.swapYes);
    expect(draft().text).toBe(one);
  });

  it("무료 소원지에서 가져온 글은 누구 앞인지 고르기 전에도 보이고 고르지 않으면 넘어가지 않는다", async () => {
    save({ whom: null, open: null, carried: true });
    await open();
    expect(seen()).toContain(copy.order.carried);
    await press(copy.order.next);
    expect(screen.getByRole("alert").textContent).toBe(copy.order.whomMissing);
  });

  it.each([
    ["", copy.order.textMissing],
    ["010-1234-5678", copy.refused.contact],
    ["이제 그만 죽고 싶다", `${copy.refused.care}${copy.refused.careNote}`],
  ])("%j 는 넘어가지 않고 까닭을 칸 바로 아래에 적는다", async (text, reason) => {
    save({ text });
    await open();
    if (text === "") await press(copy.order.skip);
    await press(copy.order.next);
    expect(screen.getByRole("alert").textContent).toBe(reason);
    expect(document.activeElement?.id).toBe("wish-text");
  });
});

describe("둘째 걸음", () => {
  const toRead = async (text: string, ownOpen = true) => {
    save({ text, open: null });
    await open({ ownOpen });
    await press(copy.order.next);
  };

  it("고르지 않으면 넘어가지 않는다", async () => {
    await toRead(BODY);
    await press(copy.order.next);
    expect(screen.getByRole("alert").textContent).toBe(copy.order.howMissing);
  });

  it.each([
    [lines.home[0]!, false, copy.order.openReady, true],
    [BODY, true, copy.order.openOwn, true],
    [BODY, false, copy.order.openClosed, false],
    ["할머니 수술이 잘 끝나기를", true, copy.order.openSick, false],
  ])("%s, 고쳐 쓴 글 받기 %s 이면 펴서 걸기 아래 글이 맞고 넘어가는지도 맞다", async (text, ownOpen, note, passes) => {
    await toRead(text, ownOpen);
    await press(/^펴서 걸기/);
    expect(seen()).toContain(note);
    await press(copy.order.next);
    expect(seen().includes(copy.pay.title)).toBe(passes);
  });
});

describe("셋째 걸음", () => {
  it("칸과 확인을 채우기 전에는 서버로 아무것도 보내지 않는다", async () => {
    const asked = fakeServer({ "/": START });
    await toPay();
    await press(copy.pay.button);
    expect(asked).toEqual([]);
    expect(moved.asked).toEqual([]);
  });

  it("내면 확인하고 소원지로 간다. 이름과 전화와 메일은 결제창에만 넘긴다", async () => {
    const asked = fakeServer({ "/": START, "/<열쇠>/confirm": [{ state: "checking" }, { state: "hung" }] });
    moved.window = async () => ({ kind: "paid" });
    await toPay();
    await fillAndPay();
    expect(seen()).toContain(copy.pay.checking);
    await wait(4_000);
    expect(moved.to).toEqual([`/wish/${KEY}`]);
    expect(moved.asked).toMatchObject([{ paymentId: "pay-1", customer: { fullName: "홍길동", phoneNumber: "01012345678", email: "me@example.com" } }]);
    expect(asked[0]?.body).toEqual({ agreed: true, whom: 2, open: false, text: BODY });
    expect(JSON.stringify(asked)).not.toMatch(/홍길동|01012345678|example/);
  });

  it("창을 닫았고 결제가 없다고 나오면 그렇게 적고 다음에는 같은 열쇠로 시작한다", async () => {
    const asked = fakeServer({ "/": START, "/<열쇠>/confirm": { state: "not_paid" } });
    await toPay();
    await fillAndPay();
    expect(seen()).toContain(copy.pay.notPaid);
    await press(copy.pay.again);
    expect(asked.filter(({ path }) => path === "/").at(-1)?.body).toMatchObject({ key: KEY });
  });

  it("창을 닫았는데 냈는지 모르면 다시 결제하는 단추를 두지 않는다", async () => {
    fakeServer({ "/": START, "/<열쇠>/confirm": 500 });
    await toPay();
    await fillAndPay();
    expect(seen()).toContain(copy.pay.checking);
    expect(seen()).not.toContain(copy.pay.notPaid);
    expect(screen.queryByRole("button", { name: copy.pay.button })).toBeNull();
  });

  it("창이 열리지 않으면 결제할 수 없다고 적는다", async () => {
    fakeServer({ "/": START, "/<열쇠>/confirm": { state: "not_paid" } });
    moved.window = async () => Promise.reject(new Error("막힘"));
    await toPay();
    await fillAndPay();
    expect(seen()).toContain(copy.pay.unavailable);
  });

  it.each([
    [429, copy.pay.busy],
    [503, copy.pay.unavailable],
  ])("시작이 %i 이면 글을 둔 채 까닭을 적는다", async (status, text) => {
    fakeServer({ "/": status });
    await toPay();
    await fillAndPay();
    expect(seen()).toContain(text);
    expect(draft().text).toBe(BODY);
  });

  it("시작이 404 이면 판매가 닫힌 것이라 쪽을 새로 연다", async () => {
    fakeServer({ "/": 404 });
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    await toPay();
    await fillAndPay();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("앞 열쇠가 이미 걸렸으면 그 소원지로 간다", async () => {
    fakeServer({ "/": { key: KEY, state: "hung" } });
    await toPay();
    await fillAndPay();
    expect(moved.to).toEqual([`/wish/${KEY}`]);
    expect(moved.asked).toEqual([]);
  });

  it("쿠키가 없어 상태만 오면 내지 않은 것을 확인한 뒤에만 새로 시작한다", async () => {
    save({ key: KEY });
    for (const [answer, starts] of [["not_paid", 2], ["checking", 1]] as const) {
      const asked = fakeServer({ "/": [{ key: KEY, state: "checking" }, START], "/<열쇠>/confirm": { state: answer } });
      save({ key: KEY });
      await open();
      await press(copy.order.next);
      await press(copy.order.next);
      await fillAndPay();
      const bodies = asked.filter(({ path }) => path === "/").map(({ body }) => body as { key?: string });
      expect(bodies).toHaveLength(starts);
      if (starts === 2) expect(bodies[1]?.key).toBeUndefined();
      cleanup();
      window.history.replaceState(null, "");
    }
  });
});

describe("뒤로 가기와 새로 고침", () => {
  it.each([
    [3, {}, copy.pay.title],
    [2, {}, copy.order.how],
    [3, { open: null }, copy.order.how],
    [3, { whom: null }, copy.order.title],
    [3, { text: "" }, copy.order.title],
    [undefined, {}, copy.order.title],
  ])("걸음 %s 에서 새로 고쳤고 쓰던 것이 %j 이면 「%s」 에서 잇는다", async (wishStep, over, title) => {
    window.history.replaceState({ wishStep }, "");
    save(over);
    await open();
    expect(heading().textContent).toBe(title);
  });

  it("걸음이 바뀌면 초점이 그 걸음의 제목으로 간다", async () => {
    await toPay();
    for (const [at, title] of [[2, copy.order.how], [undefined, copy.order.title], [3, copy.pay.title]] as const) {
      await popTo(at);
      expect([heading().textContent, document.activeElement]).toEqual([title, heading()]);
    }
  });

  it("글을 고치고 와도 적은 칸이 남고 확인은 다시 받는다", async () => {
    fakeServer({ "/": START, "/<열쇠>/confirm": { state: "not_paid" } });
    await toPay();
    await fillAndPay();
    await press(copy.pay.edit);
    await press(copy.order.next);
    await press(copy.order.next);
    const boxes = [...document.querySelectorAll<HTMLInputElement>("input")];
    expect(boxes.map((box) => (box.type === "checkbox" ? box.checked : box.value.replaceAll("-", "")))).toEqual(["홍길동", "01012345678", "me@example.com", false]);
    expect(JSON.stringify([{ ...sessionStorage }, { ...localStorage }])).not.toMatch(/홍길동|1234|example/);
  });

  it.each([null, "stopped"] as const)("결제창을 연 채 뒤로 갔다가 내도 확인하고 소원지로 간다(돌아온 까닭 %s)", async (back) => {
    fakeServer({ "/": START, "/<열쇠>/confirm": [{ state: "not_paid" }, { state: "hung" }] });
    let paid: (result: { kind: string }) => void = () => {};
    moved.window = () => new Promise((resolve) => { paid = resolve; });
    save();
    await open({ back });
    if (back === null) {
      await press(copy.order.next);
      await press(copy.order.next);
    }
    const again = back === null ? copy.pay.button : copy.pay.again;
    const boxes = [...document.querySelectorAll<HTMLInputElement>("input")];
    await act(async () => {
      ["홍길동", "01012345678", "me@example.com"].forEach((value, i) => fireEvent.change(boxes[i]!, { target: { value } }));
      fireEvent.click(boxes[3]!);
    });
    await press(again);
    await popTo(2);
    expect(heading().textContent).toBe(copy.order.how);
    await act(async () => { paid({ kind: "paid" }); await vi.advanceTimersByTimeAsync(50); });
    expect(seen()).toBe(copy.pay.checking);
    expect(document.activeElement?.textContent).toBe(copy.pay.checking);
    await wait(4_000);
    expect(moved.to).toEqual([`/wish/${KEY}`]);
    expect(seen()).not.toContain(copy.pay.notPaid);
  });
});

describe("모바일 결제에서 돌아왔을 때", () => {
  it("그만두었는데 쓰던 글이 없으면 첫 걸음의 제목 아래에 적는다", async () => {
    await open({ back: "stopped" });
    expect(seen()).toContain(`${copy.order.title}${copy.pay.notPaid}`);
  });

  it("확인하다 결제가 없다고 나오면 셋째 걸음으로 돌아오고 초점은 제목에 있다", async () => {
    fakeServer({ "/<열쇠>/confirm": { state: "not_paid" } });
    save({ key: KEY });
    await open({ back: "checking" });
    await wait(50);
    expect(seen()).toContain(`${copy.pay.title}${copy.pay.notPaid}`);
    expect(document.activeElement).toBe(heading());
  });

  it("그만두었으면 셋째 걸음에서 까닭을 제목 아래에 적는다", async () => {
    save({ key: KEY });
    await open({ back: "stopped" });
    expect(seen()).toContain(`${copy.pay.title}${copy.pay.notPaid}`);
    expect(screen.getByRole("button", { name: copy.pay.again })).not.toBeNull();
  });

  it("아직 모르면 기다리고 확인되면 소원지로 간다", async () => {
    fakeServer({ "/<열쇠>/confirm": [{ state: "checking" }, { state: "hung" }] });
    save({ key: KEY });
    await open({ back: "checking" });
    expect(seen()).toBe(copy.pay.checking);
    await wait(4_000);
    expect(moved.to).toEqual([`/wish/${KEY}`]);
  });
});

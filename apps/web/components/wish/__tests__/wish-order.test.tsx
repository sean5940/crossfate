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

type Early = Parameters<typeof WishOrder>[0]["early"];
/** 세 문서의 새 판이 모두에게 적용되기 전에 쪽이 넘기는 주소다. */
const EARLY = { terms: "/legal/terms#새판", refund: "/legal/refund#새판", privacy: "/legal/privacy#새판" };

async function open({ ownOpen = true, back = null, early = null }: { ownOpen?: boolean; back?: WishPayReturn; early?: Early } = {}) {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <WishOrder copy={copy} lines={lines} ownOpen={ownOpen} back={back} early={early} />
    </I18nProvider>,
  );
  await wait(0);
}
const save = (over: object = {}) => sessionStorage.setItem("wish:draft", JSON.stringify({ text: BODY, carried: false, whom: 2, open: false, key: null, ...over }));

async function toPay(early: Early = null) {
  save();
  await open({ back: null, early });
  await press(copy.order.next);
  await press(copy.order.next);
}
const fill = () => act(async () => {
  const [name, phone, email] = [...document.querySelectorAll<HTMLInputElement>("input:not([type=checkbox])")];
  fireEvent.change(name!, { target: { value: "홍길동" } });
  fireEvent.change(phone!, { target: { value: "01012345678" } });
  fireEvent.change(email!, { target: { value: "me@example.com" } });
});
const box = (name: string) => screen.getByRole<HTMLInputElement>("checkbox", { name });
const tick = (name: string) => act(async () => { fireEvent.click(box(name)); });
async function fillAndPay() {
  await fill();
  await tick(copy.pay.agree);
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

describe("세 문서의 새 판이 모두에게 적용되기 전", () => {
  const { early, agree, agreeMissing, button } = copy.pay;
  /** 까닭이 붙은 칸이다. */
  const blamed = () => screen.getAllByRole("checkbox").filter((at) => at.getAttribute("aria-invalid") === "true" && document.getElementById(at.getAttribute("aria-describedby") ?? "")?.textContent === agreeMissing);

  it("새 판을 새 탭으로 여는 링크 셋과 따로 누르는 칸을 지금 있는 칸 위에 둔다. 미리 눌러 두지 않는다", async () => {
    await toPay(EARLY);
    expect(seen()).toContain(early.body);
    for (const slug of ["terms", "refund", "privacy"] as const) {
      const link = screen.getByRole("link", { name: early[slug] });
      expect(["href", "target", "rel"].map((name) => link.getAttribute(name))).toEqual([EARLY[slug], "_blank", "noopener noreferrer"]);
    }
    expect(screen.getAllByRole<HTMLInputElement>("checkbox")).toEqual([box(early.agree), box(agree)]);
    expect([box(early.agree).checked, box(agree).checked]).toEqual([false, false]);
  });

  it.each([
    ["둘 다 비었으면", [], [early.agree, agree]],
    ["새 판 칸만 비었으면", [agree], [early.agree]],
    ["지금 있는 칸만 비었으면", [early.agree], [agree]],
  ])("%s 그 칸마다 까닭을 적고 위에 있는 빈 칸으로 초점을 옮긴다. 결제는 시작하지 않는다", async (_, ticked, empty) => {
    const asked = fakeServer({ "/": START });
    await toPay(EARLY);
    await fill();
    for (const name of ticked) await tick(name);
    await press(button);
    expect(blamed()).toEqual(empty.map(box));
    expect(screen.getAllByRole("alert")).toHaveLength(empty.length);
    // 까닭의 아이디가 겹치면 화면을 읽어 주는 도구가 두 칸에서 같은 자리를 짚는다.
    expect(new Set(blamed().map((at) => at.getAttribute("aria-describedby"))).size).toBe(empty.length);
    expect(document.activeElement).toBe(box(empty[0]!));
    expect(asked).toEqual([]);
    await tick(empty[0]!);
    expect(blamed()).toEqual(empty.slice(1).map(box));
  });

  it("두 칸을 모두 누르면 결제가 시작되고 동의했다고 보낸다", async () => {
    const asked = fakeServer({ "/": START, "/<열쇠>/confirm": { state: "not_paid" } });
    await toPay(EARLY);
    await fill();
    await tick(early.agree);
    await tick(agree);
    await press(button);
    expect(asked[0]).toEqual({ path: "/", body: { agreed: true, early: true, whom: 2, open: false, text: BODY } });
    expect(moved.asked).toHaveLength(1);
  });

  it("앞 결제를 확인한 뒤 새로 시작할 때도 동의했다고 보낸다", async () => {
    const asked = fakeServer({ "/": [{ key: KEY, state: "checking" }, START], "/<열쇠>/confirm": { state: "not_paid" } });
    save({ key: KEY });
    await open({ back: "stopped", early: EARLY });
    await press(copy.pay.again);
    await fill();
    await tick(early.agree);
    await tick(agree);
    await press(button);
    expect(asked.filter(({ path }) => path === "/").map(({ body }) => (body as { early?: unknown }).early)).toEqual([true, true]);
  });

  it("글을 고치고 오면 두 칸을 모두 다시 받는다", async () => {
    await toPay(EARLY);
    await tick(early.agree);
    await tick(agree);
    await press(copy.pay.edit);
    await press(copy.order.next);
    await press(copy.order.next);
    expect([box(early.agree).checked, box(agree).checked]).toEqual([false, false]);
  });

  it("적용된 뒤에는 구획이 없고 동의했다고 보내지 않는다", async () => {
    const asked = fakeServer({ "/": START, "/<열쇠>/confirm": { state: "not_paid" } });
    await toPay();
    expect(seen()).not.toContain(early.body);
    expect(screen.queryAllByRole("link")).toEqual([]);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await fillAndPay();
    expect(asked[0]?.body).toEqual({ agreed: true, whom: 2, open: false, text: BODY });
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
    for (const name of back === null ? [copy.order.next, copy.order.next] : [copy.pay.again]) await press(name);
    await fillAndPay();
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
  const { stopped } = copy.pay;
  const confirms = (asked: { path: string }[]) => asked.filter(({ path }) => path === "/<열쇠>/confirm").length;
  const returned = async (over: object = {}) => {
    save({ key: KEY, ...over });
    await open({ back: "stopped" });
  };

  it("결제가 안 됐으면 그 말과 쓴 글과 다시 할 일만 보인다. 줄에 걸린 그림과 결제 칸은 두지 않는다", async () => {
    await returned();
    expect(heading().textContent).toBe(stopped.title);
    expect(screen.getByRole("status").textContent).toBe(stopped.money);
    for (const text of [stopped.card, stopped.kept, BODY, stopped.refill, stopped.alarm]) expect(seen()).toContain(text);
    expect(screen.getAllByRole("button").map(({ textContent }) => textContent)).toEqual([copy.pay.again, copy.pay.edit, stopped.bell]);
    expect(screen.getByRole("link").getAttribute("href")).toBe("mailto:contact@crossfate.app");
    for (const tag of ["canvas", "input"]) expect(document.querySelector(tag)).toBeNull();
    expect(seen()).not.toContain(copy.pay.title);
  });

  it("다시 결제하기를 누르면 카드에 필요한 칸 바로 위로 간다. 이름 칸에 초점을 두어 자판을 띄우지 않는다", async () => {
    const down = vi.fn();
    Element.prototype.scrollIntoView = down;
    await returned();
    await press(copy.pay.again);
    expect(heading().textContent).toBe(copy.pay.title);
    expect(document.activeElement?.textContent).toBe(copy.pay.fieldsNote);
    expect(down.mock.contexts).toEqual([document.activeElement]);
    expect(seen()).not.toContain(stopped.money);
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("다시 결제하기를 두 번 두드려도 그 자리에 온 칸이 열리지 않는다", async () => {
    await returned();
    await press(copy.pay.again);
    const box = document.querySelector("input")!.closest<HTMLElement>("[style]");
    expect(box?.style.pointerEvents).toBe("none");
    await wait(500);
    expect(box?.style.pointerEvents).toBe("");
  });

  it("글을 고치러 가면 결제가 안 됐다는 말이 따라오지 않는다", async () => {
    await returned();
    await press(copy.pay.edit);
    expect(heading().textContent).toBe(copy.order.title);
    expect(seen()).not.toContain(stopped.money);
    await press(copy.order.next);
    await press(copy.order.next);
    expect(heading().textContent).toBe(copy.pay.title);
  });

  it("종 화면으로 갈 수 있다", async () => {
    await returned();
    await press(stopped.bell);
    expect(moved.to).toEqual(["/bell"]);
  });

  it.each([
    ["hung", [`/wish/${KEY}`]],
    ["not_paid", []],
    ["checking", []],
    ["refused", []],
  ])("3초 뒤에 한 번만 더 묻고 답이 %s 이면 간 곳이 %j 다", async (state, to) => {
    const asked = fakeServer({ "/<열쇠>/confirm": { state } });
    await returned();
    await wait(2_900);
    expect(confirms(asked)).toBe(0);
    await wait(200);
    expect(confirms(asked)).toBe(1);
    await wait(60_000);
    expect([confirms(asked), moved.to, heading().textContent]).toEqual([1, to, stopped.title]);
  });

  it("다시 결제하러 갔거나 앞 결제의 열쇠가 없으면 더 묻지 않는다", async () => {
    const asked = fakeServer({ "/<열쇠>/confirm": { state: "hung" } });
    await returned();
    await press(copy.pay.again);
    await wait(10_000);
    cleanup();
    window.history.replaceState(null, "");
    await returned({ key: null });
    await wait(10_000);
    expect([asked, moved.to]).toEqual([[], []]);
  });

  it("확인하다 결제가 없다고 나오면 같은 화면을 보이고 초점은 제목에 있다", async () => {
    fakeServer({ "/<열쇠>/confirm": { state: "not_paid" } });
    save({ key: KEY });
    await open({ back: "checking" });
    await wait(50);
    expect(heading().textContent).toBe(stopped.title);
    expect(document.activeElement).toBe(heading());
  });

  it("칸을 채운 채 확인하다 온 사람에게는 다시 적으라고 하지 않는다. 적은 값도 남아 있다", async () => {
    fakeServer({ "/": START, "/<열쇠>/confirm": [{ state: "checking" }, { state: "not_paid" }] });
    await toPay();
    await fillAndPay();
    expect(seen()).toBe(copy.pay.checking);
    await wait(4_000);
    expect(heading().textContent).toBe(stopped.title);
    expect(seen()).not.toContain(stopped.refill);
    await press(copy.pay.again);
    expect(document.querySelector<HTMLInputElement>("input")?.value).toBe("홍길동");
  });

  it("쓰던 글이 이 창에 없으면 첫 걸음에서 그렇다고 알린다. 소원지가 걸린 것처럼 이어 쓰라고 하지 않는다", async () => {
    await open({ back: "stopped" });
    expect(heading().textContent).toBe(stopped.title);
    expect(screen.getByRole("status").textContent).toBe(stopped.money);
    for (const text of [stopped.lost, stopped.alarm]) expect(seen()).toContain(text);
    expect(seen()).not.toContain(copy.order.intro);
    await press("우리 집");
    await press(lines.home[0]!);
    expect(seen()).toContain(stopped.lost);
  });

  it("결제창을 연 채 첫 걸음으로 왔다가 결제가 없다고 나와도 쓴 글이 없다고 하지 않는다", async () => {
    fakeServer({ "/": START, "/<열쇠>/confirm": [{ state: "checking" }, { state: "not_paid" }] });
    let close: (result: { kind: string }) => void = () => {};
    moved.window = () => new Promise((resolve) => { close = resolve; });
    await toPay();
    await fillAndPay();
    await popTo();
    await act(async () => { close({ kind: "cancelled" }); await vi.advanceTimersByTimeAsync(50); });
    expect(seen()).toBe(copy.pay.checking);
    await wait(4_000);
    expect([heading().textContent, document.querySelector<HTMLTextAreaElement>("#wish-text")?.value]).toEqual([stopped.title, BODY]);
    expect(seen()).not.toContain(stopped.lost);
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
